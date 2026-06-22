import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { CampaignResource } from '../resources/campaign.resource';
import { Campaign } from './entities/campaign.entity';
import { ViciDialService } from '../vici-dial/vici-dial.service';
import { BatchService } from '../batch/batch.service';
import { PinoLogger } from 'nestjs-pino';
import { AccountService } from '../account/account.service';
import { AsteriskDbService } from '../asteriskDB/asteriskDb.service';
import { Between, FindOptionsWhere, In, Like } from 'typeorm';
import { Account } from '../account/entities/account.entity';
import { CampaignTypeEnum } from '../Enums/CampaignTypeEnum';
import { CampaignItems } from './entities/campaign-items.entity';
import {
  AccountResource,
  AccountResponse,
} from '../resources/account.resource';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller()
export class CampaignController {
  constructor(
    private readonly campaignService: CampaignService,
    private readonly batchService: BatchService,
    private readonly viciDialService: ViciDialService,
    private readonly accountService: AccountService,
    private readonly asteriskDbService: AsteriskDbService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(ViciDialService.name);
  }

  @Post()
  async create(@Body() createCampaignDto: CreateCampaignDto) {
    const {
      items,
      accountStatus: _status,
      campaignRange: _range,
      client,
      dateFilterType,
      to,
      from,
      isCampaign,
      campaigns,
      ...dto
    } = createCampaignDto;
    let campaignItems: Record<any, any>[] = items;
    if (_status && _range) {
      const where: Record<any, any> = {};
      if (!isCampaign) {
        where.isCampaign = isCampaign;
      }
      if (Array.isArray(client) && client.length > 0) {
        where.client = { name: In(client) };
      }
      if (Array.isArray(campaigns) && campaigns.length > 0) {
        where.campaignItems = { campaignId: In(campaigns) };
      }
      if (_status.length > 0) {
        where.status = In(_status);
      }
      const allowedDateFields = [
        'contractDate',
        'nextPaymentDate',
        'lastPaymentDate',
      ];
      if (
        dateFilterType &&
        allowedDateFields.includes(dateFilterType || '') &&
        from !== '' &&
        to !== ''
      ) {
        where[dateFilterType] = Between(from, to);
      }
      const accounts = await this.accountService.findAll(
  where,
  ['client'],
  _range,
);

const autoDialerTypes = [
  CampaignTypeEnum.ivr_dialer,
  CampaignTypeEnum.ivr_template,
  CampaignTypeEnum.predictive_dialer,
];

if (autoDialerTypes.includes(dto.type)) {
  campaignItems = accounts.map((account) => ({
    number: Number(account.phone1),
    account: { ...account }, 
  }));
} else {
  campaignItems = this.campaignService.distributeRecords(accounts, dto);
}

    }
    // remove duplicate numbers
    const uniqueNumbers: Set<string> = new Set();
    const uniqueCampaignItems = campaignItems.filter((item) => {
      if (uniqueNumbers.has(item.number)) return false;
      uniqueNumbers.add(item.number);
      return true;
    });
    /*** end remove duplicate numbers ***/
    // Create campaign
    let campaign: Campaign | null = await this.campaignService.create({
      ...dto,
      items: uniqueCampaignItems,
    });

    if (!campaign) return null;
    // Reload campaign with relations if needed
    campaign = await this.campaignService.findOne(campaign.id);
    if (!campaign) return null;
    const campaignType = new Set([
      CampaignTypeEnum.ivr_dialer,
      CampaignTypeEnum.ivr_template,
    ]);
    if (campaignType.has(campaign.type)) {
      await this.markCampaign([...uniqueNumbers]);
      return campaign;
    }
    // Process steps sequentially
    const campaignSteps = [
      async () => {
        const res = await this.viciDialService.createCampaign(campaign);
        if (res?.status === 'success') campaign.viciDialStatus = 1;
        return res?.status === 'success';
      },
      async () => {
        const res = await this.viciDialService.createList(campaign);
        if (res?.status === 'success') {
          campaign.viciDialStatus = 2;
          campaign['list_id'] = res.list_id; // keep list_id for later use
        }
        return res?.status === 'success';
      },
      async () => {
        const res = await this.viciDialService.createAgent(campaign);
        if (res?.status === 'success') campaign.viciDialStatus = 3;
        return res?.status === 'success';
      },
      async () => {
        if (!campaign['list_id']) return false;
        const res = await this.viciDialService.addNumber(
          campaign['list_id'],
          campaign.items,
        );
        if (res?.status === 'success' || res?.status === 'ok') {
          campaign.viciDialStatus = 4;
          const leads = await this.asteriskDbService.query(
            `SELECT * FROM vicidial_list where list_id = ${campaign.id}`,
          );
          this.logger.info({ leads }, 'leads');
          await this.markCampaign([...uniqueNumbers]);
          const updateCampaignItems = campaignItems.map((item) => {
            if (leads.length) {
              const lead = leads.find((lead) => {
                return (
                  lead.phone_number == item.number &&
                  lead.source_id == campaign.id
                );
              });
              if (lead) {
                item.leadId = lead.lead_id;
              }
            }
            return item;
          });
          await this.campaignService.updateCampaignItemsBulk(
            updateCampaignItems,
          );
        }
        return res?.status === 'success' || res?.status === 'ok';
      },
    ];

    // Run steps in sequence until failure
    for (const step of campaignSteps) {
      const ok = await step();
      if (!ok) break; // stop on failure
      await this.campaignService.update(campaign.id, campaign); // persist after successful step
    }
    return campaign;
  }

  @Get()
  async findAll(@Query() query: Record<string, string>): Promise<any> {
    const where: FindOptionsWhere<Campaign> = {};

    // pagination
    const page = query.page ? Number(query.page) : undefined;
    const limit = query.limit ? Number(query.limit) : undefined;

    // users.id filter
    if (query['users.id']) {
      where.users = { id: Number(query['users.id']) };
    }

    // search filter
    if (query.search && query.search !== '') {
      where.name = Like(`%${query.search}%`);
    }

    const result = await this.campaignService.findAll(
      where,
      ['items', 'users'],
      page,
      limit,
    );

    // paginated
    if ('data' in result) {
      return {
        data: CampaignResource.toCollection(result.data),
        meta: result.meta,
      };
    }

    // non-paginated
    return CampaignResource.toCollection(result);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.campaignService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCampaignDto: UpdateCampaignDto,
  ) {
    return this.campaignService.update(+id, updateCampaignDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.campaignService.remove(+id);
  }
  // @Cron(CronExpression.EVERY_SECOND)
  @Post('stats')
  async campaignStats(@Body() campaignIds: string[] = ['1', '2', '3']) {
    console.log('every');
    const stats = await this.asteriskDbService.query(`SELECT
       vla.extension,
       vla.user,
       vla.conf_exten,
       vla.status,
       vla.server_ip,
       vla.last_call_time,
       vla.last_call_finish,
       vla.call_server_ip,
       vla.campaign_id,
       vu.user_group,
       vu.full_name,
       vla.comments,
       COALESCE(call_counts.calls_today, 0) as calls_today,
       vla.callerid,
       vla.lead_id,
       vla.last_state_change,
       vla.on_hook_agent,
       vla.ring_callerid,
       vla.agent_log_id 
        FROM vicidial_live_agents vla 
            INNER JOIN vicidial_users vu ON vla.user = vu.user 
            LEFT JOIN (
                SELECT user,
                       COUNT(DISTINCT uniqueid) as calls_today
                FROM vicidial_log 
                WHERE campaign_id IN (${campaignIds.join(',')}) 
                  AND call_date >= CURDATE() 
                  AND user IS NOT NULL 
                  AND user != '' 
                GROUP BY user
            ) call_counts ON vla.user = call_counts.user 
        WHERE vla.campaign_id IN (${campaignIds.join(',')}) 
--         GROUP BY campaign_id
        ORDER BY vla.status, vla.last_call_time`);
    return stats;
  }
  @Get('calls/active')
  async activeCalls() {
    /*const activeCalls = [
      {
        user: '1005',
        campaign_id: '11265',
        agent_status: 'READY',
        pause_code: 'LOGIN',
        last_call_time: '2025-11-13T17:08:34.000Z',
        call_status: null,
        phone_number: null,
        call_type: null,
        server_ip: '10.0.0.1',
        queue_position: null,
        queue_priority: null,
        callerid: null,
        channel: null,
        uniqueid: null,
        call_duration_sec: null,
        call_start_time: null,
      },
      {
        user: '1005',
        campaign_id: '11265',
        agent_status: 'INCALL',
        pause_code: null,
        last_call_time: '2025-11-13T17:10:20.000Z',
        call_status: 'ACTIVE',
        phone_number: '998886046979',
        call_type: 'OUTBOUND',
        server_ip: '10.0.0.2',
        queue_position: null,
        queue_priority: null,
        callerid: 'CMP11265_1006',
        channel: 'SIP/1006-00001A2B',
        uniqueid: '1731503450.1234',
        call_duration_sec: 42,
        call_start_time: '2025-11-13T17:09:38.000Z',
      },
      {
        user: '1008',
        campaign_id: '11265',
        agent_status: 'INCALL',
        pause_code: null,
        last_call_time: '2025-11-13T17:11:50.000Z',
        call_status: 'HOLD',
        phone_number: '998945322102',
        call_type: 'INBOUND',
        server_ip: '10.0.0.3',
        queue_position: 3,
        queue_priority: 1,
        callerid: 'CMP11265_1011',
        channel: 'SIP/1011-00001A5F',
        uniqueid: '1731503481.1256',
        call_duration_sec: 90,
        call_start_time: '2025-11-13T17:10:20.000Z',
      },
      {
        user: '1008',
        campaign_id: '11265',
        agent_status: 'READY',
        pause_code: 'IDLE',
        last_call_time: '2025-11-13T16:55:12.000Z',
        call_status: null,
        phone_number: null,
        call_type: null,
        server_ip: '10.0.0.4',
        queue_position: null,
        queue_priority: null,
        callerid: null,
        channel: null,
        uniqueid: null,
        call_duration_sec: null,
        call_start_time: null,
      },
    ];*/
    const activeCalls = await this.asteriskDbService.query(`
            SELECT
            vla.user,
            vla.campaign_id,
            CASE 
                WHEN vla.status = 'QUEUE' THEN 'INCALL'
                ELSE vla.status
            END AS agent_status,
            vla.pause_code,
            vla.last_call_time,
            vac.status AS call_status,
            vac.phone_number,
            vac.call_type,
            vac.server_ip,
            vac.queue_position,
            vac.queue_priority,
            vac.callerid,
            vac.channel,
            vac.uniqueid,
            TIMESTAMPDIFF(SECOND, vac.call_time, NOW()) AS call_duration_sec,
            FROM_UNIXTIME(UNIX_TIMESTAMP(vac.call_time)) AS call_start_time
        FROM vicidial_live_agents AS vla
        LEFT JOIN vicidial_auto_calls AS vac
            ON vla.uniqueid = vac.uniqueid
        WHERE vla.status IN ('QUEUE', 'READY', 'INCALL')
        ORDER BY vla.user;
        `);
    if (activeCalls.length > 0) {
      const phoneNumbers = activeCalls
        .map((call) => call.phone_number)
        .filter(Boolean);
      const accounts: Account[] = await this.accountService.findAll(
        {
          phone1: In(phoneNumbers),
        },
        [],
      );
      const accountMap = Object.fromEntries(
        accounts.map((account) => [account.phone1, account]),
      );
      return activeCalls.map((call) => {
        return {
          id: call.uniqueid,
          agentName: '',
          agentExt: call.user,
          agentStatus: call.agent_status,
          contactName: accountMap[call.phone_number || '']?.fullName || '',
          phoneNumber: call.phone_number,
          duration: call.call_duration_sec,
          status: 'connected',
          call_status: call.call_status,
          startTime: call.call_start_time,
          isMuted: false,
          isRecording: true,
        };
      });
    }
    return [];
  }
 
  @Get(':campaignId/account/:phoneNumber')
  async findAccountByCampaignItem(
    @Param('campaignId') campaignId: number,
    @Param('phoneNumber') number: number,
  ): Promise<AccountResponse | null> {
    const campaignItem: CampaignItems | null =
      await this.campaignService.findOneCampaignItem(
        { campaignId, number, status: 0 },
        ['account.client'],
      );
    if (campaignItem) {
      return AccountResource.toResponse(campaignItem.account);
    }
    return null;
  }
  @Post(':campaignId/assign-campaign-agent')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Director')
  async assignAgent(
    @Param('campaignId') campaignId: number,
    @Body('agentIds') agentIds: string[],
  ) {
    try {
      return await this.campaignService.syncCampaignAgents(
        campaignId,
        agentIds,
      );
    } catch (error) {
      throw new Error(error?.message);
    }
  }

  async markCampaign(numbers: string[]) {
    const accounts = await this.accountService.findAll({ phone1: In(numbers) });
    return Promise.all(
      accounts.map(async (account) => {
        await this.accountService.update(account.id, {
          ...account,
          isCampaign: true,
        });
      }),
    );
  }
}

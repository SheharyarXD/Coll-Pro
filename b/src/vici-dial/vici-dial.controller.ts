import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AccountService } from '../account/account.service';
import { Account } from '../account/entities/account.entity';
import { AppGateway } from '../app.gateway';
import { AsteriskDbService } from '../asteriskDB/asteriskDb.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CampaignService } from '../campaign/campaign.service';
import { CampaignItems } from '../campaign/entities/campaign-items.entity';
import { Roles } from '../common/decorators/roles.decorator';
import {
  CampaignStatusEnum,
  CampaignStatusLabels,
} from '../Enums/CampaignStatusEnum';
import { IsAdmin, IsManager } from '../helper';
import { PaymentService } from '../payment/payment.service';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';

@Controller()
export class ViciDialController {
  constructor(
    private readonly appGateway: AppGateway,
    private readonly asteriskDbService: AsteriskDbService,
    private readonly campaignService: CampaignService,
    private readonly userService: UserService,
    private readonly accountService: AccountService,
    private readonly paymentService: PaymentService,
  ) {}

  @Get('vici-dial/call-popup')
  getData(@Query() data) {
    try {
      this.appGateway.broadcast('call-popup', data);
      return {
        success: true,
      };
    } catch (e: any) {
      return {
        success: false,
      };
    }
  }
  @Get('vici-dial/call-logs')
  @UseGuards(JwtAuthGuard)
  async callLogs(
    @Query()
    query: {
      from?: string;
      to?: string;
      ext?: number;
      limit?: number;
      page: number;
      minDuration?: number;
      maxDuration?: number;
      disposition?: string;
      search?: string;
      sortBy?: 'user' | 'call_date' | 'length_in_sec';
      sortOrder?: 'ASC' | 'DESC';
      campaignIds?: string;
    },
    @Request() req,
  ) {
    const response: {
      data: Record<string, any>[];
      logs: Record<string, any>[];
      meta?: {
        total?: number;
        page?: number;
        limit?: number;
        totalPages?: number;
      };
      error?: any;
    } = {
      data: [],
      logs: [],
    };

    try {
      const today = new Date().toISOString().split('T')[0];
      const fromDate: string = query?.from || today;
      const toDate: string = query?.to || today;
      const limit: number = query?.limit || 100;
      const page: number = query?.page || 1;
      const minDuration: number = query?.minDuration || 0;
      const maxDuration: number = query?.maxDuration || 0;
      const extension: number = query?.ext || 0;
      const disposition: string = query?.disposition || '';
      const search: string = query?.search || '';
      const campaignIds: string = query?.campaignIds || '';
      const sortBy: 'user' | 'call_date' | 'length_in_sec' =
        query?.sortBy || 'call_date';
      const sortOrder: 'ASC' | 'DESC' = query?.sortOrder || 'DESC';

      const queryBuilder = this.asteriskDbService
        .table('vicidial_log as vlog')
        .select([
          'vlog.uniqueid',
          'vlog.lead_id',
          'vlog.list_id',
          'vlog.campaign_id',
          'vlog.call_date',
          'vlog.start_epoch',
          'vlog.end_epoch',
          'vlog.length_in_sec',
          'vlog.status',
          'vlog.phone_number',
          'vlog.user',
          'vlog.comments',
          'vlog.processed',
          'vlog.user_group',
          'vlog.term_reason',
          'vlog.alt_dial',
          'vlist.first_name',
          'vlist.last_name',
        ])
        .join('vicidial_list as vlist', 'vlist.lead_id', '=', 'vlog.lead_id');
      if (minDuration > 0) {
        queryBuilder.where('vlog.length_in_sec', '>=', minDuration);
      }
      if (maxDuration > 0) {
        queryBuilder.where('vlog.length_in_sec', '<=', maxDuration);
      }
      if (extension > 0) {
        queryBuilder.where('vlog.user', '=', extension);
      }
      if (campaignIds.trim() !== '') {
        queryBuilder.whereIn('vlog.campaign_id', campaignIds.split(','));
      }
      if (disposition.trim() != '') {
        const status: string[] = ['QUEUE', 'TEST88'];
        if (disposition === 'ANSWERED') {
          queryBuilder.whereIn('vlog.status', status);
        } else if (disposition === 'DROP') {
          queryBuilder.whereIn('vlog.status', ['DROP']);
        } else {
          status.push('DROP');
          queryBuilder.whereNotIn('vlog.status', status);
        }
      }
      if (search.trim() != '') {
        queryBuilder.whereGroup((query) => {
          query
            .where('vlog.phone_number', '=', search.trim())
            .orWhere('vlist.first_name', 'LIKE', `%${search.trim()}%`)
            .orWhere('vlist.last_name', 'LIKE', `%${search.trim()}%`);
        });
      }
      const callLogs = await queryBuilder
        .where('DATE(vlog.call_date)', '>=', fromDate)
        .where('DATE(vlog.call_date)', '<=', toDate)
        .orderBy(sortBy as string, sortOrder)
        .offset(this.asteriskDbService.pageToOffset(page, limit))
        .limit(limit)
        .get();
      if (page == 1) {
        const queryBuilderCount = this.asteriskDbService
          .table('vicidial_log as vlog')
          .select(['COUNT(vlog.uniqueid) as total'])

          .where('DATE(vlog.call_date)', '>=', fromDate)
          .where('DATE(vlog.call_date)', '<=', toDate);
        if (minDuration > 0) {
          queryBuilderCount.where('vlog.length_in_sec', '>=', minDuration);
        }
        if (maxDuration > 0) {
          queryBuilderCount.where('vlog.length_in_sec', '<=', maxDuration);
        }
        if (extension > 0) {
          queryBuilderCount.where('vlog.user', '=', extension);
        }
        if (campaignIds.trim() !== '') {
          queryBuilder.whereIn('vlog.campaign_id', campaignIds.split(','));
        }
        if (disposition.trim() != '') {
          const status: string[] = ['QUEUE', 'TEST88'];
          if (disposition === 'ANSWERED') {
            queryBuilderCount.whereIn('vlog.status', status);
          } else if (disposition === 'DROP') {
            queryBuilder.whereIn('vlog.status', ['DROP']);
          } else {
            status.push('DROP');
            queryBuilderCount.whereNotIn('vlog.status', status);
          }
        }
        if (search.trim() != '') {
          queryBuilderCount.join(
            'vicidial_list as vlist1',
            'vlist1.lead_id',
            '=',
            'vlog.lead_id',
          );
          queryBuilderCount.whereGroup((query) => {
            query
              .where('vlog.phone_number', '=', search.trim())
              .orWhere('vlist1.first_name', 'LIKE', `%${search.trim()}%`)
              .orWhere('vlist1.last_name', 'LIKE', `%${search.trim()}%`);
          });
        }
        const totalCount = await queryBuilderCount.first();
        const total: number = totalCount?.total || 0;
        response.meta = {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        };
      }
      if (callLogs.length > 0) {
        const whereCampaignItem = callLogs.map((log) => {
          return {
            number: log.phone_number,
            campaignId: log.campaign_id,
          };
        });

        const campaignItems: CampaignItems[] =
          await this.campaignService.findAllCampaignItem(whereCampaignItem, [
            'account',
          ]);
        const accountMap = Object.fromEntries(
          campaignItems
            .filter((item) => item.account)
            .map((item) => [
              `${item.campaignId}|${item.account.phone1}`,
              item.account,
            ]),
        );
        const whereUser = callLogs
          .filter((log) => log.user !== 'VDAD')
          .map((log) => {
            return {
              ext: log.user as string,
            };
          });
        const users: User[] = await this.userService.findAll(whereUser);
        const results = callLogs.map((log) => {
          const account: Account | null =
            accountMap[`${log.campaign_id}|${log.phone_number}`];
          const user: User | undefined = users.find(
            (u) => u.ext === (log.user as string),
          );
          return {
            id: log.uniqueid,
            type: 'outgoing',
            contactName:
              account?.fullName || `${log.first_name} ${log.last_name}`,
            phoneNumber: log.phone_number,
            agentName: user?.name || '',
            agentId: user?.id || '',
            duration: log.length_in_sec,
            status: ['QUEUE', 'TEST88'].includes(log.status)
              ? 'ANSWERED'
              : log.status,
            disposition: ['QUEUE', 'TEST88'].includes(log.status)
              ? 'ANSWERED'
              : log.status,
            connected: log.length_in_sec > 0,
            startTime: log.start_epoch
              ? new Date(log.start_epoch * 1000)
              : null,
            endTime: log.end_epoch ? new Date(log.end_epoch * 1000) : null,
            field: account?.contractNumber || '',
            campaignId: log.campaign_id,
            leadId: log.lead_id,
            ext: log.user,
          };
        });
        // if (!IsAdmin(req) && !IsManager(req)) {
        //   results = results.filter((log) => log.agentId === req?.user.id);
        // }
        response.data = results;
        response.logs = callLogs;
      }
      return response;
    } catch (e: any) {
      console.log('Error', e);
      response.error = e;
      return response;
    }
  }
  @Get('vici-dial/call-logs/overview')
  @UseGuards(JwtAuthGuard)
  async callLogsOverView(
    @Query()
    query: {
      from?: string;
      to?: string;
      ext?: number;
      minDuration?: number;
      maxDuration?: number;
      disposition?: string;
      search?: string;
      campaignIds?: string;
    },
    @Request() req,
  ) {
    const response: {
      data: Record<string, any>[];
      logs: Record<string, any>[];
      meta?: {
        total?: number;
        page?: number;
        limit?: number;
        totalPages?: number;
      };
      error?: any;
    } = {
      data: [],
      logs: [],
    };

    try {
      const today = new Date().toISOString().split('T')[0];
      const fromDate: string = query?.from || today;
      const toDate: string = query?.to || today;
      const minDuration: number = query?.minDuration || 0;
      const maxDuration: number = query?.maxDuration || 0;
      const extension: number = query?.ext || 0;
      const disposition: string = query?.disposition || '';
      const search: string = query?.search || '';
      const campaignIds: string = query?.campaignIds || '';
      const queryBuilder = this.asteriskDbService
        .table('vicidial_log as vlog')
        .select([
          'COUNT(vlog.uniqueid) as calls',
          'AVG(length_in_sec) as avgDuration',
          `SUM(IF(vlog.status IN ('QUEUE', 'TEST88'), 1, 0)) AS completed`,
          'vlog.user',
        ])
        .where('DATE(vlog.call_date)', '>=', fromDate)
        .where('DATE(vlog.call_date)', '<=', toDate);
      if (minDuration > 0) {
        queryBuilder.where('vlog.length_in_sec', '>=', minDuration);
      }
      if (maxDuration > 0) {
        queryBuilder.where('vlog.length_in_sec', '<=', maxDuration);
      }
      if (extension > 0) {
        queryBuilder.where('vlog.user', '=', extension);
      }
      if (campaignIds.trim() !== '') {
        queryBuilder.whereIn('vlog.campaign_id', campaignIds.split(','));
      }
      if (disposition.trim() != '') {
        const status: string[] = ['QUEUE', 'TEST88'];
        if (disposition === 'ANSWERED') {
          queryBuilder.whereIn('vlog.status', status);
        } else if (disposition === 'DROP') {
          queryBuilder.whereIn('vlog.status', ['DROP']);
        } else {
          status.push('DROP');
          queryBuilder.whereNotIn('vlog.status', status);
        }
      }
      if (search.trim() != '') {
        queryBuilder.join(
          'vicidial_list as vlist',
          'vlist.lead_id',
          '=',
          'vlog.lead_id',
        );
        queryBuilder.whereGroup((query) => {
          query
            .where('vlog.phone_number', '=', search.trim())
            .orWhere('vlist.first_name', 'LIKE', `%${search.trim()}%`)
            .orWhere('vlist.last_name', 'LIKE', `%${search.trim()}%`);
        });
      }
      const callLogs = await queryBuilder.groupBy('vlog.user').get();
      const total = {
        id: 'TOTAL',
        avgDuration: 0,
        calls: 0,
        completed: 0,
        agentName: 'Total',
      };
      if (callLogs.length > 0) {
        const whereUser = callLogs
          .filter((log) => log.user !== 'VDAD')
          .map((log) => {
            return {
              ext: log.user as string,
            };
          });
        const users: User[] = await this.userService.findAll(whereUser);
        const results = callLogs.map((log) => {
          const user: User | undefined = users.find(
            (u) => u.ext === (log.user as string),
          );
          total.avgDuration += Number(log.avgDuration);
          total.calls += Number(log.calls);
          total.completed += Number(log.completed);
          return {
            id: String(log.user),
            avgDuration: Number(log.avgDuration),
            calls: Number(log.calls),
            completed: Number(log.completed),
            agentName: user?.name || '',
          };
        });
        total.avgDuration = Number(
          (total.avgDuration / results.length).toFixed(2),
        );
        results.unshift(total);
        // if (!IsAdmin(req) && !IsManager(req)) {
        //   results = results.filter((log) => log.id === req?.user.id);
        // }
        response.data = results;
        response.logs = callLogs;
      }
      return response;
    } catch (e: any) {
      console.log('Error', e);
      response.error = e;
      return response;
    }
  }

  @Post('vici-dial/recycle-campaign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Director')
  async recycleCampaign(
    @Body()
    body: {
      listId: number | string;
      status?: 'NA' | 'BUSY' | 'ALL';
    },
  ) {
    const { listId, status = 'ALL' } = body || {};
    if (!listId) {
      throw new BadRequestException('listId is required');
    }
    const campaignId = Number(listId);
    if (Number.isNaN(campaignId)) {
      throw new BadRequestException('listId must be numeric');
    }

    const normalizedStatus = (status || 'ALL').toUpperCase();
    const allowedStatuses = ['NA', 'BUSY', 'ALL'];
    if (!allowedStatuses.includes(normalizedStatus)) {
      throw new BadRequestException('status must be NA, BUSY, or ALL');
    }

    const targets =
      normalizedStatus === 'ALL' ? ['NA', 'BUSY'] : [normalizedStatus];
    const statusCondition =
      targets.length === 1
        ? `status='${targets[0]}'`
        : `status IN (${targets.map((status) => `'${status}'`).join(', ')})`;

    await this.asteriskDbService.query(
      `UPDATE vicidial_list
       SET status='NEW'
       WHERE list_id = '${campaignId}'
         AND ${statusCondition}`,
    );

    await this.campaignService.update(campaignId, {
      status: CampaignStatusLabels[CampaignStatusEnum.pending],
    });

    return {
      success: true,
      recycledStatuses: targets,
      listId: campaignId,
    };
  }

  @Get('reports/overview')
  async reportOverview() {
    const date = new Date();
    const today = date.toISOString().slice(0, 10);
    date.setDate(date.getDate() - 1);

    const yesterday = date.toISOString().slice(0, 10);
    const activeCollectors: number = await this.userService.agentsCount();
    const totalCollections: number =
      (await this.paymentService.sum('amount', {
        status: 'completed',
      })) || 0;
    const dailyTarget: number =
      (await this.accountService.sum('totalAmount')) || 0;

    const todayCall: Record<any, any> | null = await this.asteriskDbService
      .table('vicidial_log')
      .select([
        'COUNT(*) as total_calls',
        "COUNT(CASE WHEN status = 'QUEUE' AND status = 'TEST88' THEN 1 ELSE 0 END) as answered_calls",
        "COUNT(CASE WHEN status != 'QUEUE' AND status != 'TEST88' THEN 1 ELSE 0 END) as no_answer_calls",
      ])
      .where('DATE(call_date)', '>=', today)
      .first();

    const yesterdayCall: Record<any, any> | null = await this.asteriskDbService
      .table('vicidial_log')
      .select(['COUNT(*) as total_calls'])
      .where('DATE(call_date)', '>=', yesterday)
      .first();

    return {
      activeCollectors,
      totalCollections,
      dailyTarget,
      callsToday: todayCall?.total_calls || 0,
      todayAnsweredCalls: todayCall?.answered_calls || 0,
      todayNoAnswerCalls: todayCall?.no_answer_calls || 0,
      yesterdayCalls: yesterdayCall?.total_calls || 0,
    };
  }
}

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
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { CallRecordService } from './call-record.service';
import { CreateCallRecordDto } from './dto/create-call-record.dto';
import { UpdateCallRecordDto } from './dto/update-call-record.dto';
import { Between, FindOptionsWhere } from 'typeorm';
import { CallRecord } from './entities/call-record.entity';
import { AccountService } from '../account/account.service';
import { StatusService } from '../status/status.service';
import { CallRecordResource } from '../resources/call-record.resource';
import { StatusEnum } from '../status/entities/status.entity';
import { SkipTraceService } from '../skip-trace/skip-trace.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IsAdmin, IsManager } from '../helper';
import { CampaignService } from '../campaign/campaign.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class CallRecordController {
  constructor(
    private readonly callRecordService: CallRecordService,
    private readonly accountService: AccountService,
    private readonly campaignService: CampaignService,
    private readonly statusService: StatusService,
    private readonly skipTraceService: SkipTraceService,
  ) {}

  @Post()
  async create(@Body() createCallRecordDto: CreateCallRecordDto) {
    const { account, disposition, campaign, selectedAccounts, phoneNumber } =
      createCallRecordDto;
    const status = await this.statusService.findOneByWhere({
      code: disposition,
    });
    if (!status) {
      throw new Error('Status not found!');
    }
    if (selectedAccounts && selectedAccounts.length > 0) {
      await Promise.all(
        selectedAccounts.map((id) =>
          this.accountService.update(Number(id), { status: status.id }),
        ),
      );
    }
    if (account?.id && disposition) {
      if (status) {
        const updatingAccount: {
          status: number;
          agentId: number;
          lastRemark?: string;
          lastContactDate: string;
          isCampaign?: boolean;
        } = {
          status: status.id,
          agentId: createCallRecordDto.agent.id,
          lastRemark: createCallRecordDto.remark,
          lastContactDate: createCallRecordDto.endTime,
        };
        if (campaign) {
          updatingAccount.isCampaign = true;
          const campaignItem = await this.campaignService.findOneCampaignItem({
            campaignId: campaign.id,
            number: Number(phoneNumber),
            accountId: account.id,
          });
          if (campaignItem) {
            await this.campaignService.updateCampaignItems(campaignItem.id, {
              status: 1,
            });
          }
        }
        const updatedAccount = await this.accountService.update(
          account.id,
          updatingAccount,
        );

        // const updatedAccount = await this.accountService.update(
        //   account.id,
        //   updatingAccount,
        // );

        if (status.id == StatusEnum.SkipTrace) {
          await this.skipTraceService.create({
            accountId: account.id,
            originalPhone: updatedAccount?.phone1 || '',
            currentPhone: updatedAccount?.phone1,
            status: 'pending',
            notes: createCallRecordDto?.remark || '',
            requestedById: createCallRecordDto.agent.id,
          });
        }
      }
    }
    const { selectedAccounts: a, ...callRecord } = createCallRecordDto;
    return CallRecordResource.toResponse(
      await this.callRecordService.create(callRecord),
    );
  }

  @Get()
  async findAll(@Query() query: FindOptionsWhere<CallRecord>, @Request() req) {
    if (!IsAdmin(req) && !IsManager(req)) {
      query.agentId = req.user.id;
    }
    return CallRecordResource.toCollection(
      await this.callRecordService.findAll(query, [
        'account.products',
        'agent',
      ]),
    );
  }
@Get('account-logs')
async getAccountCallLogs(
  @Query('accountId') accountIdParam: string,
  @Query('page') pageParam: string,
  @Query('limit') limitParam: string,
) {

  const accountId = Number(accountIdParam);
  const page = Number(pageParam) || 1;
  const limit = Number(limitParam) || 5;

  if (!accountId || isNaN(accountId)) {
    throw new Error('Invalid accountId');
  }

  const result = await this.callRecordService.getAccountCallLogs(
    accountId,
    page,
    limit,
  );

  return {
    success: true,

    // ✅ USE RESOURCE COLLECTION
    data: CallRecordResource.toCollection(result.records),

    meta: {
      total: result.total,
      page,
      limit,
      totalPages: result.totalPages,
      statusCounts: result.statusCounts,
    },
  };
}

@Get('operator-metric')
async getOperatorMetrics(@Query() query: any, @Request() req) {
  const where: any = {};

  if (!IsAdmin(req) && !IsManager(req)) {
    where.agentId = req.user.id;
  } else if (
    query.agentId !== undefined &&
    query.agentId !== null &&
    query.agentId !== '' &&
    !isNaN(Number(query.agentId))
  ) {
    where.agentId = Number(query.agentId);
  }

  // Client filter
  if (
  query.clientId !== undefined &&
  query.clientId !== null &&
  query.clientId !== '' &&
  !isNaN(Number(query.clientId))
) {
  where.account = {
    ...(where.account || {}),
    clientId: Number(query.clientId),
  };
}


  // Date range filter
  if (query.from && query.to) {
    const from = new Date(query.from);
    const to = new Date(query.to);

    from.setHours(0, 0, 0, 0);
    to.setHours(23, 59, 59, 999);

    where.startTime = Between(from, to);
  }

  const records = await this.callRecordService.findAll(where, [
    'agent',
    'account',
  ]);

  const operatorMap = new Map<string, any>();

  records.forEach((record) => {
    if (!record.agent) return;

    const operator = record.agent.name;
    const dateStr = record.startTime.toISOString().split('T')[0];
    const clientId = record.account?.clientId;
    const key = `${operator}-${dateStr}`;

    if (!operatorMap.has(key)) {
      operatorMap.set(key, {
        operator,
        date: dateStr,
        clientId,
        totalCalls: 0,
        incomingCalls: 0,
        outgoingCalls: 0,
        completedCalls: 0,
        missedCalls: 0,
        totalDurationSeconds: 0,
      });
    }

    const m = operatorMap.get(key);
    m.totalCalls++;

    const callType = (record.callType || '').toLowerCase();
    callType === 'inbound' || callType === 'incoming'
      ? m.incomingCalls++
      : m.outgoingCalls++;

    const status = (record.status || '').toLowerCase();
    status === 'completed' ? m.completedCalls++ : m.missedCalls++;

    m.totalDurationSeconds += record.duration || 0;
  });

  return {
    success: true,
    data: Array.from(operatorMap.values()).map((m) => ({
      ...m,
      avgDuration: m.completedCalls
        ? Math.round(m.totalDurationSeconds / m.completedCalls)
        : 0,
      totalMinutes: Math.ceil(m.totalDurationSeconds / 60),
      successRate: m.totalCalls
        ? +((m.completedCalls / m.totalCalls) * 100).toFixed(1)
        : 0,
    })),
  };
}

  @Get('/by-page')
  async findByPage(@Query() query: any, @Request() req) {
    const page = Number(query.page) || 1;
    const limit = Math.min(Number(query.limit) || 10, 1000);

    const where: any = {};

    // Role-based agent filtering
    if (!IsAdmin(req) && !IsManager(req)) {
      where.agentId = req.user.id;
    } else if (query?.agentId && !isNaN(Number(query?.agentId))) {
      where.agentId = Number(query.agentId);
    }

    if (query?.disposition) where.disposition = query.disposition;

    // Client filter
    if (query?.clientId && !isNaN(Number(query?.clientId))) {
      where.clientId = Number(query.clientId);
    }

    // Date range filter
    if (query?.from && query?.to) {
      const from = new Date(query.from);
      const to = new Date(query.to);
      from.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);
      where.startTime = { from, to };
    }
    const search = (query?.search || '').toString();

    const result = await this.callRecordService.findByPage(
      where,
      page,
      limit,
      search,
    );

    return {
      data: CallRecordResource.toCollection(result.data),
      meta: {
        total: result.total,
        page,
        limit,
        totalPages: result.totalPages,
      },
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const callRecord = await this.callRecordService.findOne(+id);
    if (!callRecord) {
      throw new Error('Call Record not found!');
    }
    return CallRecordResource.toResponse(callRecord);
  }




  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCallRecordDto: UpdateCallRecordDto,
  ) {
    return CallRecordResource.toResponse(
      await this.callRecordService.update(+id, updateCallRecordDto),
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.callRecordService.remove(+id);
  }




}

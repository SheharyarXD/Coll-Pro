import { Injectable, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  Brackets,
  DeepPartial,
  FindOptionsWhere,
  In,
  Repository,
} from 'typeorm';
import { BatchItemAttribute } from '../batch/entities/batch-item-attribute.entity';
import { Client } from '../client/entities/client.entity';
import { AccountResource } from '../resources/account.resource';
import { CreateAccountDto } from './dto/create-account.dto';
import { Account } from './entities/account.entity';
import { StatusEnum } from '../status/entities/status.entity';
import { PickKeysByType } from 'typeorm/common/PickKeysByType';
import { PinoLogger } from 'nestjs-pino';
import { Payment } from 'src/payment/entities/payment.entity';
import { SmsLog } from 'src/sayqal-sms/entities/sms-log.entity';
import { CallRecord } from 'src/call-record/entities/call-record.entity';
import { PromisePayment } from 'src/promise-payment/entities/promise-payment.entity';
import { AccountStatusLog } from './entities/account-status-log.entity';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
    @InjectRepository(SmsLog)
    private readonly smsLogRepo: Repository<SmsLog>,
    @InjectRepository(PromisePayment)
    private readonly promiseRepo: Repository<PromisePayment>,
    @InjectRepository(AccountStatusLog)
    private readonly accountStatusLog: Repository<AccountStatusLog>,
  ) {}

  async create(createAccountDto: CreateAccountDto) {
    const newAccount = this.accountRepo.create(createAccountDto);
    const saved = await this.accountRepo.save(newAccount);
    await this.accountStatusLogSave({
      accountId: saved.id,
      statusId: saved.status,
      previousStatusId: null,
    });
    return saved;
  }

  async dashboard(
    @Query()
    where: Partial<{ agent_id?: string | number; client_id?: string | number }>,
  ) {
    const rawAgent = where?.agent_id;
    const agentId =
      typeof rawAgent === 'string'
        ? Number(rawAgent)
        : typeof rawAgent === 'number'
          ? rawAgent
          : null;

    const rawClient = where?.client_id;
    const clientId =
      typeof rawClient === 'string'
        ? Number(rawClient)
        : typeof rawClient === 'number'
          ? rawClient
          : null;

    const qb = this.accountRepo
      .createQueryBuilder('account')
      .leftJoinAndSelect('account.client', 'client')
      .where('account.module_id IS NULL')
      .leftJoinAndSelect(
        'account.callRecords',
        'callRecord',
        `callRecord.startTime = (
         SELECT MAX(cr.start_time) 
         FROM call_records cr 
         WHERE cr.account_id = account.id
         ${agentId ? 'AND cr.agent_id = :agentId' : ''}
       )`,
        agentId ? { agentId } : {},
      )
      .orderBy('callRecord.startTime', 'DESC')
      .skip(0)
      .take(10);

    // If agent filter is provided, add a WHERE
    if (agentId) {
      qb.andWhere('callRecord.agent_id = :agentId', { agentId });
    }

    // If client filter is provided, add a WHERE
    if (clientId) {
      qb.andWhere('client.id = :clientId', { clientId });
    }

    const accountsWithLatestCall = await qb.getMany();

    const accounts = AccountResource.toCollection(accountsWithLatestCall);

    // Build base query for stats with client filter
    const baseQuery = this.accountRepo
      .createQueryBuilder('account')
      .leftJoin('account.client', 'client')
      .where('account.module_id IS NULL');

    if (clientId) {
      baseQuery.andWhere('client.id = :clientId', { clientId });
    }

    const totalAccounts: number = await baseQuery.getCount();

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    const newAccountsQuery = this.accountRepo
      .createQueryBuilder('account')
      .leftJoin('account.client', 'client')
      .where('account.module_id IS NULL')
      .andWhere('account.createdAt BETWEEN :sevenDaysAgo AND :now', {
        sevenDaysAgo,
        now,
      });

    if (clientId) {
      newAccountsQuery.andWhere('client.id = :clientId', { clientId });
    }

    const newAccountsLast7Days = await newAccountsQuery.getCount();

    // Total debt with client filter
    const totalDebtQuery = this.accountRepo
      .createQueryBuilder('account')
      .select('COALESCE(SUM(account.totalDebt), 0)', 'total')
      .where('account.module_id IS NULL');

    if (clientId) {
      totalDebtQuery.andWhere('account.clientId = :clientId', { clientId });
    }
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const startOfWeek = new Date();
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const totalDebt = await totalDebtQuery.getRawOne<{
      total: number | undefined;
    }>();
    const totalDebtOutstanding = totalDebt?.total || 0;

    // Payments collected today with client filter
    const paymentsQuery = this.accountRepo
      .createQueryBuilder('account')
      .select('COALESCE(SUM(account.lastPaymentAmount), 0)', 'total')
      .where('account.module_id IS NULL')
      .andWhere('account.lastPaymentDate <= :today', { today: new Date() });

    if (clientId) {
      paymentsQuery.andWhere('account.clientId = :clientId', { clientId });
    }

    const payments = await paymentsQuery.getRawOne<{
      total: number | undefined;
    }>();
    const paymentsCollectedToday = payments?.total || 0;

    const pinflQuery = this.accountRepo
      .createQueryBuilder('account')
      .select('COUNT(DISTINCT account.pinfl)', 'count')
      .where('account.module_id IS NULL')
      .andWhere('account.pinfl IS NOT NULL');

    if (clientId) {
      pinflQuery.andWhere('account.clientId = :clientId', { clientId });
    }

    const totalPINFLRaw = await pinflQuery.getRawOne<{ count: string }>();
    const totalPINFL = Number(totalPINFLRaw?.count || 0);

    const callBase = this.accountRepo
      .createQueryBuilder('account')
      .leftJoin('account.callRecords', 'cr')
      .where('account.module_id IS NULL');

    if (agentId) {
      callBase.andWhere('cr.agent_id = :agentId', { agentId });
    }

    if (clientId) {
      callBase.andWhere('account.clientId = :clientId', { clientId });
    }
    const todayCalls = await callBase
      .clone()
      //  .andWhere('cr.start_time >= :startOfToday', { startOfToday })
      .getCount();
    const noAnswers = await callBase
      .clone()
      .andWhere('cr.status != :disp', { disp: 'completed' })
      .getCount();
    const connectedCalls = await callBase
      .clone()
      .andWhere('cr.status = :status', { status: 'completed' })
      .getCount();
    const onlineStaff = await this.accountRepo.manager
      .createQueryBuilder()
      .from('users', 'u')
      .where('u.live_status = :status', { status: 'Available' })
      .getCount();

    const successRate =
      todayCalls > 0 ? ((connectedCalls / todayCalls) * 100).toFixed(2) : 0;
    const failedCalls = await callBase
      .clone()
      .andWhere('cr.status IN (:...statuses)', {
        statuses: ['busy', 'failed', 'no-answer'],
      })
      .andWhere('cr.start_time BETWEEN :startOfToday AND :endOfToday', {
        startOfToday,
        endOfToday,
      })
      .getCount();
    const smsSent = await this.smsLogRepo.count({
      //  where: {
      //    createdAt: Between(startOfToday, endOfToday),
      //  },
    });
    const ptpBase = this.promiseRepo
      .createQueryBuilder('ptp')
      .leftJoin('ptp.account', 'account')
      .where('account.module_id IS NULL')
      // .andWhere('ptp.created_at BETWEEN :startOfToday AND :endOfToday', {
      //   startOfToday,
      //   endOfToday,
      // })
      .andWhere('ptp.status != :broken', { broken: 'broken' });

    if (agentId) {
      ptpBase.andWhere('ptp.agent_id = :agentId', { agentId });
    }

    if (clientId) {
      ptpBase.andWhere('account.client_id = :clientId', { clientId });
    }

    const ptpCount = await ptpBase.getCount();

    const ptpAmountRaw = await ptpBase
      .clone()
      .select('COALESCE(SUM(ptp.amount),0)', 'total')
      .getRawOne();

    const ptpAmount = Number(ptpAmountRaw?.total || 0);

    const uniquePhonesRaw = await this.accountRepo.manager
      .createQueryBuilder(CallRecord, 'cr')
      .select('COUNT(DISTINCT cr.phone_number)', 'count')
      .getRawOne();

    const uniquePhoneNumbers = Number(uniquePhonesRaw?.count || 0);
    const responseRate = successRate;
    const completedPayments = await this.paymentRepo
      .createQueryBuilder('payment')
      // .where('payment.created_at BETWEEN :startOfToday AND :endOfToday', {
      //   startOfToday,
      //   endOfToday,
      // })
      .getCount();

    const recoveryRate =
      totalAccounts > 0
        ? ((completedPayments / totalAccounts) * 100).toFixed(2)
        : 0;
    const weekCollectionQB = this.paymentRepo
      .createQueryBuilder('payment')
      .leftJoin('payment.account', 'account')
      .select('COALESCE(SUM(payment.amount),0)', 'total')
      .where('payment.payment_date >= :startOfWeek', { startOfWeek })
      .andWhere('account.module_id IS NULL');

    if (clientId) {
      weekCollectionQB.andWhere('account.client_id = :clientId', { clientId });
    }

    const weekCollectionRaw = await weekCollectionQB.getRawOne();
    const collectionsThisWeek = Number(weekCollectionRaw?.total || 0);

    const monthCollectionQB = this.paymentRepo
      .createQueryBuilder('payment')
      .leftJoin('payment.account', 'account')
      .select('COALESCE(SUM(payment.amount),0)', 'total')
      .where('payment.payment_date >= :startOfMonth', { startOfMonth })
      .andWhere('account.module_id IS NULL');

    if (clientId) {
      monthCollectionQB.andWhere('account.client_id = :clientId', { clientId });
    }

    const monthCollectionRaw = await monthCollectionQB.getRawOne();
    const collectionsThisMonth = Number(monthCollectionRaw?.total || 0);

    const avgPaymentQB = this.paymentRepo
      .createQueryBuilder('payment')
      .leftJoin('payment.account', 'account')
      .select('COALESCE(AVG(payment.amount),0)', 'avg')
      .where('account.module_id IS NULL');

    if (clientId) {
      avgPaymentQB.andWhere('account.client_id = :clientId', { clientId });
    }

    const avgPaymentRaw = await avgPaymentQB.getRawOne();
    const averagePaymentAmount = Number(avgPaymentRaw?.avg || 0);

    return {
      accounts,
      totalAccounts,
      totalDebtOutstanding,
      paymentsCollectedToday,
      newAccountsLast7Days,
      averageDailyCollections: 0,
      averageCallDuration: '0',
      totalPINFL,

      todayCalls,
      noAnswers,
      connectedCalls,
      onlineStaff,

      successRate,
      failedCalls,
      smsSent,
      ptp: ptpCount,
      ptpAmount,
      collectionsThisWeek,
      collectionsThisMonth,
      averagePaymentAmount,
      responseRate,
      recoveryRate,
      uniquePhoneNumbers,
    };
  }

  async fetchAllOriginalColumns(): Promise<any[]> {
    // Get all DB column names exactly as in the database
    const columns = this.accountRepo.metadata.columns.map(
      (col) => `account.${col.databaseName} AS ${col.databaseName}`,
    );

    return await this.accountRepo
      .createQueryBuilder('account')
      .select(columns)
      .getRawMany();
  }

  async accounts(filters: Record<string, unknown>) {
    try {
      const query = this.accountRepo
        .createQueryBuilder('account')
        .leftJoinAndSelect('account.client', 'client')
        .where('account.module_id IS NULL')
        .orderBy('account.agentId', 'ASC');

      const clientFilter = filters?.client;
      if (
        (Array.isArray(clientFilter) && clientFilter.length > 0) ||
        (typeof clientFilter === 'string' && clientFilter.trim() !== '')
      ) {
        const clientList = Array.isArray(clientFilter)
          ? clientFilter
          : clientFilter.split(',');
        query.andWhere('client.name IN (:...client)', {
          client: clientList,
        });
      }
      if (typeof filters?.pinfl === 'string' && filters.pinfl.trim() !== '') {
        query.andWhere('account.pinfl = :pinfl', {
          pinfl: filters.pinfl,
        });
      }
      if (
        typeof filters?.customerId === 'string' &&
        filters.customerId.trim() !== ''
      ) {
        query.andWhere('account.customerId = :customerId', {
          customerId: filters.customerId,
        });
      }
      if (
        typeof filters?.contractNumber === 'string' &&
        filters.contractNumber.trim() !== ''
      ) {
        query.andWhere('account.contractNumber = :contractNumber', {
          contractNumber: filters.contractNumber,
        });
      }
      if (typeof filters?.status === 'string' && filters.status.trim() !== '') {
        query.andWhere('account.status IN (:...status)', {
          status: filters.status.split(','),
        });
      }
      if (
        typeof filters?.collectors === 'string' &&
        filters.collectors.trim() !== ''
      ) {
        query.andWhere('account.agentId IN (:...collectors)', {
          collectors: filters.collectors.split(','),
        });
      }
      if (typeof filters?.name === 'string' && filters.name.trim() !== '') {
        query.andWhere('account.fullName LIKE :name', {
          name: `%${filters.name}%`,
        });
      }
      if (filters?.search) {
        const searchStr = filters?.search;
        query.andWhere(
          new Brackets((qb) => {
            qb.where('account.fullName LIKE :searchName', {
              searchName: `%${searchStr}%`,
            })
              .orWhere('account.contractNumber = :contractNumber', {
                contractNumber: searchStr,
              })
              .orWhere('account.phone1 = :phone1', {
                phone1: searchStr,
              })
              .orWhere('account.phone2 = :phone2', {
                phone2: searchStr,
              })
              .orWhere('account.passportInfo = :passportInfo', {
                passportInfo: searchStr,
              })
              .orWhere('account.pinfl = :pinfl', {
                pinfl: searchStr,
              });
          }),
        );
      }
      if (filters.isCampaign === 'false') {
        query.andWhere('account.isCampaign = :isCampaign', {
          isCampaign: 0,
        });
      }
      if (Number(filters?.daysLateMin) > 0) {
        // console.log('daysLateMin', typeof filters?.daysLateMin);
        query.andWhere('account.daysOverdue >= :daysLateMin', {
          daysLateMin: Number(filters.daysLateMin),
        });
      }
      if (Number(filters?.daysLateMax) > 0) {
        // console.log('daysLateMax', filters?.daysLateMax);
        query.andWhere('account.daysOverdue <=:daysLateMax', {
          daysLateMax: Number(filters.daysLateMax),
        });
      }
      if (
        typeof filters?.campaigns === 'string' &&
        filters.campaigns.trim() !== ''
      ) {
        query.leftJoinAndSelect('account.campaignItems', 'campaigns');
        query.andWhere('campaign_id IN (:...campaignIds)', {
          campaignIds: filters.campaigns.split(','),
        });
      }
      const allowedDateFields = [
        'contractDate',
        'nextPaymentDate',
        'lastPaymentDate',
      ];
      if (
        typeof filters?.dateFilterType === 'string' &&
        allowedDateFields.includes(filters.dateFilterType) &&
        typeof filters?.from === 'string' &&
        filters.from !== '' &&
        typeof filters?.to === 'string' &&
        filters.to !== ''
      ) {
        query.andWhere(
          `DATE(item.${filters.dateFilterType}) BETWEEN :from AND :to `,
          {
            to: filters.to,
            from: filters.from,
          },
        );
      }
      const allowedBulkFields = ['contractNumber', 'clientId', 'passportInfo']; // example
      if (
        typeof filters?.bulkSearchType === 'string' &&
        allowedBulkFields.includes(filters.bulkSearchType) &&
        typeof filters?.bulkSearchValues === 'string' &&
        filters.bulkSearchValues.length
      ) {
        const bulkSearchValues = filters.bulkSearchValues.split(',');
        query.andWhere(
          `account.${filters.bulkSearchType} IN (:...bulkSearchValues)`,
          {
            bulkSearchValues,
          },
        );
      }
      // if (filters.attributeName) {
      //   query.andWhere('attribute.attribute_name ILIKE :attributeName', { attributeName: `%${filters.attributeName}%` });
      // }
      //
      // if (filters.attributeValue) {
      //   query.andWhere('attribute.attribute_value ILIKE :attributeValue', { attributeValue: `%${filters.attributeValue}%` });
      // }
      // Apply pagination
      const pageRaw = filters?.page;
      const limitRaw = filters?.limit;
      const page =
        typeof pageRaw === 'string'
          ? parseInt(pageRaw, 10) || 1
          : typeof pageRaw === 'number'
            ? pageRaw || 1
            : 1;
      const limit =
        typeof limitRaw === 'string'
          ? parseInt(limitRaw, 10) || 10
          : typeof limitRaw === 'number'
            ? limitRaw || 10
            : 10;
      const offset = (page - 1) * limit;
      query.groupBy('account.id').skip(offset).take(limit);

      const [data, total] = await query.getManyAndCount();
      return {
        data,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (e) {
      return {
        data: [],
        total: 0,
        page: 1,
        limit: 1000,
      };
    }
  }

  async findAll(
    where?: any,
    relations: string[] = [],
    limit: number | null = null,
  ) {
    return await this.accountRepo.find({
      where: where ?? {},
      relations: relations,
      ...(limit ? { take: limit } : {}),
    });
  }

  async findOne(
    id: number,
    relations: string[] = ['client', 'batchItems.batch', 'agent', 'products'],
  ) {
    return await this.accountRepo.findOne({
      where: { id },
      relations: relations,
    });
  }

  async update(id: number, updateAccountDto: Record<any, any>) {
    const account = await this.accountRepo.findOne({ where: { id } });
    if (!account) {
      return null;
    }
    const previousStatus = account.status;
    const updatedAccountItem = this.accountRepo.merge(
      account,
      updateAccountDto,
    );
    const saved = await this.accountRepo.save(updatedAccountItem);
    const nextStatus = saved.status;
    if (
      typeof updateAccountDto?.status !== 'undefined' &&
      previousStatus !== nextStatus
    ) {
      await this.accountStatusLogSave({
        accountId: saved.id,
        statusId: nextStatus,
        previousStatusId: previousStatus,
      });
    }
    return saved;
  }

  remove(id: number) {
    return `This action removes a #${id} account`;
  }

  async updateAccountsBulk(accounts: Account[]): Promise<void> {
    if (!accounts.length) return;
    const ids = accounts
      .map((account) => account.id)
      .filter((id): id is number => typeof id === 'number');
    const existing = ids.length
      ? await this.accountRepo.find({
          where: { id: In(ids) },
          select: ['id', 'status'],
        })
      : [];
    const statusMap = new Map(
      existing.map((account) => [account.id, account.status]),
    );
    await this.accountRepo.save(accounts);
    // save() in TypeORM works for both new + existing (UPSERT-like)

    const statusLogs: DeepPartial<AccountStatusLog>[] = [];
    for (const account of accounts) {
      const previousStatus = statusMap.get(account.id);
      const nextStatus = account.status;
      if (typeof previousStatus === 'number' && previousStatus !== nextStatus) {
        statusLogs.push({
          accountId: account.id,
          statusId: nextStatus,
          previousStatusId: previousStatus,
        });
      }
    }
    if (statusLogs.length) {
      await this.accountStatusLog.save(
        statusLogs.map((log) => this.accountStatusLog.create(log)),
      );
    }
  }

  mergeAccountData(account: Account, newData: Partial<Account>): Account {
    return {
      ...account,
      ...newData,
    };
  }

  /**
   * 🔍 Find all accounts that match keys in bulk
   */
  async findAccountsBulk(keys: string[], clientId: number): Promise<Account[]> {
    if (!keys.length) return [];

    // Split keys back into fields
    const keyParts = keys.map((k) => k.split('|'));
    const customerIds = keyParts.map((p) => p[0]).filter(Boolean);
    const contractNumbers = keyParts.map((p) => p[1]).filter(Boolean);
    const pinfls = keyParts.map((p) => p[2]).filter(Boolean);
    // const productModels = keyParts.map((p) => p[3]).filter(Boolean);

    return this.accountRepo.find({
      where: [
        {
          client: { id: clientId },
          customerId: In(customerIds),
          contractNumber: In(contractNumbers),
          pinfl: In(pinfls),
          // productModel: In(productModels),
        },
      ],
      relations: ['agent', 'products', 'client'],
    });
  }

  /**
   * ➕ Create missing accounts in bulk
   */
  async createAccountsBulk(
    keys: string[],
    client: Client,
    Items: {
      key: string;
      newItem: Record<string, any>;
      attributes: BatchItemAttribute[];
    }[],
  ): Promise<Account[]> {
    if (!keys.length) return [];

    const accounts = keys.map((key) => {
      const item = Items.find((item) => item.key === key);
      return this.accountRepo.create({
        ...item?.newItem,
        totalAmount: item?.newItem?.totalDebt || 0,
        status: StatusEnum.New,
        client: { id: client.id },
      } as unknown as DeepPartial<Account>);
    });

    const created = await this.accountRepo.save(accounts);
    if (created.length) {
      const statusLogs = created.map((account) => ({
        accountId: account.id,
        statusId: account.status,
        previousStatusId: null,
      }));
      if (statusLogs.length) {
        await this.accountStatusLog.save(
          statusLogs.map((log) => this.accountStatusLog.create(log)),
        );
      }
    }
    return created;
  }

  /**
   * 🔑 Build a unique account key (stringified identifier)
   */
  buildAccountKey(
    data:
      | {
          customerId?: string;
          contractNumber?: string;
          pinfl?: string;
        }
      | Account,
  ): string {
    return [
      data.customerId || '',
      data.contractNumber || '',
      data.pinfl || '',
      // data.productModel || '',
    ]
      .map((v) => v?.toString().trim() ?? '')
      .join('|'); // delimiter
  }

  async sum<K extends PickKeysByType<Account, number>>(
    column: K = 'totalAmount' as K,
    where?: FindOptionsWhere<Account>,
  ) {
    return await this.accountRepo.sum(column, where ?? {});
  }
  async accountStatusLogSave(statusLog: DeepPartial<AccountStatusLog>) {
    const accountStatusLog = this.accountStatusLog.create(statusLog);
    return await this.accountStatusLog.save(accountStatusLog);
  }
}

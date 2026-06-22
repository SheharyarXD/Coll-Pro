import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Brackets, LessThanOrEqual, Repository } from 'typeorm';
import { Account } from '../account/entities/account.entity';
import { Payment } from '../payment/entities/payment.entity';
import { PromisePayment } from '../promise-payment/entities/promise-payment.entity';
import {
  CallRecord,
  CallStatus,
} from '../call-record/entities/call-record.entity';
import { User } from '../user/entities/user.entity';
import { Note } from '../note/entities/note.entity';
import { FieldVisitReport } from '../field-visit/entities/field-visit-report.entity';
import { SmsLog } from '../sayqal-sms/entities/sms-log.entity';
import { Client } from '../client/entities/client.entity';
import { UserLog } from '../auth/entities/user-log.entity';
import { Schedule } from '../schedule/schedule.entity';
import { AccountResource } from '../resources/account.resource';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepo: Repository<Account>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(PromisePayment)
    private readonly promisePaymentRepo: Repository<PromisePayment>,
    @InjectRepository(CallRecord)
    private readonly callRecordRepo: Repository<CallRecord>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Note)
    private readonly noteRepo: Repository<Note>,
    @InjectRepository(FieldVisitReport)
    private readonly fieldVisitLogRepo: Repository<FieldVisitReport>,
    @InjectRepository(SmsLog)
    private readonly smsLogRepo: Repository<SmsLog>,
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    @InjectRepository(UserLog)
    private readonly userLogRepo: Repository<UserLog>,
    @InjectRepository(Schedule)
    private readonly shiftRepo: Repository<Schedule>,
  ) {}

  // Get Reports Overview KPIs
  async getOverview(clientIds?: number[]) {
    try {
      const now = new Date();
      const todayStart = new Date(now);
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(now);
      todayEnd.setHours(23, 59, 59, 999);

      // Total Collections (sum of all payments)
      let totalCollectionsQuery = this.paymentRepo
        .createQueryBuilder('payment')
        .select('COALESCE(SUM(payment.amount), 0)', 'total');

      if (clientIds && clientIds.length > 0) {
        totalCollectionsQuery = totalCollectionsQuery
          .innerJoin('payment.account', 'account')
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      const totalCollectionsResult = await totalCollectionsQuery.getRawOne<{
        total: string;
      }>();

      const totalCollections = parseFloat(totalCollectionsResult?.total || '0');

      // Daily Target (can be configured, using 12 billion as default)
      const dailyTarget = 12000000000;

      // Active Collectors (users with calls today)
      const activeCollectorsResult = await this.callRecordRepo
        .createQueryBuilder('callRecord')
        .select('COUNT(DISTINCT callRecord.agent_id)', 'count')
        .innerJoin('callRecord.agent', 'user')
        .where('DATE(callRecord.start_time) = DATE(:today)', { today: now })
        .andWhere('user.status = :status', { status: 'active' })
        .getRawOne<{ count: string }>();

      const activeCollectors = parseInt(activeCollectorsResult?.count || '0');

      // Calls Today
      const callsToday = await this.callRecordRepo
        .createQueryBuilder('callRecord')
        .where('callRecord.start_time BETWEEN :start AND :end', {
          start: todayStart,
          end: todayEnd,
        })
        .getCount();

      // Recovery Rate (payments / total debt)
      let totalDebtQuery = this.accountRepo
        .createQueryBuilder('account')
        .select('COALESCE(SUM(account.totalDebt), 0)', 'total');

      if (clientIds && clientIds.length > 0) {
        totalDebtQuery = totalDebtQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      const totalDebtResult = await totalDebtQuery.getRawOne<{
        total: string;
      }>();

      const totalDebt = parseFloat(totalDebtResult?.total || '0');
      const recoveryRate =
        totalDebt > 0 ? (totalCollections / totalDebt) * 100 : 0;

      return {
        totalCollections,
        dailyTarget,
        activeCollectors,
        callsToday,
        recoveryRate: parseFloat(recoveryRate.toFixed(1)),
      };
    } catch (error) {
      console.error('Error fetching reports overview:', error);
      throw error;
    }
  }

  // Get Financial Summary Data
  async getFinancialSummary(period: string = 'current', clientIds?: number[]) {
    try {
      const now = new Date();
      let startDate: Date;
      let endDate: Date = new Date();

      // Calculate date range based on period
      switch (period) {
        case 'last-month':
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          endDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            0,
            23,
            59,
            59,
            999,
          );
          break;
        case 'last-quarter':
          const quarter = Math.floor(now.getMonth() / 3);
          startDate = new Date(now.getFullYear(), (quarter - 1) * 3, 1);
          endDate = new Date(
            now.getFullYear(),
            quarter * 3,
            0,
            23,
            59,
            59,
            999,
          );
          break;
        case 'all':
          startDate = new Date(0); // Beginning of time
          break;
        case 'current':
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
      }

      // Build base query for accounts with relationships
      let accountsQuery = this.accountRepo
        .createQueryBuilder('account')
        .leftJoinAndSelect('account.payments', 'payments')
        .leftJoinAndSelect('account.promises', 'promises');

      if (clientIds && clientIds.length > 0) {
        accountsQuery = accountsQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      // Get all accounts (total contracts = total accounts) with relationships
      const allAccounts = await accountsQuery.getMany();
      console.log(`[Financial Summary] Loaded ${allAccounts.length} accounts`);
      if (allAccounts.length > 0) {
        const firstAccount = allAccounts[0];
        console.log(
          `[Financial Summary] Sample account - Payments: ${firstAccount.payments?.length || 0}, Promises: ${firstAccount.promises?.length || 0}`,
        );
      }

      // Get completed payments (status = 'completed')
      let paymentsQuery = this.paymentRepo
        .createQueryBuilder('payment')
        .where('payment.status = :status', { status: 'completed' });

      if (clientIds && clientIds.length > 0) {
        paymentsQuery = paymentsQuery
          .innerJoin('payment.account', 'account')
          .innerJoin('account.client', 'client')
          .andWhere('client.id IN (:...clientIds)', { clientIds });
      }

      const completedPayments = await paymentsQuery.getMany();
      const totalPaymentsAmount = completedPayments.reduce(
        (sum, p) => sum + parseFloat(String(p.amount || 0)),
        0,
      );

      // Get total debt from all accounts
      let totalDebtQuery = this.accountRepo
        .createQueryBuilder('account')
        .select('COALESCE(SUM(account.totalDebt), 0)', 'total');

      if (clientIds && clientIds.length > 0) {
        totalDebtQuery = totalDebtQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      const totalDebtResult = await totalDebtQuery.getRawOne<{
        total: string;
      }>();
      const totalDebt = parseFloat(totalDebtResult?.total || '0');

      // Calculate effectiveness: (Total payment received / Total Debt amount) * 100
      const effectiveness =
        totalDebt > 0 ? (totalPaymentsAmount / totalDebt) * 100 : 0;

      /*      // Get accounts with payments
      let accountsWithPaymentsQuery = this.accountRepo
        .createQueryBuilder('account')
        .innerJoin('account.payments', 'payment', 'payment.status = :status', { status: 'completed' });
      
      if (clientIds && clientIds.length > 0) {
        accountsWithPaymentsQuery = accountsWithPaymentsQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      
      const accountsWithPayments = await accountsWithPaymentsQuery.getCount();

      // Get closed contracts (total_debt = 0 or very small)
      let closedAccountsQuery = this.accountRepo
        .createQueryBuilder('account')
        .where('(account.totalDebt = 0 OR account.totalDebt IS NULL OR account.totalDebt < 0.01)');
      
      if (clientIds && clientIds.length > 0) {
        closedAccountsQuery = closedAccountsQuery
          .innerJoin('account.client', 'client')
          .andWhere('client.id IN (:...clientIds)', { clientIds });
      }
      
      const closedAccounts = await closedAccountsQuery.getMany();
      const closedAmount = closedAccounts.reduce((sum, a) => sum + parseFloat(String(a.totalAmount || 0)), 0);

      // Get accounts with PTP
      let accountsWithPTPQuery = this.accountRepo
        .createQueryBuilder('account')
        .innerJoin('account.promises', 'promise');
      
      if (clientIds && clientIds.length > 0) {
        accountsWithPTPQuery = accountsWithPTPQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      
      const accountsWithPTP = await accountsWithPTPQuery.getCount();

      // Get total PTP amount
      let ptpAmountQuery = this.promisePaymentRepo
        .createQueryBuilder('promise')
        .select('COALESCE(SUM(promise.amount), 0)', 'total');
      
      if (clientIds && clientIds.length > 0) {
        ptpAmountQuery = ptpAmountQuery
          .innerJoin('promise.account', 'account')
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      
      const ptpAmountResult = await ptpAmountQuery.getRawOne<{ total: string }>();
      const totalPTPAmount = parseFloat(ptpAmountResult?.total || '0');

      // Get total promises (staff workload)
      let totalPromisesQuery = this.promisePaymentRepo.createQueryBuilder('promise');
      
      if (clientIds && clientIds.length > 0) {
        totalPromisesQuery = totalPromisesQuery
          .innerJoin('promise.account', 'account')
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      
      const totalPromises = await totalPromisesQuery.getCount();

      // Get accounts with no payments and no PTP (N/A)
      const accountsNA = allAccounts.filter(account => {
        // Check if account has completed payments
        const accountCompletedPayments = account.payments?.filter(p => p.status === 'completed') || [];
        const hasPayments = accountCompletedPayments.length > 0;
        const hasPTP = account.promises && account.promises.length > 0;
        const isClosed = !account.totalDebt || parseFloat(String(account.totalDebt)) < 0.01;
        return !hasPayments && !hasPTP && !isClosed;
      });*/

      // Group by month for historical data
      const metricsByMonth: Map<string, any> = new Map();

      // For "current" period, use ALL accounts (already loaded with relationships above)
      // For historical periods, filter by createdAt
      let accountsToProcess: Account[];

      if (period === 'current') {
        // Use allAccounts for current period - no date filtering
        accountsToProcess = allAccounts;
        console.log(
          `[Financial Summary] Period: current - Using ALL ${allAccounts.length} accounts (no date filter)`,
        );
      } else {
        // For historical periods, filter by createdAt
        let periodAccountsQuery = this.accountRepo
          .createQueryBuilder('account')
          .leftJoinAndSelect('account.payments', 'payments')
          .leftJoinAndSelect('account.promises', 'promises')
          .where('account.createdAt BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
          });

        if (clientIds && clientIds.length > 0) {
          periodAccountsQuery = periodAccountsQuery
            .innerJoin('account.client', 'client')
            .andWhere('client.id IN (:...clientIds)', { clientIds });
        }

        accountsToProcess = await periodAccountsQuery.getMany();
        console.log(
          `[Financial Summary] Period: ${period}, Found ${accountsToProcess.length} accounts filtered by date`,
        );
      }

      console.log(
        `[Financial Summary] Processing ${accountsToProcess.length} accounts`,
      );
      if (accountsToProcess.length > 0) {
        const sample = accountsToProcess[0];
        console.log(
          `[Financial Summary] Sample account to process - ID: ${sample.id}, Payments: ${sample.payments?.length || 0}, Promises: ${sample.promises?.length || 0}, TotalAmount: ${sample.totalAmount}, TotalDebt: ${sample.totalDebt}`,
        );
      }

      for (const account of accountsToProcess) {
        let accountDate: Date;
        if (period === 'current') {
          // For current period, group all accounts by current month
          accountDate = new Date(now.getFullYear(), now.getMonth(), 1);
        } else {
          // For historical periods, group by account creation date
          accountDate = account.createdAt
            ? new Date(account.createdAt)
            : new Date();
        }
        const monthKey = `${accountDate.getFullYear()}-${String(accountDate.getMonth() + 1).padStart(2, '0')}`;
        const uploadDate = `${monthKey}-01`; // First day of month for display

        if (!metricsByMonth.has(monthKey)) {
          metricsByMonth.set(monthKey, {
            uploadDate,
            totalContracts: 0,
            totalAmountOfContracts: 0,
            totalContractsNA: 0,
            totalContractsWithPTP: 0,
            totalContractsWithPayments: 0,
            totalAmountOfPTP: 0,
            totalPayments: 0, // Payment count
            totalAmountOfPayments: 0, // Total payment amount
            totalPromises: 0, // Staff workload - total promises
            totalClosedContracts: 0,
            amountOfClosedContracts: 0,
            totalDebt: 0, // Total debt for effectiveness calculation
          });
        }

        const metrics = metricsByMonth.get(monthKey);
        metrics.totalContracts += 1;
        metrics.totalAmountOfContracts += parseFloat(
          String(account.totalAmount || 0),
        );
        metrics.totalDebt += parseFloat(String(account.totalDebt || 0));

        // Check if account has PTP
        const hasPTP = account.promises && account.promises.length > 0;
        if (hasPTP) {
          metrics.totalContractsWithPTP += 1;
          const ptpAmount = account.promises.reduce(
            (sum, p) => sum + parseFloat(String(p.amount || 0)),
            0,
          );
          metrics.totalAmountOfPTP += ptpAmount;
          // Count promises for staff workload
          metrics.totalPromises += account.promises.length;
        }

        // Check if account has completed payments
        const accountPayments =
          account.payments?.filter((p) => p.status === 'completed') || [];
        const hasPayments = accountPayments.length > 0;
        if (hasPayments) {
          metrics.totalContractsWithPayments += 1;
          // totalPayments here represents payment count
          metrics.totalPayments += accountPayments.length;
          const paymentAmount = accountPayments.reduce(
            (sum, p) => sum + parseFloat(String(p.amount || 0)),
            0,
          );
          metrics.totalAmountOfPayments += paymentAmount;
        }

        // Check if account is closed
        const isClosed =
          !account.totalDebt || parseFloat(String(account.totalDebt)) < 0.01;
        if (isClosed) {
          metrics.totalClosedContracts += 1;
          metrics.amountOfClosedContracts += parseFloat(
            String(account.totalAmount || 0),
          );
        } else {
          // N/A contracts (no payments, no PTP, not closed)
          if (!hasPayments && !hasPTP) {
            metrics.totalContractsNA += 1;
          }
        }
      }

      // Calculate effectiveness for each month
      // Effectiveness = (Total payment received / Total Debt amount) * 100
      const monthlyData = Array.from(metricsByMonth.values()).map((metrics) => {
        const monthlyEffectiveness =
          metrics.totalDebt > 0
            ? (metrics.totalAmountOfPayments / metrics.totalDebt) * 100
            : 0;

        return {
          uploadDate: metrics.uploadDate,
          totalContracts: metrics.totalContracts,
          totalAmountOfContracts: metrics.totalAmountOfContracts,
          totalContractsNA: metrics.totalContractsNA,
          totalContractsWithPTP: metrics.totalContractsWithPTP,
          totalContractsWithPayments: metrics.totalContractsWithPayments,
          totalAmountOfPTP: metrics.totalAmountOfPTP,
          totalPayments: metrics.totalPayments, // Payment count
          totalAmountOfPayments: metrics.totalAmountOfPayments, // Total payment amount
          totalPromises: metrics.totalPromises || 0, // Staff workload
          effectiveness: parseFloat(monthlyEffectiveness.toFixed(1)),
          totalClosedContracts: metrics.totalClosedContracts,
          amountOfClosedContracts: metrics.amountOfClosedContracts,
        };
      });

      // Sort by date descending
      monthlyData.sort(
        (a, b) =>
          new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime(),
      );

      console.log(
        `[Financial Summary] Monthly data calculated: ${monthlyData.length} records`,
      );
      if (monthlyData.length > 0) {
        console.log(
          `[Financial Summary] First record:`,
          JSON.stringify(monthlyData[0], null, 2),
        );
      }

      // Always ensure we return data if we have accounts
      // If monthlyData is empty but we processed accounts, use fallback
      // Also check if monthlyData exists but has zero values (which shouldn't happen, but just in case)
      if (
        (monthlyData.length === 0 ||
          (monthlyData.length > 0 && monthlyData[0].totalContracts === 0)) &&
        accountsToProcess.length > 0
      ) {
        console.log(
          `[Financial Summary] No monthly data but ${accountsToProcess.length} accounts to process - using fallback`,
        );
        // Calculate metrics from accountsToProcess (which should be allAccounts for current period)
        const totalContracts = accountsToProcess.length;
        const totalAmountOfContracts = accountsToProcess.reduce(
          (sum, a) => sum + parseFloat(String(a.totalAmount || 0)),
          0,
        );

        // Count accounts with PTP from loaded relationships
        const accountsWithPTPCount = accountsToProcess.filter(
          (a) => a.promises && a.promises.length > 0,
        ).length;

        // Count accounts with completed payments from loaded relationships
        const accountsWithPaymentsCount = accountsToProcess.filter((a) => {
          const accountPayments =
            a.payments?.filter((p) => p.status === 'completed') || [];
          return accountPayments.length > 0;
        }).length;

        // Calculate total PTP amount from loaded relationships
        const totalPTPAmountFromAccounts = accountsToProcess.reduce(
          (sum, a) => {
            if (a.promises && a.promises.length > 0) {
              return (
                sum +
                a.promises.reduce(
                  (ptpSum, p) => ptpSum + parseFloat(String(p.amount || 0)),
                  0,
                )
              );
            }
            return sum;
          },
          0,
        );

        // Calculate total promises count from loaded relationships
        const totalPromisesCount = accountsToProcess.reduce((sum, a) => {
          return sum + (a.promises ? a.promises.length : 0);
        }, 0);

        // Calculate total payments count and amount from loaded relationships
        let totalPaymentsCount = 0;
        let totalPaymentsAmountFromAccounts = 0;
        accountsToProcess.forEach((a) => {
          const accountPayments =
            a.payments?.filter((p) => p.status === 'completed') || [];
          totalPaymentsCount += accountPayments.length;
          totalPaymentsAmountFromAccounts += accountPayments.reduce(
            (sum, p) => sum + parseFloat(String(p.amount || 0)),
            0,
          );
        });

        // Recalculate accountsNA from accountsToProcess
        const accountsNAFromProcess = accountsToProcess.filter((account) => {
          const accountCompletedPayments =
            account.payments?.filter((p) => p.status === 'completed') || [];
          const hasPayments = accountCompletedPayments.length > 0;
          const hasPTP = account.promises && account.promises.length > 0;
          const isClosed =
            !account.totalDebt || parseFloat(String(account.totalDebt)) < 0.01;
          return !hasPayments && !hasPTP && !isClosed;
        });

        // Recalculate closed accounts from accountsToProcess
        const closedAccountsFromProcess = accountsToProcess.filter((a) => {
          return !a.totalDebt || parseFloat(String(a.totalDebt)) < 0.01;
        });
        const closedAmountFromProcess = closedAccountsFromProcess.reduce(
          (sum, a) => sum + parseFloat(String(a.totalAmount || 0)),
          0,
        );

        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const result = {
          uploadDate: `${currentMonthKey}-01`,
          totalContracts: totalContracts,
          totalAmountOfContracts: totalAmountOfContracts,
          totalContractsNA: accountsNAFromProcess.length,
          totalContractsWithPTP: accountsWithPTPCount,
          totalContractsWithPayments: accountsWithPaymentsCount,
          totalAmountOfPTP: totalPTPAmountFromAccounts,
          totalPayments: totalPaymentsCount,
          totalAmountOfPayments: totalPaymentsAmountFromAccounts,
          totalPromises: totalPromisesCount,
          effectiveness: parseFloat(effectiveness.toFixed(1)),
          totalClosedContracts: closedAccountsFromProcess.length,
          amountOfClosedContracts: closedAmountFromProcess,
        };
        console.log(
          `[Financial Summary] Returning fallback data:`,
          JSON.stringify(result, null, 2),
        );
        return [result];
      }

      console.log(
        `[Financial Summary] Returning ${monthlyData.length} monthly records`,
      );

      // Final safety check: if we have accounts but no data, return at least the count
      if (monthlyData.length === 0 && allAccounts.length > 0) {
        console.log(
          `[Financial Summary] WARNING: No monthly data but ${allAccounts.length} accounts exist - returning minimal data`,
        );
        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        return [
          {
            uploadDate: `${currentMonthKey}-01`,
            totalContracts: allAccounts.length,
            totalAmountOfContracts: allAccounts.reduce(
              (sum, a) => sum + parseFloat(String(a.totalAmount || 0)),
              0,
            ),
            totalContractsNA: 0,
            totalContractsWithPTP: 0,
            totalContractsWithPayments: 0,
            totalAmountOfPTP: 0,
            totalPayments: 0,
            totalAmountOfPayments: 0,
            totalPromises: 0,
            effectiveness: 0,
            totalClosedContracts: 0,
            amountOfClosedContracts: 0,
          },
        ];
      }

      return monthlyData;
    } catch (error) {
      console.error('Error fetching financial summary:', error);
      throw error;
    }
  }

  // Get KPI Data (Collection Rate, Contact Rate, Promise Rate, Resolution Rate)
  // Get KPI Data (Collection Rate, Contact Rate, Promise Rate, Resolution Rate)
  async getKPIData(clientIds?: number[]) {
    try {
      // Total accounts
      let totalAccountsQuery = this.accountRepo.createQueryBuilder('account');
      if (clientIds && clientIds.length > 0) {
        totalAccountsQuery = totalAccountsQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      const totalAccounts = await totalAccountsQuery.getCount();

      // Accounts with payments (collected)
      let accountsWithPaymentsQuery = this.accountRepo
        .createQueryBuilder('account')
        .innerJoin('account.payments', 'payment');
      if (clientIds && clientIds.length > 0) {
        accountsWithPaymentsQuery = accountsWithPaymentsQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      const accountsWithPayments = await accountsWithPaymentsQuery.getCount();

      // Build payment query
      let paymentsQuery = this.paymentRepo
        .createQueryBuilder('payment')
        .innerJoin('payment.account', 'account');

      if (clientIds && clientIds.length > 0) {
        paymentsQuery = paymentsQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      const payments = await paymentsQuery.getMany();

      // Sum total paid amounts and original debt
      const totalPaid = payments.reduce(
        (sum, p) => sum + Number(p.amount || 0),
        0,
      );
      const totalOriginalDebt = payments.reduce(
        (sum, p) => sum + Number(p.originalDebtAmount || 0),
        0,
      );

      const collectionRate =
        totalOriginalDebt > 0 ? (totalPaid / totalOriginalDebt) * 100 : 0;

      // Collection Rate = (accounts with payments / total accounts) * 100
      // const collectionRate =
      //   totalAccounts > 0 ? (accountsWithPayments / totalAccounts) * 100 : 0;

      // Contact Rate = (accounts with call records / total accounts) * 100

      // Contact Rate
      let callQuery = this.callRecordRepo
        .createQueryBuilder('callRecord')
        .innerJoin('callRecord.account', 'account');

      if (clientIds && clientIds.length > 0) {
        callQuery = callQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      // Total calls in campaigns
      const totalCalls = await callQuery.getCount();

      // Answered calls (status = completed)
      const answeredCalls = await callQuery
        .andWhere('callRecord.status = :status', { status: 'completed' })
        .getCount();

      // Calculate Contact Rate
      const contactRate =
        totalCalls > 0 ? (answeredCalls / totalCalls) * 100 : 0;

      let accountsWithCallsQuery = this.accountRepo
        .createQueryBuilder('account')
        .innerJoin('account.callRecords', 'callRecord');
      if (clientIds && clientIds.length > 0) {
        accountsWithCallsQuery = accountsWithCallsQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      const accountsWithCalls = await accountsWithCallsQuery.getCount();

      // const contactRate =
      //   totalAccounts > 0 ? (accountsWithCalls / totalAccounts) * 100 : 0;

      // Promise Rate = (accounts with PTP / total accounts) * 100
      let accountsWithPTPQuery = this.accountRepo
        .createQueryBuilder('account')
        .innerJoin('account.promises', 'promise');
      if (clientIds && clientIds.length > 0) {
        accountsWithPTPQuery = accountsWithPTPQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }
      const accountsWithPTP = await accountsWithPTPQuery.getCount();

      // const promiseRate =
      //   totalAccounts > 0 ? (accountsWithPTP / totalAccounts) * 100 : 0;

      // 1️⃣ Fetch accounts (filtered by clientIds if any)
      let accountQuery = this.accountRepo.createQueryBuilder('account');

      if (clientIds && clientIds.length > 0) {
        accountQuery = accountQuery
          .innerJoin('account.client', 'client')
          .where('client.id IN (:...clientIds)', { clientIds });
      }

      const accounts = await accountQuery.getMany();

      // 2️⃣ Fetch payments for these accounts
      const accountIds = accounts.map((acc) => acc.id);

      // 1️⃣ Fetch all payments for these accounts
      const paymentsForResolution = await this.paymentRepo
        .createQueryBuilder('payment')
        .innerJoinAndSelect('payment.account', 'account')
        .getMany();

      // 2️⃣ Filter only payments for the accounts in accountIds
      const filteredPayments = paymentsForResolution.filter((p) =>
        accountIds.includes(p.account.id),
      );

      // 3️⃣ Group payments by accountId
      const paymentsByAccount = filteredPayments.reduce(
        (acc, payment) => {
          if (!acc[payment.account.id]) acc[payment.account.id] = [];
          acc[payment.account.id].push(payment);
          return acc;
        },
        {} as Record<number, Payment[]>,
      );

      // 4️⃣ Count accounts where **all payments are completed**
      const resolvedAccounts = accounts.filter((acc) => {
        const accPayments = paymentsByAccount[acc.id] || [];
        if (accPayments.length === 0) return false; // no payments => not resolved
        return accPayments.every((p) => p.status === 'completed');
      }).length;

      // 5️⃣ Calculate resolution rate
      const resolutionRate =
        accounts.length > 0 ? (resolvedAccounts / accounts.length) * 100 : 0;

      // 1️⃣ Fetch all payments for relevant accounts
      const paymentsForPromise = await this.paymentRepo
        .createQueryBuilder('payment')
        .innerJoinAndSelect('payment.account', 'account')
        .getMany();

      // 2️⃣ Filter only for accounts in accountIds
      const filteredPayment = paymentsForPromise.filter((p) =>
        accountIds.includes(p.account.id),
      );

      // 3️⃣ Total PTP amount (sum of remaining debts)
      const totalPTPAmount = filteredPayment.reduce(
        (sum, p) => sum + Number(p.remainingDebtAmount || 0),
        0,
      );

      // 4️⃣ Total completed payments
      const totalCompleted = filteredPayment
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      // 5️⃣ Calculate Promise Rate
      const promiseRate =
        totalPTPAmount > 0 ? (totalCompleted / totalPTPAmount) * 100 : 0;

      // Resolution Rate = (closed accounts / total accounts) * 100
      let closedAccountsQuery = this.accountRepo
        .createQueryBuilder('account')
        .where('account.totalDebt = 0 OR account.totalDebt IS NULL');
      if (clientIds && clientIds.length > 0) {
        closedAccountsQuery = closedAccountsQuery
          .innerJoin('account.client', 'client')
          .andWhere('client.id IN (:...clientIds)', { clientIds });
      }
      const closedAccounts = await closedAccountsQuery.getCount();

      // const resolutionRate =
      //   totalAccounts > 0 ? (closedAccounts / totalAccounts) * 100 : 0;

      return [
        {
          name: 'Collection Rate',
          value: parseFloat(collectionRate.toFixed(0)),
          target: 80,
          color: '#8884d8',
        },
        {
          name: 'Contact Rate',
          value: parseFloat(contactRate.toFixed(0)),
          target: 75,
          color: '#82ca9d',
        },
        {
          name: 'Promise Rate',
          value: parseFloat(promiseRate.toFixed(0)),
          target: 70,
          color: '#ffc658',
        },
        {
          name: 'Resolution Rate',
          value: parseFloat(resolutionRate.toFixed(0)),
          target: 85,
          color: '#ff7300',
        },
      ];
    } catch (error) {
      console.error('Error fetching KPI data:', error);
      throw error;
    }
  }

  async collectorPerformance(filter: {
    dateFrom?: string;
    dateTo?: string;
    collectorId?: string;
    teamId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const query = this.userRepo
      .createQueryBuilder('users')
      .innerJoin('users.accounts', 'accounts')
      .innerJoin('users.role', 'role')
      .leftJoin(
        'accounts.payments',
        'payments',
        'payments.status = "completed"',
      )
      .select([
        'users.name as collectorName',
        'users.id as agentId',
        'SUM(accounts.totalDebt) AS totalDebtSum',
        'COUNT(accounts.id) AS assignedAccounts',
        'SUM(payments.amount) AS recoveredAmount',
        'ROUND(SUM(payments.amount)/SUM(accounts.totalDebt) * 100 ,2) as recoveredPercentage',
      ])
      .where('role.level = 3')
      .groupBy('users.id');
    if (filter.collectorId) {
      query.andWhere(`users.id = ${filter.collectorId}`);
    }
    if (filter.dateFrom && filter.dateTo) {
      query.andWhere(`payments.payment_date >= '${filter.dateFrom}'`);
      query.andWhere(`payments.payment_date <= '${filter.dateTo}'`);
    }
    const collectors = await query.getRawMany();
    const result = await Promise.all(
      collectors.map(async (collector) => {
        const paymentQuery = this.promisePaymentRepo
          .createQueryBuilder('promise')
          .leftJoin(
            'promise.payments',
            'payments',
            // 'payments.status = "completed"',
          )
          .select([
            'SUM(promise.total_amount) as promisePayments',
            'SUM(payments.amount) as payments',
            'ROUND(SUM(payments.amount)/SUM(promise.total_amount) * 100) as ptpSuccessRate',
          ])
          .where(`promise.agent_id = ${collector.agentId}`);
        if (filter.dateFrom && filter.dateTo) {
          query.andWhere(`payments.payment_date >= ${filter.dateFrom}`);
          query.andWhere(`payments.payment_date <= ${filter.dateTo}`);
        }
        const paymentResult = await paymentQuery.getRawOne();
        collector.recoveredAmount = Number(collector.recoveredAmount);
        collector.assignedAccounts = Number(collector.assignedAccounts);
        collector.recoveredPercentage = Number(collector.recoveredPercentage);
        collector.totalRecovered = collector.recoveredAmount;
        collector.payment = Number(paymentResult.payments) || 0;
        collector.promisePayments = Number(paymentResult.promisePayments) || 0;
        collector.ptpSuccessRate =
          (Number(paymentResult.ptpSuccessRate) || 0) + '%';
        collector.followUps = 0;
        collector.avgDaysToCollect = 0;
        collector.fieldVisitOutcomes = 'Success: ..., Failed: ...';
        collector.callsMade = 0;
        collector.successfulCalls = 0;
        return collector;
      }),
    );
    return result;
  }

  async dailyActivity(filter: { date?: string; collectorId?: string }) {
    const query = this.userRepo
      .createQueryBuilder('users')
      .select(['users.name AS collectorName', 'users.id AS agentId']);
    // Filters
    if (filter.collectorId && filter.collectorId !== 'all') {
      query.andWhere('users.id = :collectorId', {
        collectorId: filter.collectorId,
      });
    }
    const selectedDate = filter.date
      ? filter.date
      : new Date().toISOString().split('T')[0];

    const startOfDay = new Date(selectedDate + 'T00:00:00');
    const endOfDay = new Date(selectedDate + 'T23:59:59');

    const collectors = await query.getRawMany();

    // Add PTP counts
    const result = await Promise.all(
      collectors.map(async (collector) => {
        const [, ptpCount] = await this.promisePaymentRepo.findAndCount({
          where: {
            agentId: collector.agentId,
            promiseDate: Between(startOfDay, endOfDay),
          },
        });
        const [, callCount] = await this.callRecordRepo.findAndCount({
          where: {
            agentId: collector.agentId,
            startTime: Between(startOfDay, endOfDay),
          },
        });
        const [, notesAdded] = await this.noteRepo.findAndCount({
          where: {
            createdBy: collector.agentId,
            createdAt: Between(startOfDay, endOfDay),
          },
        });
        const [, fieldVisits] = await this.fieldVisitLogRepo.findAndCount({
          where: {
            agentId: collector.agentId,
            visitDate: Between(startOfDay, endOfDay),
          },
        });
        const [, smsSent] = await this.smsLogRepo.findAndCount({
          where: {
            userId: collector.agentId,
            createdAt: Between(startOfDay, endOfDay),
          },
        });
        // PTP count + amount
        const ptps = await this.promisePaymentRepo.find({
          where: {
            agentId: collector.agentId,
            promiseDate: Between(startOfDay, endOfDay),
          },
        });

        const ptpAmount = ptps.reduce(
          (sum, p) => sum + Number(p.amount || 0),
          0,
        );

        // Answered calls
        const answeredCalls = await this.callRecordRepo.count({
          where: {
            agentId: collector.agentId,
            status: CallStatus.COMPLETED,
            startTime: Between(startOfDay, endOfDay),
          },
        });

        // Ringing No Answer
        const ringingNoAnswer = Math.max(callCount - answeredCalls, 0);

        return {
          date: filter.date,
          collectorName: collector.collectorName,
          callsMade: callCount,
          notesAdded: notesAdded,
          fieldVisits: fieldVisits,
          newPTPs: ptpCount,
          answeredCalls,
          ringingNoAnswer,
          ptpAmount,
          smsSent: smsSent,
        };
      }),
    );
    return result;
  }

  // Get Recovery Summary Data
  async getRecoverySummary(
    period: string = 'last30days',
    clientIds?: number[],
  ) {
    try {
      const now = new Date();
      let startDate: Date;
      const endDate: Date = new Date();

      // Calculate date range based on period
      switch (period) {
        case 'last7days':
          startDate = new Date(now);
          startDate.setDate(now.getDate() - 7);
          break;
        case 'last90days':
          startDate = new Date(now);
          startDate.setDate(now.getDate() - 90);
          break;
        case 'last12months':
          startDate = new Date(now);
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        case 'ytd':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        case 'last30days':
        default:
          startDate = new Date(now);
          startDate.setDate(now.getDate() - 30);
          break;
      }

      // Build base queries with client filter
      const buildClientFilter = (query: any) => {
        if (clientIds && clientIds.length > 0) {
          return query
            .innerJoin('account.client', 'client')
            .where('client.id IN (:...clientIds)', { clientIds });
        }
        return query;
      };

      // Get all accounts with payments
      let accountsQuery = this.accountRepo
        .createQueryBuilder('account')
        .leftJoinAndSelect('account.payments', 'payments')
        .leftJoinAndSelect('account.client', 'client');

      if (clientIds && clientIds.length > 0) {
        accountsQuery = accountsQuery.where('client.id IN (:...clientIds)', {
          clientIds,
        });
      }

      const allAccounts = await accountsQuery.getMany();

      // Get completed payments within period
      let paymentsQuery = this.paymentRepo
        .createQueryBuilder('payment')
        .leftJoinAndSelect('payment.account', 'account')
        .where('payment.status = :status', { status: 'completed' })
        .andWhere('DATE(payment.payment_date) >= DATE(:startDate)', {
          startDate,
        })
        .andWhere('DATE(payment.payment_date) <= DATE(:endDate)', { endDate });

      if (clientIds && clientIds.length > 0) {
        paymentsQuery = paymentsQuery
          .innerJoin('account.client', 'client')
          .andWhere('client.id IN (:...clientIds)', { clientIds });
      }

      const completedPayments = await paymentsQuery.getMany();

      // Calculate metrics
      const totalRecovered = completedPayments.reduce(
        (sum, p) => sum + parseFloat(String(p.amount || 0)),
        0,
      );

      const totalAmount = allAccounts.reduce(
        (sum, a) => sum + parseFloat(String(a.totalAmount || 0)),
        0,
      );

      // Group payments by account (period payments only, for period-specific metrics)
      const paymentsByAccount = new Map<number, Payment[]>();
      completedPayments.forEach((p) => {
        const accountId = p.account?.id;
        if (accountId) {
          if (!paymentsByAccount.has(accountId)) {
            paymentsByAccount.set(accountId, []);
          }
          paymentsByAccount.get(accountId)!.push(p);
        }
      });

      // Get ALL completed payments (not filtered by period) for accurate recovery rate calculation
      let allPaymentsQuery = this.paymentRepo
        .createQueryBuilder('payment')
        .leftJoinAndSelect('payment.account', 'account')
        .where('payment.status = :status', { status: 'completed' });

      if (clientIds && clientIds.length > 0) {
        allPaymentsQuery = allPaymentsQuery
          .innerJoin('account.client', 'client')
          .andWhere('client.id IN (:...clientIds)', { clientIds });
      }

      const allCompletedPayments = await allPaymentsQuery.getMany();

      // Group all payments by account for recovery rate calculation
      const allPaymentsByAccount = new Map<number, Payment[]>();
      allCompletedPayments.forEach((p) => {
        const accountId = p.account?.id;
        if (accountId) {
          if (!allPaymentsByAccount.has(accountId)) {
            allPaymentsByAccount.set(accountId, []);
          }
          allPaymentsByAccount.get(accountId)!.push(p);
        }
      });

      // Calculate completed accounts using ALL payments (not just period payments)
      // This gives accurate recovery rate regardless of selected period
      let completedAccounts = 0;
      let totalRecoveredAmount = 0;
      let totalOriginalDebt = 0;

      allAccounts.forEach((account) => {
        const accountPayments = allPaymentsByAccount.get(account.id) || [];
        const recoveredAmount = accountPayments.reduce(
          (sum, p) => sum + parseFloat(String(p.amount || 0)),
          0,
        );
        const originalDebt = parseFloat(String(account.totalDebt || 0));

        // Track totals for amount-based recovery rate
        totalRecoveredAmount += recoveredAmount;
        totalOriginalDebt += originalDebt;

        // Count completed accounts
        if (recoveredAmount >= originalDebt && originalDebt > 0) {
          completedAccounts++;
        }
      });

      const totalAccounts = allAccounts.length;

      // Calculate recovery rate: use amount-based calculation for accuracy
      // Recovery rate = (Total Recovered Amount / Total Original Debt) * 100
      const recoveryRate =
        totalOriginalDebt > 0
          ? (totalRecoveredAmount / totalOriginalDebt) * 100
          : totalAccounts > 0
            ? (completedAccounts / totalAccounts) * 100
            : 0;
      const activeAccounts = totalAccounts - completedAccounts;

      // Calculate average recovery time (days from account creation to first payment)
      let totalRecoveryDays = 0;
      let recoveryCount = 0;
      allAccounts.forEach((account) => {
        const accountPayments = paymentsByAccount.get(account.id) || [];
        if (accountPayments.length > 0 && account.createdAt) {
          const firstPayment = accountPayments.sort(
            (a, b) =>
              new Date(a.paymentDate || a.createdAt).getTime() -
              new Date(b.paymentDate || b.createdAt).getTime(),
          )[0];
          const days = Math.floor(
            (new Date(
              firstPayment.paymentDate || firstPayment.createdAt,
            ).getTime() -
              new Date(account.createdAt).getTime()) /
              (1000 * 60 * 60 * 24),
          );
          if (days > 0) {
            totalRecoveryDays += days;
            recoveryCount++;
          }
        }
      });
      const averageRecoveryTime =
        recoveryCount > 0 ? Math.round(totalRecoveryDays / recoveryCount) : 0;

      // Calculate monthly recovery data (last 12 months)
      // Note: allCompletedPayments and allPaymentsByAccount are already fetched above for recovery rate calculation

      const monthlyData: any[] = [];
      const monthNames = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ];

      for (let i = 11; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStart = new Date(
          monthDate.getFullYear(),
          monthDate.getMonth(),
          1,
        );
        const monthEnd = new Date(
          monthDate.getFullYear(),
          monthDate.getMonth() + 1,
          0,
          23,
          59,
          59,
        );

        const monthPayments = allCompletedPayments.filter((p) => {
          const paymentDate = new Date(p.paymentDate || p.createdAt);
          return paymentDate >= monthStart && paymentDate <= monthEnd;
        });

        const recovered = monthPayments.reduce(
          (sum, p) => sum + parseFloat(String(p.amount || 0)),
          0,
        );

        const monthAccounts = allAccounts.filter((a) => {
          const accountPayments = allPaymentsByAccount.get(a.id) || [];
          return accountPayments.some((p) => {
            const paymentDate = new Date(p.paymentDate || p.createdAt);
            return paymentDate >= monthStart && paymentDate <= monthEnd;
          });
        });

        monthlyData.push({
          month: monthNames[monthDate.getMonth()],
          recovered: Math.round(recovered),
          target: Math.round(recovered * 1.1), // 10% above recovered as target
          accounts: monthAccounts.length,
          rate:
            monthAccounts.length > 0
              ? Math.round((monthAccounts.length / totalAccounts) * 100 * 10) /
                10
              : 0,
        });
      }

      // Calculate recovery status distribution (use all payments, not just period)
      let fullyRecovered = 0;
      let partiallyRecovered = 0;
      let inProgress = 0;
      let failedRecovery = 0;

      allAccounts.forEach((account) => {
        // Use all payments for status calculation, not just period payments
        const accountPayments = allPaymentsByAccount.get(account.id) || [];
        const recoveredAmount = accountPayments.reduce(
          (sum, p) => sum + parseFloat(String(p.amount || 0)),
          0,
        );
        const originalDebt = parseFloat(String(account.totalDebt || 0));

        if (originalDebt === 0 || originalDebt < 0.01) {
          fullyRecovered++;
        } else if (recoveredAmount >= originalDebt) {
          fullyRecovered++;
        } else if (recoveredAmount > 0) {
          partiallyRecovered++;
        } else {
          // Check if account has failed payments
          const failedPayments =
            account.payments?.filter((p) => p.status === 'failed') || [];
          if (failedPayments.length > 0) {
            failedRecovery++;
          } else {
            inProgress++;
          }
        }
      });

      const totalStatusAccounts =
        fullyRecovered + partiallyRecovered + inProgress + failedRecovery;
      const recoveryByStatus = [
        {
          name: 'Fully Recovered',
          value:
            totalStatusAccounts > 0
              ? Math.round((fullyRecovered / totalStatusAccounts) * 100)
              : 0,
          color: '#22c55e',
        },
        {
          name: 'Partially Recovered',
          value:
            totalStatusAccounts > 0
              ? Math.round((partiallyRecovered / totalStatusAccounts) * 100)
              : 0,
          color: '#f59e0b',
        },
        {
          name: 'In Progress',
          value:
            totalStatusAccounts > 0
              ? Math.round((inProgress / totalStatusAccounts) * 100)
              : 0,
          color: '#3b82f6',
        },
        {
          name: 'Failed Recovery',
          value:
            totalStatusAccounts > 0
              ? Math.round((failedRecovery / totalStatusAccounts) * 100)
              : 0,
          color: '#ef4444',
        },
      ];

      // Get top recovery accounts (sorted by recovered amount)
      // Use all payments for top accounts calculation
      const topAccountsData = allAccounts
        .map((account) => {
          const accountPayments = allPaymentsByAccount.get(account.id) || [];
          const recoveredAmount = accountPayments.reduce(
            (sum, p) => sum + parseFloat(String(p.amount || 0)),
            0,
          );
          const originalDebt = parseFloat(String(account.totalDebt || 0));
          const recoveryRate =
            originalDebt > 0 ? (recoveredAmount / originalDebt) * 100 : 0;

          // Determine status
          let status = 'Pending';
          if (recoveredAmount >= originalDebt && originalDebt > 0) {
            status = 'Recovered';
          } else if (recoveredAmount > 0) {
            status = 'In Progress';
          } else {
            const failedPayments =
              account.payments?.filter((p) => p.status === 'failed') || [];
            if (failedPayments.length > 0) {
              status = 'Failed';
            }
          }

          // Get last payment date
          const lastPayment = accountPayments.sort(
            (a, b) =>
              new Date(b.paymentDate || b.createdAt).getTime() -
              new Date(a.paymentDate || a.createdAt).getTime(),
          )[0];

          // Calculate days to recover
          let daysToRecover = 0;
          if (lastPayment && account.createdAt) {
            daysToRecover = Math.floor(
              (new Date(
                lastPayment.paymentDate || lastPayment.createdAt,
              ).getTime() -
                new Date(account.createdAt).getTime()) /
                (1000 * 60 * 60 * 24),
            );
          }

          return {
            id: account.id.toString(),
            accountNumber: account.contractNumber || `ACC-${account.id}`,
            customerName: account.fullName || 'Unknown',
            originalAmount: Math.round(originalDebt),
            recoveredAmount: Math.round(recoveredAmount),
            recoveryRate: Math.round(recoveryRate * 100) / 100,
            status,
            assignedCollector: account.agentId
              ? `Collector ${account.agentId}`
              : 'Unassigned',
            recoveryDate: lastPayment
              ? lastPayment.paymentDate || lastPayment.createdAt
              : '',
            daysToRecover: daysToRecover > 0 ? daysToRecover : 0,
            paymentMethod: lastPayment?.paymentMethod || 'N/A',
          };
        })
        .filter((acc) => acc.recoveredAmount > 0) // Only accounts with recoveries
        .sort((a, b) => b.recoveredAmount - a.recoveredAmount) // Sort by recovered amount
        .slice(0, 50); // Top 50

      // Calculate monthly growth (compare last month to previous month)
      const lastMonth = monthlyData[monthlyData.length - 1];
      const previousMonth = monthlyData[monthlyData.length - 2];
      const monthlyGrowth =
        previousMonth && previousMonth.recovered > 0
          ? ((lastMonth.recovered - previousMonth.recovered) /
              previousMonth.recovered) *
            100
          : 0;

      // Calculate target achievement (assuming 75% target)
      const targetRecoveryRate = 75;
      const targetAchievement =
        targetRecoveryRate > 0 ? (recoveryRate / targetRecoveryRate) * 100 : 0;

      return {
        metrics: {
          totalRecovered: completedAccounts,
          totalAmount: Math.round(totalRecovered),
          recoveryRate: Math.round(recoveryRate * 100) / 100,
          averageRecoveryTime,
          activeAccounts,
          completedAccounts,
          monthlyGrowth: Math.round(monthlyGrowth * 100) / 100,
          targetAchievement: Math.round(targetAchievement * 100) / 100,
        },
        monthlyData,
        recoveryByStatus,
        topAccounts: topAccountsData,
      };
    } catch (error) {
      console.error('Error fetching recovery summary:', error);
      throw error;
    }
  }

  // Get Credit Analytics Data
  async getCreditAnalytics(clientIds?: number[]) {
    try {
      // Build base query for accounts
      let accountsQuery = this.accountRepo
        .createQueryBuilder('account')
        .leftJoinAndSelect('account.client', 'client');

      if (clientIds && clientIds.length > 0) {
        accountsQuery = accountsQuery.where('client.id IN (:...clientIds)', {
          clientIds,
        });
      }

      const accounts = await accountsQuery.getMany();

      if (!accounts || accounts.length === 0) {
        // Return empty data structure
        return {
          creditTrendData: [],
          yoyComparisonData: [],
          ageGroupDistribution: [],
          creditPurposeData: [],
          genderDistribution: [],
          bankDistributionData: [],
          regionData: [],
          keyMetrics: {
            totalCreditVolume: 0,
            activeBorrowers: 0,
            avgLoanSize: 0,
            growthRate: 0,
          },
        };
      }

      // Helper function to parse and validate dates
      const parseDate = (dateValue: any): Date | null => {
        if (!dateValue) return null;
        try {
          // Handle string dates from database
          let date: Date;
          if (typeof dateValue === 'string') {
            // Try parsing as ISO string or datetime
            date = new Date(dateValue);
          } else if (dateValue instanceof Date) {
            date = dateValue;
          } else {
            date = new Date(dateValue);
          }

          if (isNaN(date.getTime())) {
            console.warn('Invalid date value:', dateValue);
            return null;
          }
          return date;
        } catch (error) {
          console.warn('Date parsing error:', dateValue, error);
          return null;
        }
      };

      // Calculate credit trend data (quarterly from contract dates) - support up to 2025
      const creditTrendMap = new Map<string, number>();
      accounts.forEach((account) => {
        if (account.contractDate && account.totalAmount) {
          const contractDate = parseDate(account.contractDate);
          if (contractDate) {
            const year = contractDate.getFullYear();
            // Support years up to 2025
            if (year >= 2017 && year <= 2025) {
              const quarter = Math.floor(contractDate.getMonth() / 3) + 1;
              const key = `${year} Q${quarter}`;
              const amount = parseFloat(String(account.totalAmount || 0));
              if (!isNaN(amount) && amount > 0) {
                creditTrendMap.set(
                  key,
                  (creditTrendMap.get(key) || 0) + amount,
                ); // Use raw amount
              }
            }
          }
        }
      });

      const creditTrendData = Array.from(creditTrendMap.entries())
        .map(([year, amount]) => ({
          year,
          amount: parseFloat(amount.toFixed(1)),
        }))
        .sort((a, b) => a.year.localeCompare(b.year));

      // Year-over-year comparison - support up to 2025
      const yoyMap = new Map<string, { historical: number; current: number }>();

      accounts.forEach((account) => {
        if (account.contractDate && account.totalAmount) {
          const contractDate = parseDate(account.contractDate);
          if (contractDate) {
            const year = contractDate.getFullYear();
            if (year >= 2017 && year <= 2025) {
              const amount = parseFloat(String(account.totalAmount || 0));
              if (!isNaN(amount) && amount > 0) {
                if (!yoyMap.has(year.toString())) {
                  yoyMap.set(year.toString(), { historical: 0, current: 0 });
                }
                const yearData = yoyMap.get(year.toString())!;

                // For years 2017-2020, use historical bucket
                if (year >= 2017 && year <= 2020) {
                  yearData.historical += amount; // Use raw amount
                }
                // For 2021 onwards, use current bucket
                else if (year >= 2021 && year <= 2025) {
                  yearData.current += amount; // Use raw amount
                }
              }
            }
          }
        }
      });

      const yoyComparisonData = Array.from(yoyMap.entries())
        .filter(([year]) => {
          const yearNum = parseInt(year);
          return yearNum >= 2017 && yearNum <= 2025;
        })
        .map(([year, data]) => ({
          year,
          value2017_2020: parseFloat(data.historical.toFixed(1)),
          value2021: parseFloat(data.current.toFixed(1)),
        }))
        .sort((a, b) => parseInt(a.year) - parseInt(b.year));

      // Age group distribution
      const ageGroups = {
        '18-30': { count: 0, totalAmount: 0 },
        '31-50': { count: 0, totalAmount: 0 },
        '50+': { count: 0, totalAmount: 0 },
      };

      accounts.forEach((account) => {
        const age = account.age;
        if (age && !isNaN(age)) {
          const amount = parseFloat(String(account.totalAmount || 0));
          if (!isNaN(amount) && amount > 0) {
            if (age >= 18 && age <= 30) {
              ageGroups['18-30'].count++;
              ageGroups['18-30'].totalAmount += amount;
            } else if (age >= 31 && age <= 50) {
              ageGroups['31-50'].count++;
              ageGroups['31-50'].totalAmount += amount;
            } else if (age > 50) {
              ageGroups['50+'].count++;
              ageGroups['50+'].totalAmount += amount;
            }
          }
        }
      });

      const totalAgeCount =
        ageGroups['18-30'].count +
        ageGroups['31-50'].count +
        ageGroups['50+'].count;
      const ageGroupDistribution = [
        {
          range: '18-30 years',
          count: ageGroups['18-30'].count,
          percentage:
            totalAgeCount > 0
              ? Math.round((ageGroups['18-30'].count / totalAgeCount) * 100)
              : 0,
        },
        {
          range: '31-50 years',
          count: ageGroups['31-50'].count,
          percentage:
            totalAgeCount > 0
              ? Math.round((ageGroups['31-50'].count / totalAgeCount) * 100)
              : 0,
        },
        {
          range: '50+ years',
          count: ageGroups['50+'].count,
          percentage:
            totalAgeCount > 0
              ? Math.round((ageGroups['50+'].count / totalAgeCount) * 100)
              : 0,
        },
      ];

      // Credit purpose distribution (default to Home Loans and Personal Usage)
      // Since we don't have a purpose field, we'll use a default distribution based on account count
      const totalAccounts = accounts.length;
      const homeLoansCount = Math.round(totalAccounts * 0.86);
      const personalUsageCount = totalAccounts - homeLoansCount;
      const creditPurposeData = [
        {
          name: 'Home Loans',
          value:
            totalAccounts > 0
              ? Math.round((homeLoansCount / totalAccounts) * 100)
              : 86,
        },
        {
          name: 'Personal Usage',
          value:
            totalAccounts > 0
              ? Math.round((personalUsageCount / totalAccounts) * 100)
              : 14,
        },
      ];

      // Gender distribution (default distribution since we don't have gender field)
      const genderDistribution = [
        { name: 'Female', value: 39.7 },
        { name: 'Male', value: 60.3 },
      ];

      // Bank/Institution distribution from clients
      const bankMap = new Map<string, number>();
      accounts.forEach((account) => {
        const amount = parseFloat(String(account.totalAmount || 0));
        if (!isNaN(amount) && amount > 0) {
          const clientName = account.client?.name || 'Unknown Bank';
          bankMap.set(clientName, (bankMap.get(clientName) || 0) + amount); // Use raw amount
        }
      });

      const bankDistributionData = Array.from(bankMap.entries())
        .map(([name, amount]) => ({ name, amount: Math.round(amount) }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 10); // Top 10 banks

      // Regional distribution
      const regionMap = new Map<
        string,
        { value: number; totalAmount: number }
      >();
      accounts.forEach((account) => {
        const amount = parseFloat(String(account.totalAmount || 0));
        if (!isNaN(amount) && amount > 0) {
          const region = account.region || 'Unknown';
          if (!regionMap.has(region)) {
            regionMap.set(region, { value: 0, totalAmount: 0 });
          }
          const regionData = regionMap.get(region)!;
          regionData.value++;
          regionData.totalAmount += amount;
        }
      });

      const totalAmount = accounts.reduce((sum, acc) => {
        const amount = parseFloat(String(acc.totalAmount || 0));
        return sum + (!isNaN(amount) ? amount : 0);
      }, 0);
      const regionData = Array.from(regionMap.entries())
        .map(([name, data]) => ({
          name,
          value: parseFloat(data.totalAmount.toFixed(1)), // Use raw amount
          percentage:
            totalAmount > 0
              ? ((data.totalAmount / totalAmount) * 100).toFixed(1)
              : '0.0',
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8); // Top 8 regions

      // Calculate key metrics
      const totalCreditVolume =
        totalAmount > 0 ? parseFloat(totalAmount.toFixed(1)) : 0; // Use raw amount
      const activeBorrowers = accounts.filter((acc) => {
        const debt = parseFloat(String(acc.totalDebt || 0));
        return !isNaN(debt) && debt > 0;
      }).length;

      const avgLoanSize =
        accounts.length > 0 && totalAmount > 0
          ? parseFloat((totalAmount / accounts.length).toFixed(1))
          : 0; // Use raw amount

      // Calculate growth rate (compare current year to previous year)
      const currentYear = new Date().getFullYear();
      const currentYearAccounts = accounts.filter((acc) => {
        if (!acc.contractDate) return false;
        const date = parseDate(acc.contractDate);
        return date ? date.getFullYear() === currentYear : false;
      });
      const previousYearAccounts = accounts.filter((acc) => {
        if (!acc.contractDate) return false;
        const date = parseDate(acc.contractDate);
        return date ? date.getFullYear() === currentYear - 1 : false;
      });

      const currentYearAmount = currentYearAccounts.reduce((sum, acc) => {
        const amount = parseFloat(String(acc.totalAmount || 0));
        return sum + (!isNaN(amount) ? amount : 0);
      }, 0);

      const previousYearAmount = previousYearAccounts.reduce((sum, acc) => {
        const amount = parseFloat(String(acc.totalAmount || 0));
        return sum + (!isNaN(amount) ? amount : 0);
      }, 0);

      const growthRate =
        previousYearAmount > 0
          ? ((currentYearAmount - previousYearAmount) / previousYearAmount) *
            100
          : 0;

      // Debug logging before returning
      console.log('[Credit Analytics] Returning data:', {
        creditTrendDataCount: creditTrendData.length,
        yoyComparisonDataCount: yoyComparisonData.length,
        ageGroupDistributionCount: ageGroupDistribution.length,
        bankDistributionDataCount: bankDistributionData.length,
        regionDataCount: regionData.length,
        keyMetrics: {
          totalCreditVolume,
          activeBorrowers,
          avgLoanSize,
          growthRate: parseFloat(growthRate.toFixed(0)),
        },
      });

      return {
        creditTrendData,
        yoyComparisonData,
        ageGroupDistribution,
        creditPurposeData,
        genderDistribution,
        bankDistributionData,
        regionData,
        keyMetrics: {
          totalCreditVolume,
          activeBorrowers,
          avgLoanSize,
          growthRate: parseFloat(growthRate.toFixed(0)),
        },
      };
    } catch (error) {
      console.error('Error fetching credit analytics:', error);
      throw error;
    }
  }

  async getAttendance(query: {
    startDate?: string;
    endDate?: string;
    userId?: string;
  }) {
    const startDate = query?.startDate ? new Date(query.startDate) : new Date();

    const endDate = query?.endDate ? new Date(query.endDate) : new Date();

    const userId = query?.userId ? Number(query?.userId) : null;

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const users = await this.userRepo.find({
      where: userId ? { id: userId } : {},
    });

    if (!users.length) {
      return [];
    }

    const userLogsQuery = this.userLogRepo
      .createQueryBuilder('ul')
      .where('ul.created_at BETWEEN :start AND :end', { start, end });

    if (userId) {
      userLogsQuery.andWhere('ul.user_id = :userId', { userId });
    }

    const userLogs = await userLogsQuery
      .orderBy('ul.user_id', 'ASC')
      .addOrderBy('ul.created_at', 'ASC')
      .getMany();

    const data: any = [];
    // Preprocess logs
    const logsMap = new Map<string, any[]>();
    userLogs.forEach((log) => {
      const key = `${log.userId}-${log.createdAt.toISOString().split('T')[0]}`;
      if (!logsMap.has(key)) logsMap.set(key, []);
      // @ts-ignore
      logsMap.get(key).push(log);
    });

    for (const user of users) {
      for (
        let d = new Date(startDate);
        d <= endDate;
        d.setDate(d.getDate() + 1)
      ) {
        const currentDate = new Date(d);
        const currentDateStr = currentDate.toISOString().split('T')[0];
        const logs = logsMap.get(`${user.id}-${currentDateStr}`) || [];

        data.push(await this.generateDailyReport(currentDateStr, logs, user));
      }
    }

    return data;
  }
  async generateDailyReport(date: string, logs: UserLog[], user: User) {
    const shift: Schedule | null = await this.shiftRepo.findOne({
      where: { date: LessThanOrEqual(date), userId: user.id },
      order: { date: 'DESC' },
    });

    let totalWork = 0;
    let totalBreak = 0;
    let lastLogin: Date | null = null;
    let loginTime: Date | null = null;
    let logoutTime: Date | null = null;
    let breakStartTime: Date | null = null;
    let breakEndTime: Date | null = null;
    let status = 'Present';

    if (logs.length === 0) {
      status = 'Absent';
    } else {
      const loginLogs: UserLog[] = logs
        .filter((log: UserLog) => log.type === 'login')
        .sort(
          (a: UserLog, b: UserLog) =>
            a.createdAt.getTime() - b.createdAt.getTime(),
        );

      if (loginLogs.length > 0) loginTime = loginLogs[0].createdAt;
      if (logs[logs.length - 1].type === 'logout')
        logoutTime = logs[logs.length - 1].createdAt;
      else if (loginTime) status = 'No Logout';
    }

    // Work time and break time calculation
    logs.forEach((log) => {
      if (log.type === 'login') lastLogin = log.createdAt;

      // Break start / end
      if (
        log.type === 'logout' &&
        log.logoutReason === 'Break' &&
        !breakStartTime
      ) {
        breakStartTime = log.createdAt;
      }
      if (log.type === 'login' && breakStartTime && !breakEndTime) {
        breakEndTime = log.createdAt;
      }

      // Work calculation
      if (log.type === 'logout' && lastLogin) {
        totalWork += log.createdAt.getTime() - lastLogin.getTime();
        lastLogin = null;
      }
    });

    // Total break time
    for (let i = 0; i < logs.length - 1; i++) {
      if (logs[i].type === 'logout' && logs[i + 1].type === 'login') {
        totalBreak +=
          logs[i + 1].createdAt.getTime() - logs[i].createdAt.getTime();
      }
    }

    // Time conversion helpers
    const scheduledStartMinutes = shift?.startTime
      ? this.timeToMinutes(shift.startTime)
      : 0;
    const scheduledEndMinutes = shift?.endTime
      ? this.timeToMinutes(shift.endTime)
      : 0;

    const loginMinutes = loginTime
      ? loginTime.getHours() * 60 + loginTime.getMinutes()
      : 0;
    const logoutMinutes = logoutTime
      ? logoutTime.getHours() * 60 + logoutTime.getMinutes()
      : 0;

    const lateness = Math.max(0, loginMinutes - scheduledStartMinutes);
    const earlyLeave = Math.max(0, scheduledEndMinutes - logoutMinutes);
    if (lateness > 0) {
      status = 'Late';
    }
    return {
      id: Math.random().toString(36).substr(2, 9),
      memberId: user.id,
      memberName: user.name,
      date,
      scheduledStartTime: shift?.startTime || 'N/A',
      scheduledEndTime: shift?.endTime || 'N/A',
      loginTime: loginTime
        ? loginTime.toLocaleTimeString('en-GB', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
          })
        : null,
      logoutTime: logoutTime
        ? logoutTime.toLocaleTimeString('en-GB', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
          })
        : null,
      breakStartTime: breakStartTime
        ? new Date(breakStartTime).toLocaleTimeString('en-GB', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
          })
        : null,
      breakEndTime: breakEndTime
        ? new Date(breakEndTime).toLocaleTimeString('en-GB', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
          })
        : null,
      totalBreakMinutes: (totalBreak / 60000).toFixed(0),
      totalWorkMinutes: (totalWork / 60000).toFixed(0),
      latenessMinutes: lateness,
      earlyLeaveMinutes: earlyLeave,
      workTime: this.formatMinutes(totalWork / 60000),
      breakTime: this.formatMinutes(totalBreak / 60000),
      status,
      isBlocked: user.status === 'active',
      blockReason: '',
      notes: '',
    };
  }

  async getCustomerRecords(filters: Record<string, unknown>) {
    try {
      let query = this.accountRepo
        .createQueryBuilder('account')
        .leftJoinAndSelect('account.client', 'client')
        .leftJoinAndSelect('account.agent', 'agent')

        .leftJoin('account.callRecords', 'callRecords')
        .addSelect('COALESCE(SUM(callRecords.duration), 0)', 'callDuration')
        .where('account.module_id IS NULL')

        .groupBy('account.id')
        .addGroupBy('client.id')
        .addGroupBy('agent.id')

        // order by last contact
        .orderBy('account.lastContactDate', 'DESC');

      query = this.customerRecordFilter(query, filters);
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
      query.skip(offset).take(limit);

      const { entities, raw } = await query.getRawAndEntities();

      let totalCount = this.accountRepo
        .createQueryBuilder('account')
        .leftJoin('account.client', 'client')
        .leftJoin('account.agent', 'agent')
        .where('account.module_id IS NULL');
      totalCount = this.customerRecordFilter(totalCount, filters);
      const total = await totalCount.getCount();
      return {
        data: AccountResource.toCollection(entities, raw),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (e) {
      console.log('eerrr', e);
      return {
        data: [],
        total: 0,
        page: 1,
        limit: 1000,
      };
    }
  }

  private customerRecordFilter(query, filters) {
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
            .orWhere('account.pinfl = :pinfl', {
              pinfl: searchStr,
            });
        }),
      );
    }
    // if (
    //   typeof filters?.campaign === 'string' &&
    //   filters.campaign !== '' &&
    //   filters.campaign !== 'all'
    // ) {
    //   console.log('isCampaign filter applied:', filters.campaign);
    //   query.andWhere('account.isCampaign = :isCampaign', {
    //     isCampaign: 0,
    //   });
    // }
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
    const allowedDateFields = new Set([
      'contractDate',
      'nextPaymentDate',
      'lastPaymentDate',
    ]);
    if (
      typeof filters?.dateFilterType === 'string' &&
      allowedDateFields.has(filters.dateFilterType) &&
      typeof filters?.from === 'string' &&
      filters.from !== '' &&
      typeof filters?.to === 'string' &&
      filters.to !== ''
    ) {
      query.andWhere(
        `DATE(account.${filters.dateFilterType}) BETWEEN :from AND :to`,
        { from: filters.from, to: filters.to },
      );
    }
    const allowedBulkFields = new Set([
      'contractNumber',
      'clientId',
      'passportInfo',
    ]); // example
    if (
      typeof filters?.bulkSearchType === 'string' &&
      allowedBulkFields.has(filters.bulkSearchType) &&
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
    return query;
  }

  // Converts "HH:MM" string to minutes
  timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  // Converts total minutes to "Xh Ym" format
  formatMinutes(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
    return `${hours}h ${minutes}m`;
  }
}

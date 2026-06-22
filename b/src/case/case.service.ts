import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from '../account/entities/account.entity';
import { Status } from '../status/entities/status.entity';
import { BulkCaseFilterDto } from './dto/bulk-case-filter.dto';
import { CaseQueryDto } from './dto/case-query.dto';
import { CaseResponseDto } from './dto/case-response.dto';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateCaseDto } from './dto/update-case.dto';
import { Case } from './entities/case.entity';
import { CasePriority } from './enums/case-priority.enum';
import { CollectionStage } from './enums/collection-stage.enum';
import { EscalatePromiseData } from './interfaces/escalate-promise.interface';

@Injectable()
export class CaseService {
  // in-process lock to prevent overlapping cron executions
  private _isCreatingCases = false;
  private readonly logger = new Logger(CaseService.name);

  constructor(
    @InjectRepository(Case)
    private caseRepository: Repository<Case>,
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
  ) {}

  async create(createCaseDto: CreateCaseDto): Promise<CaseResponseDto> {
    // // Get the account to calculate current balance
    // const account = await this.accountRepository.findOne({
    //   where: { id: createCaseDto.accountId },
    // });

    // if (!account) {
    //   throw new NotFoundException(
    //     `Account with ID ${createCaseDto.accountId} not found`,
    //   );
    // }

    // // Calculate total paid amount from payments (including both completed and unknown status)
    // const [result] = await this.accountRepository.manager.query<
    //   [{ totalPaid: string }]
    // >(
    //   `SELECT COALESCE(SUM(amount), 0) as totalPaid,
    //    FROM payments,
    //    WHERE account_id = ?,
    //    AND status != 'failed'` /* Include both 'completed' and 'unknown' status */,
    //   [createCaseDto.accountId],
    // );

    // const totalPaid = parseFloat(result?.totalPaid ?? '0');
    // const totalDebt = parseFloat(account.totalDebt?.toString() ?? '0');

    // // Direct process.stdout logging to ensure visibility
    // process.stdout.write('\n\n');
    // process.stdout.write(
    //   '=================== CASE BALANCE CALCULATION ===================\n',
    // );
    // process.stdout.write(`Account ID: ${createCaseDto.accountId}\n`);
    // process.stdout.write(`Total Debt: ${totalDebt}\n`);
    // process.stdout.write(`Total Paid: ${totalPaid}\n`);
    // process.stdout.write(`Current Balance: ${totalDebt - totalPaid}\n`);
    // process.stdout.write(
    //   '=============================================================\n',
    // );
    // process.stdout.write('\n\n');

    // // Force synchronous logging
    // process.stdout.write(
    //   `[Case Service] Balance calculation for account ${createCaseDto.accountId}\n`,
    // );

    // // Update createCaseDto with calculated currentBalance
    // createCaseDto.currentBalance = totalDebt - totalPaid;

    const { statusId, ...caseData } = createCaseDto;
    const newCase = this.caseRepository.create(caseData);

    // If statusId is provided, set the status relation
    if (statusId !== undefined) {
      newCase.status = { id: statusId } as Status;
    }

    const savedCase = await this.caseRepository.save(newCase);

    // Soft-remove the account from generic lists by setting its module to Hard Collection (module_id = 2)
    // This ensures frontend lists that exclude non-null module_id won't show it again.
    if (createCaseDto.accountId) {
      try {
        await this.accountRepository.manager.query(
          'UPDATE accounts SET module_id = ? WHERE id = ?',
          [2, createCaseDto.accountId],
        );
      } catch (err) {
        this.logger.warn(
          `Failed to set module_id=2 for account ${createCaseDto.accountId}: ${String(
            (err as Error)?.message || err,
          )}`,
        );
      }
    }

    // Fetch the complete case with relations
    const completeCase = await this.caseRepository.findOne({
      where: { id: savedCase.id },
      relations: ['account', 'agent', 'status'],
    });

    if (!completeCase) {
      throw new NotFoundException(`Case with ID ${savedCase.id} not found`);
    }

    return CaseResponseDto.toResponse(completeCase);
  }

  async findAll(query: CaseQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      statusId,
      priority,
      collectionStage,
      agentId,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const qb = this.caseRepository
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.account', 'account')
      .leftJoinAndSelect('c.agent', 'agent')
      // Eager relations are not auto-loaded in QueryBuilder, join status explicitly
      .leftJoinAndSelect('c.status', 'status');

    // Add filters if provided
    if (statusId) qb.andWhere('c.status_id = :statusId', { statusId });
    if (priority) qb.andWhere('c.priority = :priority', { priority });
    if (collectionStage)
      qb.andWhere('c.collection_stage = :collectionStage', {
        collectionStage,
      });
    if (agentId) qb.andWhere('c.agent_id = :agentId', { agentId });

    // Add search condition - debtor name, account number, phone(s)
    if (search && search.trim()) {
      qb.andWhere(
        `(
          LOWER(account.full_name) LIKE LOWER(:search)
          OR LOWER(account.contract_number) LIKE LOWER(:search)
          OR LOWER(account.phone1) LIKE LOWER(:search)
          OR LOWER(account.phone2) LIKE LOWER(:search)
        )`,
        { search: `%${search.trim()}%` },
      );
    }

    // Apply sorting
    // TypeORM expects property paths (camelCase), not raw DB column names
    const orderColumn = sortBy === 'createdAt' ? 'c.createdAt' : `c.${sortBy}`;
    qb.orderBy(orderColumn, sortOrder);

    // Apply pagination
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items: items.map((item) => CaseResponseDto.toResponse(item)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Return lightweight case data by filter for bulk operations (e.g., campaign fetch)
  async listLightByFilter(dto: BulkCaseFilterDto) {
    const { search, statusId, priority, collectionStage, agentId, excludeIds, limit } =
      dto;

    const qb = this.caseRepository
      .createQueryBuilder('c')
      .leftJoin('c.account', 'a');

    // Filters
    if (statusId) qb.andWhere('c.status_id = :statusId', { statusId });
    if (priority) qb.andWhere('c.priority = :priority', { priority });
    if (collectionStage)
      qb.andWhere('c.collection_stage = :collectionStage', { collectionStage });
    if (agentId) qb.andWhere('c.agent_id = :agentId', { agentId });
    if (search && search.trim())
      qb.andWhere(
        `(
          LOWER(a.full_name) LIKE LOWER(:search)
          OR LOWER(a.contract_number) LIKE LOWER(:search)
          OR LOWER(a.phone1) LIKE LOWER(:search)
          OR LOWER(a.phone2) LIKE LOWER(:search)
        )`,
        { search: `%${search.trim()}%` },
      );
    if (excludeIds && excludeIds.length > 0) {
      qb.andWhere('c.id NOT IN (:...excludeIds)', { excludeIds });
    }

    // Total count before applying limit/selects
    const total = await qb.clone().getCount();

    const max = Math.min(Math.max(1, limit ?? 1000), 50000); // cap to 50k to be safe
    const rows = await qb
      .select([
        'c.id as id',
        'c.priority as priority',
        'c.collection_stage as collectionStage',
        'a.full_name as debtorName',
        'a.contract_number as accountNumber',
        'a.phone1 as debtorPhone',
      ])
      .take(max)
      .getRawMany<{
        id: number;
        priority: string;
        collectionStage: string;
        debtorName: string;
        accountNumber: string;
        debtorPhone: string;
      }>();

    return {
      total,
      items: rows.map((r) => ({
        id: r.id,
        priority: r.priority,
        collectionStage: r.collectionStage,
        debtorName: r.debtorName,
        accountNumber: r.accountNumber,
        debtorPhone: r.debtorPhone,
      })),
    };
  }

  async findOne(id: number): Promise<Case> {
    const foundCase = await this.caseRepository.findOne({
      where: { id },
      relations: ['account', 'agent', 'status'],
    });

    if (!foundCase) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }

    return foundCase;
  }

  async update(
    id: number,
    updateCaseDto: UpdateCaseDto,
  ): Promise<CaseResponseDto> {
    const foundCase = await this.caseRepository.findOne({
      where: { id },
      relations: ['account', 'agent', 'status'],
    });

    if (!foundCase) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }

    // Extract debtor information from updateCaseDto
    const {
      debtorName,
      debtorPhone,
      debtorEmail,
      debtorAddress,
      statusId,
      ...caseData
    } = updateCaseDto;

    // Update case data
    const updatedCase = this.caseRepository.merge(foundCase, caseData);

    // If statusId is provided, set the status relation
    if (statusId !== undefined) {
      updatedCase.status = { id: statusId } as Status;
    }

    const savedCase = await this.caseRepository.save(updatedCase);

    // Update account data if debtor information is provided
    if (
      foundCase.account &&
      (debtorName || debtorPhone || debtorEmail || debtorAddress)
    ) {
      const accountUpdateData: Partial<Account> = {};

      if (debtorName !== undefined) accountUpdateData.fullName = debtorName;
      if (debtorPhone !== undefined) accountUpdateData.phone1 = debtorPhone;
      if (debtorEmail !== undefined) accountUpdateData.email = debtorEmail;
      if (debtorAddress !== undefined)
        accountUpdateData.address = debtorAddress;

      await this.accountRepository.update(
        foundCase.account.id,
        accountUpdateData,
      );
    }

    // Fetch the updated case with relations
    const completeCase = await this.caseRepository.findOne({
      where: { id: savedCase.id },
      relations: ['account', 'agent', 'status'],
    });

    if (!completeCase) {
      throw new NotFoundException(`Case with ID ${savedCase.id} not found`);
    }

    return CaseResponseDto.toResponse(completeCase);
  }

  async remove(id: number): Promise<void> {
    const result = await this.caseRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }
  }

  // Method to escalate a case from promise
  async escalateFromPromise(
    promiseData: EscalatePromiseData,
  ): Promise<CaseResponseDto> {
    // First get the account to access its values
    const account = await this.accountRepository.findOne({
      where: { id: promiseData.accountId },
    });

    if (!account) {
      throw new NotFoundException(
        `Account with ID ${promiseData.accountId} not found`,
      );
    }

    const createCaseDto: CreateCaseDto = {
      accountId: promiseData.accountId,
      agentId: promiseData.agentId,
      originalAmount: account.totalDebt || 0,
      currentBalance: account.overdueDebt || 0,
      daysPastDue: parseInt(account.daysOverdue) || 0,
      lastPaymentDate: promiseData.lastPaymentDate,
      priority: CasePriority.HIGH,
      nextAction: 'Follow up on escalated promise',
      nextActionDate: new Date(),
      notes: `Escalated from promise: ${promiseData.notes || ''}`,
    };

    return await this.create(createCaseDto);
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  // @Cron(CronExpression.EVERY_MINUTE)
  async createCasesForEligibleAccounts() {
    this.logger.debug('Cron invoked: createCasesForEligibleAccounts');
    // Prevent overlapping runs
    if (this._isCreatingCases) {
      this.logger.warn(
        'Previous run still in progress - skipping this invocation',
      );
      return;
    }
    this._isCreatingCases = true;

    // Find all eligible accounts based on criteria:
    // status = new, !ptp, !paid, hd
    try {
      this.logger.log('Starting eligible accounts scan');
      // Try acquiring a DB advisory lock so only one process runs this job across instances
      // Using MySQL/MariaDB GET_LOCK. Timeout 0 => do not wait.
      let lockAcquired = false;
      try {
        const res: { got: number }[] = await this.caseRepository.manager.query(
          "SELECT GET_LOCK('case_scheduler_lock', 0) as got",
        );
        const got =
          Array.isArray(res) && res[0]
            ? (res[0].got ?? Object.values(res[0])[0])
            : null;
        lockAcquired = +(got ?? 0) === 1;
      } catch (err) {
        this.logger.warn(
          'Could not acquire DB advisory lock, proceeding with in-process guard only',
          err,
        );
        lockAcquired = false;
      }

      if (!lockAcquired) {
        this.logger.warn(
          'DB lock not acquired, skipping this run to avoid duplicate execution across instances',
        );
        return;
      }

      // Use existing schema:
      // - account.status is a FK to statuses table (numeric). Join statuses and filter by code='new'
      // - serviceType isn't a column; use source_of_debt which holds origin/type (e.g. 'HD')
      // - detect active PTPs from promise_payments table (status = 'pending')
      // - detect paid accounts via total_debt (only consider accounts with debt > 0)
      const eligibleAccounts = await this.accountRepository
        .createQueryBuilder('account')
        // join statuses table and match code = 'new'
        .innerJoin(
          'statuses',
          's',
          's.id = account.status AND s.code = :statusCode',
          { statusCode: 'new' },
        )
        // source_of_debt used as the service/type marker in this project
        .andWhere('account.source_of_debt = :serviceType', {
          serviceType: 'HD',
        })
        // only accounts with outstanding debt
        .andWhere('COALESCE(account.total_debt, 0) > 0')
        // ensure there's no pending promise to pay
        .andWhere(
          'NOT EXISTS (SELECT 1 FROM promise_payments pp WHERE pp.account_id = account.id AND pp.status = :ptpStatus)',
          { ptpStatus: 'pending' },
        )
        .andWhere(
          'NOT EXISTS (SELECT 1 FROM cases c WHERE c.account_id = account.id)',
        )
        .getMany();

      let createdCount = 0;
      for (const account of eligibleAccounts) {
        const createCaseDto: CreateCaseDto = {
          accountId: account.id,
          originalAmount: account.totalDebt || 0,
          currentBalance: account.overdueDebt || 0,
          daysPastDue: parseInt(account.daysOverdue) || 0,
          priority: CasePriority.MEDIUM,
          statusId: 1, // Default to "New" status (id=1)
          collectionStage: CollectionStage.PRE_LEGAL,
          nextAction: 'Initial contact required',
          nextActionDate: new Date(),
          notes: 'Auto-created for eligible HD account',
        };

        await this.create(createCaseDto);
        createdCount++;
      }
      this.logger.log(
        `Completed scan. Eligible: ${eligibleAccounts.length}, Created: ${createdCount}`,
      );
    } catch (err) {
      this.logger.error(
        'Error while creating cases for eligible accounts',
        err,
      );
    } finally {
      // Release DB lock if held
      try {
        await this.caseRepository.manager.query(
          "SELECT RELEASE_LOCK('case_scheduler_lock')",
        );
      } catch (err) {
        this.logger.warn('Error releasing DB advisory lock', err);
      }
      this._isCreatingCases = false;
      this.logger.debug('Cron finished: createCasesForEligibleAccounts');
    }
  }
}

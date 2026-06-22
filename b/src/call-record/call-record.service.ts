import { Injectable } from '@nestjs/common';
import { CreateCallRecordDto } from './dto/create-call-record.dto';
import { UpdateCallRecordDto } from './dto/update-call-record.dto';
import { Brackets, FindOptionsWhere, Repository } from 'typeorm';
import { CallRecord } from './entities/call-record.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CallRecordService {
  constructor(
    @InjectRepository(CallRecord)
    private readonly callRecordRepo: Repository<CallRecord>,
  ) {}
  async create(createCallRecordDto: CreateCallRecordDto) {
    const callRecord = this.callRecordRepo.create(createCallRecordDto);
    return await this.callRecordRepo.save(callRecord);
  }

  async findAll(
    where?: FindOptionsWhere<CallRecord>,
    relations: string[] = ['account'],
  ) {
    return await this.callRecordRepo.find({
      where: where || {},
      relations: relations,
      order: {
        startTime: 'DESC',
      },
    });
  }
  async findByPage(
    where: any = {},
    page: number = 1,
    limit: number = 10,
    search?: string,
  ) {
    const qb = this.callRecordRepo
      .createQueryBuilder('cr')
      .leftJoinAndSelect('cr.account', 'account')
      .leftJoinAndSelect('account.client', 'client')
      .leftJoinAndSelect('account.products', 'products')
      .leftJoinAndSelect('cr.agent', 'agent')
      .orderBy('cr.startTime', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (where.agentId)
      qb.andWhere('cr.agentId = :agentId', { agentId: where.agentId });
    if (where.disposition)
      qb.andWhere('cr.disposition = :disposition', {
        disposition: where.disposition,
      });

    if (where.startTime) {
      qb.andWhere('cr.startTime BETWEEN :from AND :to', where.startTime);
    }

    // Client filter
    if (where.clientId) {
      qb.andWhere('client.id = :clientId', { clientId: where.clientId });
    }

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;

      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where('cr.phoneNumber LIKE :q', { q }) // Postgres
            .orWhere('account.full_name LIKE :q', { q })
            .orWhere('agent.name LIKE :q', { q })
            .orWhere('client.name LIKE :q', { q });
        }),
      );
    }

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      totalPages: Math.ceil(total / limit),
      page,
      limit,
    };
  }
  async findOne(id: number, relations: string[] = ['account']) {
    return await this.callRecordRepo.findOne({
      where: { id: id },
      relations: relations,
    });
  }

  async update(id: number, updateCallRecordDto: UpdateCallRecordDto) {
    const callRecord = await this.callRecordRepo.findOne({ where: { id: id } });
    if (!callRecord) {
      throw new Error('Call Record not found!');
    }
    const updatedCallRecord = this.callRecordRepo.merge(
      callRecord,
      updateCallRecordDto,
    );
    return await this.callRecordRepo.save(updatedCallRecord);
  }

  async remove(id: number) {
    return await this.callRecordRepo.delete(id);
  }

  async getAccountCallLogs(
  accountId: number,
  page: number = 1,
  limit: number = 5,
) {
  const qb = this.callRecordRepo
    .createQueryBuilder('cr')
    .leftJoinAndSelect('cr.agent', 'agent')
    .leftJoinAndSelect('cr.account', 'account')
    .where('account.id = :accountId', { accountId })
    .orderBy('cr.startTime', 'DESC')
    .skip((page - 1) * limit)
    .take(limit);

  const [records, total] = await qb.getManyAndCount();

  const allRecords = await this.callRecordRepo.find({
    where: {
      account: { id: accountId },
    },
  });

  const statusCounts: Record<string, number> = {
    completed: 0,
    missed: 0,
    busy: 0,
    'no-answer': 0,
    failed: 0,
  };

  allRecords.forEach((record) => {
    statusCounts[record.status] =
      (statusCounts[record.status] || 0) + 1;
  });

  return {
    records,
    total,
    totalPages: Math.ceil(total / limit),
    statusCounts,
  };
}

}

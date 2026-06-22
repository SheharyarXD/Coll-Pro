import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { RequestContextStore } from '../common/request-context/request-context.store';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepo: Repository<AuditLog>,
  ) {}

async findAll(query: {
  page?: number;
  limit?: number;
  action?: string;
  entity?: string;
  userId?: number;
  fromDate?: string;
  toDate?: string;
}) {
  const qb = this.auditRepo.createQueryBuilder('log');

  if (query.action) {
    qb.andWhere('log.action = :action', { action: query.action });
  }

  if (query.entity) {
    qb.andWhere('log.entity = :entity', { entity: query.entity });
  }

  if (query.userId) {
    qb.andWhere('log.userId = :userId', { userId: query.userId });
  }

  if (query.fromDate) {
    qb.andWhere('log.createdAt >= :fromDate', { fromDate: query.fromDate });
  }

  if (query.toDate) {
    qb.andWhere('log.createdAt <= :toDate', { toDate: query.toDate });
  }

  qb.orderBy('log.createdAt', 'DESC');
  qb.addOrderBy('log.id', 'DESC');

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Number(query.limit) || 10);

  qb.skip((page - 1) * limit).take(limit);

  const [data, total] = await qb.getManyAndCount();

  return {
    data,
    meta: {
      total,
      page,
      lastPage: Math.ceil(total / limit),
    },
  };
}

  async log(params: {
    action: string;
    entity: string;
    entityId?: string | number | null;
    before?: Record<string, any> | null;
    after?: Record<string, any> | null;
    changes?: Record<string, any> | null;
  }) {
    const store = RequestContextStore.getStore();
    const entityId =
      params.entityId === undefined || params.entityId === null
        ? null
        : String(params.entityId);

    const log = this.auditRepo.create({
      userId: store?.userId ?? null,
      action: params.action,
      entity: params.entity,
      entityId,
      changes: params.changes ?? null,
      before: params.before ?? null,
      after: params.after ?? null,
      method: store?.method ?? null,
      path: store?.path ?? null,
      ip: store?.ip ?? null,
      userAgent: store?.userAgent ?? null,
      requestId: store?.requestId ?? null,
    });

    await this.auditRepo.save(log);
  }
}

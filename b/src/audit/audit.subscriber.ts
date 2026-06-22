import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { AccountStatusLog } from '../account/entities/account-status-log.entity';
import { RequestContextStore } from '../common/request-context/request-context.store';

type AuditAction = 'create' | 'update' | 'delete';

@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  listenTo() {
    return Object;
  }

  async afterInsert(event: InsertEvent<any>) {
    if (this.shouldSkip(event.metadata.target)) return;
    const after = this.snapshotEntity(event.entity, event.metadata.columns);
    await this.writeLog(event, 'create', {
      after,
      changes: after,
    });
  }

  async afterUpdate(event: UpdateEvent<any>) {
    if (this.shouldSkip(event.metadata.target)) return;
    const before = this.snapshotEntity(
      event.databaseEntity,
      event.metadata.columns,
    );
    const after = this.snapshotEntity(event.entity, event.metadata.columns);
    const changes = this.buildChanges(
      before,
      after,
      event.updatedColumns.map((col) => col.propertyName),
    );
    await this.writeLog(event, 'update', {
      before,
      after,
      changes,
    });
  }

  async afterRemove(event: RemoveEvent<any>) {
    if (this.shouldSkip(event.metadata.target)) return;
    const before = this.snapshotEntity(
      event.databaseEntity,
      event.metadata.columns,
    );
    await this.writeLog(event, 'delete', {
      before,
      changes: before,
    });
  }

  private shouldSkip(target: unknown) {
    if (target === AuditLog) return true;
    if (target === AccountStatusLog) return true;
    const store = RequestContextStore.getStore();
    if (store?.auditSkipAll) return true;
    const entityName =
      typeof target === 'function' ? target.name : String(target);
    if (store?.auditSkipEntities?.includes(entityName)) return true;
    return false;
  }

  private snapshotEntity(entity: any, columns: { propertyName: string }[]) {
    if (!entity) return null;
    const snapshot: Record<string, any> = {};
    for (const column of columns) {
      snapshot[column.propertyName] = entity[column.propertyName];
    }
    return snapshot;
  }

  private buildChanges(
    before: Record<string, any> | null,
    after: Record<string, any> | null,
    updatedColumns: string[],
  ) {
    if (!before && !after) return null;
    const changes: Record<string, any> = {};
    const keys =
      updatedColumns.length > 0
        ? updatedColumns
        : Array.from(
            new Set([
              ...Object.keys(before ?? {}),
              ...Object.keys(after ?? {}),
            ]),
          );
    for (const key of keys) {
      const from = before ? before[key] : undefined;
      const to = after ? after[key] : undefined;
      if (from !== to) {
        changes[key] = { before: from, after: to };
      }
    }
    return Object.keys(changes).length > 0 ? changes : null;
  }

  private getEntityId(
    event: InsertEvent<any> | UpdateEvent<any> | RemoveEvent<any>,
  ) {
    const entity = (event as any).entity ?? (event as any).databaseEntity;
    if (!entity) return null;
    const idMap = event.metadata.getEntityIdMap(entity);
    if (!idMap) return null;
    const keys = Object.keys(idMap);
    if (keys.length === 1) return (idMap as any)[keys[0]];
    return idMap;
  }

  private async writeLog(
    event: InsertEvent<any> | UpdateEvent<any> | RemoveEvent<any>,
    action: AuditAction,
    data: {
      before?: Record<string, any> | null;
      after?: Record<string, any> | null;
      changes?: Record<string, any> | null;
    },
  ) {
    const store = RequestContextStore.getStore();
    const entityId = this.getEntityId(event);

    const log = event.manager.getRepository(AuditLog).create({
      userId: store?.userId ?? null,
      action,
      entity: event.metadata.name,
      entityId:
        entityId === null || entityId === undefined
          ? null
          : typeof entityId === 'object'
            ? JSON.stringify(entityId)
            : String(entityId),
      changes: data.changes ?? null,
      before: data.before ?? null,
      after: data.after ?? null,
      method: store?.method ?? null,
      path: store?.path ?? null,
      ip: store?.ip ?? null,
      userAgent: store?.userAgent ?? null,
      requestId: store?.requestId ?? null,
    });

    await event.manager.getRepository(AuditLog).save(log);
  }
}

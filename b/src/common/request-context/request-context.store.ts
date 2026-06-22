import { AsyncLocalStorage } from 'node:async_hooks';

export type RequestContextStoreShape = {
  userId: number | null;
  ip?: string;
  userAgent?: string;
  method?: string;
  path?: string;
  requestId?: string;
  auditSkipAll?: boolean;
  auditSkipEntities?: string[];
};

const als = new AsyncLocalStorage<RequestContextStoreShape>();

export const RequestContextStore = {
  run<T>(store: RequestContextStoreShape, fn: () => T) {
    return als.run(store, fn);
  },
  getStore() {
    return als.getStore();
  },
  set(values: Partial<RequestContextStoreShape>) {
    const store = als.getStore();
    if (!store) return;
    Object.assign(store, values);
  },
  getAuditSkip() {
    const store = als.getStore();
    return {
      auditSkipAll: store?.auditSkipAll ?? false,
      auditSkipEntities: store?.auditSkipEntities ?? [],
    };
  },
  setAuditSkip(values: {
    auditSkipAll?: boolean;
    auditSkipEntities?: string[];
  }) {
    const store = als.getStore();
    if (!store) return;
    if (values.auditSkipAll !== undefined) {
      store.auditSkipAll = values.auditSkipAll;
    }
    if (values.auditSkipEntities !== undefined) {
      store.auditSkipEntities = values.auditSkipEntities;
    }
  },
};

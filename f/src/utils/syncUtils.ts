// Utility functions for synchronization
import { dataSyncService } from "../services/dataSyncService";

// Helper function to create a sync-enabled API wrapper
export function createSyncAPI<T>(
  baseAPI: any,
  entityName: string,
  userId: string,
) {
  return {
    ...baseAPI,

    // Enhanced create method with sync
    async create(data: T): Promise<T> {
      // Add sync operation
      const operationId = dataSyncService.addOperation(
        "create",
        entityName,
        data,
        userId,
      );

      try {
        // Call original API
        const result = await baseAPI.create(data);

        return result;
      } catch (error) {
        // Handle sync error
        console.error("Sync create failed:", error);
        throw error;
      }
    },

    // Enhanced update method with sync
    async update(id: string, data: Partial<T>): Promise<T> {
      const operationId = dataSyncService.addOperation(
        "update",
        entityName,
        { id, ...data },
        userId,
      );

      try {
        const result = await baseAPI.update(id, data);
        return result;
      } catch (error) {
        console.error("Sync update failed:", error);
        throw error;
      }
    },

    // Enhanced delete method with sync
    async delete(id: string): Promise<void> {
      const operationId = dataSyncService.addOperation(
        "delete",
        entityName,
        { id },
        userId,
      );

      try {
        await baseAPI.delete(id);
      } catch (error) {
        console.error("Sync delete failed:", error);
        throw error;
      }
    },

    // Enhanced list method with real-time updates
    async list(params?: any): Promise<T[]> {
      const result = await baseAPI.list(params);

      // Store in sync state for real-time updates
      dataSyncService.addOperation(
        "update",
        `${entityName}-list`,
        { data: result, timestamp: Date.now() },
        userId,
      );

      return result;
    },
  };
}

// Helper function to create sync-enabled form handlers
export function createSyncFormHandlers(formId: string, userId: string) {
  return {
    // Save form data with sync
    saveForm: (formData: any) => {
      dataSyncService.addOperation(
        "update",
        `form-${formId}`,
        formData,
        userId,
      );
    },

    // Load form data from sync
    loadForm: () => {
      // This would typically load from the sync service
      return (
        dataSyncService
          .getPendingOperations()
          .find((op) => op.entity === `form-${formId}`)?.data || {}
      );
    },

    // Submit form with sync
    submitForm: async (
      formData: any,
      submitAPI: (data: any) => Promise<any>,
    ) => {
      try {
        const result = await submitAPI(formData);

        // Clear form from sync after successful submit
        dataSyncService.addOperation("delete", `form-${formId}`, {}, userId);

        return result;
      } catch (error: unknown) {
        // Keep form data in sync on error
        let errorMessage = "An unknown error occurred";
        if (error instanceof Error) {
          errorMessage = error.message;
        }
        dataSyncService.addOperation(
          "update",
          `form-${formId}`,
          { ...formData, _error: errorMessage },
          userId,
        );

        throw error;
      }
    },
  };
}

// Helper function to create sync-enabled table/list components
export function createSyncTableHandlers(tableId: string, userId: string) {
  return {
    // Update table data with sync
    updateTableData: (data: any[]) => {
      dataSyncService.addOperation(
        "update",
        `table-${tableId}`,
        { data, timestamp: Date.now() },
        userId,
      );
    },

    // Update table filters with sync
    updateTableFilters: (filters: any) => {
      dataSyncService.addOperation(
        "update",
        `table-${tableId}-filters`,
        filters,
        userId,
      );
    },

    // Update table sorting with sync
    updateTableSorting: (sorting: any) => {
      dataSyncService.addOperation(
        "update",
        `table-${tableId}-sorting`,
        sorting,
        userId,
      );
    },

    // Update table pagination with sync
    updateTablePagination: (pagination: any) => {
      dataSyncService.addOperation(
        "update",
        `table-${tableId}-pagination`,
        pagination,
        userId,
      );
    },
  };
}

// Helper function to create sync-enabled navigation
export function createSyncNavigationHandlers(userId: string) {
  return {
    // Navigate with sync
    navigateWithSync: (path: string, state?: any) => {
      dataSyncService.addOperation(
        "update",
        "navigation",
        { path, state, timestamp: Date.now() },
        userId,
      );

      // Update browser history
      window.history.pushState(state, "", path);
    },

    // Update breadcrumbs with sync
    updateBreadcrumbs: (breadcrumbs: any[]) => {
      dataSyncService.addOperation(
        "update",
        "breadcrumbs",
        breadcrumbs,
        userId,
      );
    },
  };
}

// Helper function to create sync-enabled settings
export function createSyncSettingsHandlers(userId: string) {
  return {
    // Update user preferences with sync
    updateUserPreferences: (preferences: any) => {
      dataSyncService.addOperation(
        "update",
        "user-preferences",
        preferences,
        userId,
      );
    },

    // Update app settings with sync
    updateAppSettings: (settings: any) => {
      dataSyncService.addOperation("update", "app-settings", settings, userId);
    },

    // Update theme with sync
    updateTheme: (theme: string) => {
      dataSyncService.addOperation(
        "update",
        "theme",
        { theme, timestamp: Date.now() },
        userId,
      );
    },
  };
}

// Helper function to create sync-enabled notifications
export function createSyncNotificationHandlers(userId: string) {
  return {
    // Send notification with sync
    sendNotification: (notification: any) => {
      dataSyncService.addOperation(
        "create",
        "notification",
        { ...notification, timestamp: Date.now() },
        userId,
      );
    },

    // Mark notification as read with sync
    markNotificationRead: (notificationId: string) => {
      dataSyncService.addOperation(
        "update",
        "notification",
        { id: notificationId, read: true },
        userId,
      );
    },

    // Clear all notifications with sync
    clearAllNotifications: () => {
      dataSyncService.addOperation("delete", "notifications", {}, userId);
    },
  };
}

// Helper function to batch sync operations
export function batchSyncOperations(
  operations: Array<{
    type: "create" | "update" | "delete";
    entity: string;
    data: any;
  }>,
  userId: string,
) {
  operations.forEach(({ type, entity, data }) => {
    dataSyncService.addOperation(type, entity, data, userId);
  });
}

// Helper function to handle sync conflicts
export function handleSyncConflict(
  conflictId: string,
  strategy: "local" | "remote" | "merge",
  mergeFunction?: (local: any, remote: any) => any,
) {
  const conflicts = dataSyncService.getConflicts();
  const conflict = conflicts.find((c) => c.id === conflictId);

  if (!conflict) {
    console.warn("Conflict not found:", conflictId);
    return;
  }

  let resolvedData = conflict.localData;

  if (strategy === "remote") {
    resolvedData = conflict.remoteData;
  } else if (strategy === "merge" && mergeFunction) {
    resolvedData = mergeFunction(conflict.localData, conflict.remoteData);
  }

  dataSyncService.resolveConflict(conflictId, strategy, resolvedData);
}

// Helper function to create sync-enabled cache
export function createSyncCache(cacheKey: string, userId: string) {
  return {
    // Set cache with sync
    set: (key: string, value: any, ttl?: number) => {
      dataSyncService.addOperation(
        "update",
        `cache-${cacheKey}`,
        { key, value, ttl, timestamp: Date.now() },
        userId,
      );
    },

    // Get cache (would typically read from sync state)
    get: (key: string) => {
      const operations = dataSyncService.getPendingOperations();
      const cacheOp = operations.find(
        (op) => op.entity === `cache-${cacheKey}` && op.data.key === key,
      );

      if (!cacheOp) return null;

      // Check TTL
      if (
        cacheOp.data.ttl &&
        Date.now() - cacheOp.timestamp > cacheOp.data.ttl * 1000
      ) {
        return null;
      }

      return cacheOp.data.value;
    },

    // Clear cache with sync
    clear: (key?: string) => {
      if (key) {
        dataSyncService.addOperation(
          "delete",
          `cache-${cacheKey}`,
          { key },
          userId,
        );
      } else {
        dataSyncService.addOperation("delete", `cache-${cacheKey}`, {}, userId);
      }
    },
  };
}

// Helper function to monitor sync performance
export function createSyncMonitor() {
  const startTime = performance.now();

  return {
    // Measure sync operation time
    measureSyncOperation: (
      operationName: string,
      operation: () => Promise<any>,
    ) => {
      const opStart = performance.now();

      return operation().finally(() => {
        const opEnd = performance.now();
        console.log(
          `Sync operation ${operationName} took ${opEnd - opStart}ms`,
        );
      });
    },

    // Get sync statistics
    getSyncStats: () => {
      const stats = dataSyncService.getSyncStats();
      return {
        ...stats,
        uptime: performance.now() - startTime,
      };
    },

    // Monitor sync health
    checkSyncHealth: () => {
      const stats = dataSyncService.getSyncStats();
      const isHealthy =
        stats.pendingOperations < 100 &&
        stats.failedOperations < 10 &&
        Date.now() - stats.lastSyncTime < 60000;

      return {
        isHealthy,
        stats,
        recommendations: isHealthy
          ? []
          : [
              stats.pendingOperations >= 100 && "Too many pending operations",
              stats.failedOperations >= 10 && "Too many failed operations",
              Date.now() - stats.lastSyncTime >= 60000 &&
                "Last sync too long ago",
            ].filter(Boolean),
      };
    },
  };
}

export default {
  createSyncAPI,
  createSyncFormHandlers,
  createSyncTableHandlers,
  createSyncNavigationHandlers,
  createSyncSettingsHandlers,
  createSyncNotificationHandlers,
  batchSyncOperations,
  handleSyncConflict,
  createSyncCache,
  createSyncMonitor,
};

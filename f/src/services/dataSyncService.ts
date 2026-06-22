// Centralized data synchronization service
import { realTimeService } from "./realTimeService";

export interface SyncOperation {
  id: string;
  type: "create" | "update" | "delete";
  entity: string;
  data: any;
  timestamp: number;
  userId: string;
  status: "pending" | "completed" | "failed";
  retries: number;
}

export interface SyncConflict {
  id: string;
  operation: SyncOperation;
  conflictType: "version" | "concurrent" | "data";
  localData: any;
  remoteData: any;
  timestamp: number;
}

export interface SyncStats {
  pendingOperations: number;
  completedOperations: number;
  failedOperations: number;
  lastSyncTime: number;
  syncDuration: number;
}

class DataSyncService {
  private pendingOperations: Map<string, SyncOperation> = new Map();
  private syncHistory: SyncOperation[] = [];
  private conflictQueue: SyncConflict[] = [];
  private syncInProgress = false;
  private syncStats: SyncStats = {
    pendingOperations: 0,
    completedOperations: 0,
    failedOperations: 0,
    lastSyncTime: 0,
    syncDuration: 0,
  };

  // Event handlers
  private eventHandlers: Map<string, Function[]> = new Map();

  constructor() {
    this.setupRealTimeHandlers();
    this.loadPendingOperations();
  }

  // Setup real-time event handlers
  private setupRealTimeHandlers() {
    realTimeService.subscribe("data-update", (message) => {
      this.handleRemoteDataUpdate(message.data);
    });

    realTimeService.subscribe("sync-conflict", (message) => {
      this.handleSyncConflict(message.data);
    });

    realTimeService.subscribe("sync-complete", (message) => {
      this.handleSyncComplete(message.data);
    });
  }

  // Handle remote data updates
  private handleRemoteDataUpdate(data: any) {
    this.emit("remote-update", data);

    // Check for conflicts with pending operations
    this.checkForConflicts(data);
  }

  // Handle sync conflicts
  private handleSyncConflict(conflictData: any) {
    const conflict: SyncConflict = {
      id: this.generateId(),
      operation: conflictData.operation,
      conflictType: conflictData.type,
      localData: conflictData.local,
      remoteData: conflictData.remote,
      timestamp: Date.now(),
    };

    this.conflictQueue.push(conflict);
    this.emit("sync-conflict", conflict);
  }

  // Handle sync completion
  private handleSyncComplete(data: any) {
    const operation = this.pendingOperations.get(data.operationId);
    if (operation) {
      operation.status = "completed";
      this.syncHistory.push(operation);
      this.pendingOperations.delete(data.operationId);
      this.updateSyncStats();
    }
  }

  // Add a sync operation
  addOperation(
    type: "create" | "update" | "delete",
    entity: string,
    data: any,
    userId: string,
  ): string {
    const operation: SyncOperation = {
      id: this.generateId(),
      type,
      entity,
      data,
      timestamp: Date.now(),
      userId,
      status: "pending",
      retries: 0,
    };

    this.pendingOperations.set(operation.id, operation);
    this.savePendingOperations();

    // Try to sync immediately if online
    if (navigator.onLine) {
      // Call syncAll instead of syncOperation
      this.syncAll();
    }

    this.emit("operation-added", operation);
    return operation.id;
  }

  // Sync a single operation
  private async syncOperation(operation: SyncOperation): Promise<boolean> {
    try {
      // In a real app, this would make an API call
      const success = await this.performSyncOperation(operation);

      if (success) {
        operation.status = "completed";
        this.syncHistory.push(operation);
        this.pendingOperations.delete(operation.id);
        this.updateSyncStats();
        this.emit("operation-completed", operation);
        return true;
      } else {
        operation.retries++;
        const maxRetries = 5; // Increased retry limit
        const baseDelay = 1000; // 1 second base delay
        const maxDelay = 30000; // 30 seconds max delay
        const delay = Math.min(
          maxDelay,
          baseDelay * Math.pow(2, operation.retries - 1),
        );

        if (operation.retries <= maxRetries) {
          console.warn(
            `Retrying sync operation ${operation.id} in ${delay}ms (Attempt ${operation.retries}/${maxRetries})`,
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          // Retry the operation
          return this.syncOperation(operation);
        } else {
          operation.status = "failed";
          this.emit("operation-failed", operation);
          return false;
        }
      }
    } catch (error) {
      console.error("Sync operation failed:", error);
      operation.retries++;
      const maxRetries = 5; // Increased retry limit
      const baseDelay = 1000; // 1 second base delay
      const maxDelay = 30000; // 30 seconds max delay
      const delay = Math.min(
        maxDelay,
        baseDelay * Math.pow(2, operation.retries - 1),
      );

      if (operation.retries <= maxRetries) {
        console.warn(
          `Retrying sync operation ${operation.id} in ${delay}ms (Attempt ${operation.retries}/${maxRetries})`,
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        // Retry the operation
        return this.syncOperation(operation);
      } else {
        operation.status = "failed";
        this.emit("operation-failed", operation);
        return false;
      }
    }
  }

  // Perform the actual sync operation (mock implementation)
  private async performSyncOperation(
    operation: SyncOperation,
  ): Promise<boolean> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Simulate success/failure
    const success = Math.random() > 0.1; // 90% success rate

    if (success) {
      // Broadcast update to other clients
      realTimeService.send({
        type: "data-update",
        data: {
          operation: operation.type,
          entity: operation.entity,
          data: operation.data,
          timestamp: operation.timestamp,
        },
        timestamp: Date.now(),
      });
    }

    return success;
  }

  // Sync all pending operations
  async syncAll(): Promise<void> {
    if (this.syncInProgress) return;

    this.syncInProgress = true;
    const startTime = Date.now();

    try {
      const operations = Array.from(this.pendingOperations.values());
      const promises = operations.map((op) => this.syncOperation(op));

      await Promise.allSettled(promises);

      this.syncStats.lastSyncTime = Date.now();
      this.syncStats.syncDuration = Date.now() - startTime;

      this.savePendingOperations();
      this.emit("sync-completed", this.syncStats);
    } finally {
      this.syncInProgress = false;
    }
  }

  // Check for conflicts
  private checkForConflicts(remoteData: any) {
    this.pendingOperations.forEach((operation, id) => {
      if (
        operation.entity === remoteData.entity &&
        operation.data.id === remoteData.data.id
      ) {
        // Check if there's a version conflict
        if (remoteData.version > operation.data.version) {
          const conflict: SyncConflict = {
            id: this.generateId(),
            operation,
            conflictType: "version",
            localData: operation.data,
            remoteData: remoteData.data,
            timestamp: Date.now(),
          };

          this.conflictQueue.push(conflict);
          this.emit("sync-conflict", conflict);
        }
      }
    });
  }

  // Resolve conflict
  resolveConflict(
    conflictId: string,
    resolution: "local" | "remote" | "merge",
    mergedData?: any,
  ) {
    const conflictIndex = this.conflictQueue.findIndex(
      (c) => c.id === conflictId,
    );
    if (conflictIndex === -1) return;

    const conflict = this.conflictQueue[conflictIndex];

    switch (resolution) {
      case "local":
        // Keep local changes, retry sync
        this.syncOperation(conflict.operation);
        break;

      case "remote":
        // Accept remote changes, cancel local operation
        this.pendingOperations.delete(conflict.operation.id);
        this.emit("remote-update", conflict.remoteData);
        break;

      case "merge":
        // Use merged data
        if (mergedData) {
          conflict.operation.data = mergedData;
          this.syncOperation(conflict.operation);
        }
        break;
    }

    this.conflictQueue.splice(conflictIndex, 1);
    this.emit("conflict-resolved", { conflictId, resolution });
  }

  // Get sync statistics
  getSyncStats(): SyncStats {
    this.updateSyncStats();
    return { ...this.syncStats };
  }

  // Update sync statistics
  private updateSyncStats() {
    this.syncStats.pendingOperations = this.pendingOperations.size;
    this.syncStats.completedOperations = this.syncHistory.filter(
      (op) => op.status === "completed",
    ).length;
    this.syncStats.failedOperations = this.syncHistory.filter(
      (op) => op.status === "failed",
    ).length;
  }

  // Get pending operations
  getPendingOperations(): SyncOperation[] {
    return Array.from(this.pendingOperations.values());
  }

  // Get conflicts
  getConflicts(): SyncConflict[] {
    return [...this.conflictQueue];
  }

  // Get failed operations
  getFailedOperations(): SyncOperation[] {
    return this.syncHistory.filter((op) => op.status === "failed");
  }

  // Event system
  on(event: string, handler: Function) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  off(event: string, handler: Function) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const handlers = this.eventHandlers.get(event) || [];
    handlers.forEach((handler) => {
      try {
        handler(data);
      } catch (error) {
        console.error("Error in event handler:", error);
      }
    });
  }

  // Persistence
  private savePendingOperations() {
    try {
      const operations = Array.from(this.pendingOperations.values());
      localStorage.setItem(
        "pending-sync-operations",
        JSON.stringify(operations),
      );
    } catch (error) {
      console.error("Failed to save pending operations:", error);
    }
  }

  private loadPendingOperations() {
    try {
      const saved = localStorage.getItem("pending-sync-operations");
      if (saved) {
        const operations: SyncOperation[] = JSON.parse(saved);
        operations.forEach((op) => {
          this.pendingOperations.set(op.id, op);
        });
      }
    } catch (error) {
      console.error("Failed to load pending operations:", error);
    }
  }

  // Utility methods
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Clear all data (for testing)
  clearAll() {
    this.pendingOperations.clear();
    this.syncHistory = [];
    this.conflictQueue = [];
    localStorage.removeItem("pending-sync-operations");
    this.updateSyncStats();
  }
}

// Create singleton instance
export const dataSyncService = new DataSyncService();

// Auto-sync when online
window.addEventListener("online", () => {
  dataSyncService.syncAll();
});

export default DataSyncService;

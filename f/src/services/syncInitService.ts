// Sync initialization service
import { realTimeService } from "./realTimeService";
import {
  dataSyncService,
  SyncOperation,
  SyncConflict,
  SyncStats,
} from "./dataSyncService";

interface SyncInitConfig {
  userId: string;
  userName: string;
  wsUrl?: string;
  sseUrl?: string;
  enableWebSocket?: boolean;
  enableSSE?: boolean;
  enableOfflineSync?: boolean;
  autoSync?: boolean;
  syncInterval?: number;
  debug?: boolean;
  onlineHandler?: () => void;
  offlineHandler?: () => void;
  offlineSync?: boolean; // Added missing property
}

class SyncInitService {
  private config: SyncInitConfig;
  private initialized = false;
  private syncInterval: NodeJS.Timeout | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.config = {
      userId: "",
      userName: "",
      enableWebSocket: true,
      enableSSE: false,
      enableOfflineSync: true,
      autoSync: true,
      syncInterval: 30000, // 30 seconds
      debug: process.env.NODE_ENV === "development",
    };
  }

  // Initialize synchronization
  async initialize(config: SyncInitConfig): Promise<void> {
    if (this.initialized) {
      this.log("Sync service already initialized");
      return;
    }

    this.config = { ...this.config, ...config };
    this.log("Initializing sync service with config:", this.config);

    try {
      // Initialize real-time connections
      await this.initializeRealTimeConnections();

      // Setup data synchronization
      this.setupDataSynchronization();

      // Setup offline sync
      if (this.config.enableOfflineSync) {
        this.setupOfflineSync();
      }

      // Setup auto-sync
      if (this.config.autoSync) {
        this.setupAutoSync();
      }

      // Setup heartbeat
      this.setupHeartbeat();

      // Setup event listeners
      this.setupEventListeners();

      this.initialized = true;
      this.log("Sync service initialized successfully");

      // Send initialization event
      this.broadcastEvent("sync-initialized", {
        userId: this.config.userId,
        userName: this.config.userName,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error("Failed to initialize sync service:", error);
      throw error;
    }
  }

  // Initialize real-time connections
  private async initializeRealTimeConnections(): Promise<void> {
    const promises: Promise<void>[] = [];

    if (this.config.enableWebSocket && this.config.wsUrl) {
      promises.push(
        realTimeService.initWebSocket().catch((error) => {
          console.warn("WebSocket initialization failed:", error);
        }),
      );
    }

    if (this.config.enableSSE && this.config.sseUrl) {
      promises.push(
        realTimeService.initSSE().catch((error) => {
          console.warn("SSE initialization failed:", error);
        }),
      );
    }

    await Promise.allSettled(promises);
  }

  // Setup data synchronization handlers
  private setupDataSynchronization(): void {
    // Listen for data sync events
    dataSyncService.on("operation-added", (operation: SyncOperation) => {
      this.log("Sync operation added:", operation);
      this.broadcastEvent("sync-operation-added", operation);
    });

    dataSyncService.on("operation-completed", (operation: SyncOperation) => {
      this.log("Sync operation completed:", operation);
      this.broadcastEvent("sync-operation-completed", operation);
    });

    dataSyncService.on("operation-failed", (operation: SyncOperation) => {
      this.log("Sync operation failed:", operation);
      this.broadcastEvent("sync-operation-failed", operation);
    });

    dataSyncService.on("sync-conflict", (conflict: SyncConflict) => {
      this.log("Sync conflict detected:", conflict);
      this.broadcastEvent("sync-conflict", conflict);
    });

    dataSyncService.on("sync-completed", (stats: SyncStats) => {
      this.log("Sync completed:", stats);
      this.broadcastEvent("sync-completed", stats);
    });
  }

  // Setup offline sync
  private setupOfflineSync(): void {
    const handleOnline = () => {
      this.log("Connection restored - syncing offline changes");
      dataSyncService.syncAll();
    };

    const handleOffline = () => {
      this.log("Connection lost - enabling offline mode");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Store event listeners for cleanup
    this.config.onlineHandler = handleOnline;
    this.config.offlineHandler = handleOffline;
  }

  // Setup auto-sync
  private setupAutoSync(): void {
    this.syncInterval = setInterval(() => {
      if (navigator.onLine) {
        this.log("Auto-sync triggered");
        dataSyncService.syncAll();
      }
    }, this.config.syncInterval);
  }

  // Setup heartbeat
  private setupHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.broadcastEvent("heartbeat", {
        userId: this.config.userId,
        timestamp: Date.now(),
        status: "active",
      });
    }, 30000); // Every 30 seconds
  }

  // Setup event listeners
  private setupEventListeners(): void {
    // Listen for tab visibility changes
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.broadcastEvent("user-inactive", {
          userId: this.config.userId,
          timestamp: Date.now(),
        });
      } else {
        this.broadcastEvent("user-active", {
          userId: this.config.userId,
          timestamp: Date.now(),
        });
      }
    });

    // Listen for beforeunload to cleanup
    window.addEventListener("beforeunload", () => {
      this.cleanup();
    });

    // Listen for errors
    window.addEventListener("error", (event) => {
      this.log("Error detected:", event.error);
      this.broadcastEvent("sync-error", {
        error: event.error.message,
        stack: event.error.stack,
        timestamp: Date.now(),
      });
    });

    // Listen for unhandled promise rejections
    window.addEventListener("unhandledrejection", (event) => {
      this.log("Unhandled promise rejection:", event.reason);
      this.broadcastEvent("sync-error", {
        error: event.reason,
        timestamp: Date.now(),
      });
    });
  }

  // Broadcast event to all connected clients
  private broadcastEvent(type: string, data: any): void {
    realTimeService.send({
      type,
      data,
      timestamp: Date.now(),
    });
  }

  // Manual sync trigger
  async syncNow(): Promise<void> {
    this.log("Manual sync triggered");
    await dataSyncService.syncAll();
  }

  // Get sync status
  getSyncStatus(): any {
    const dataStats = dataSyncService.getSyncStats();
    const realtimeStatus = realTimeService.getConnectionStatus();

    return {
      initialized: this.initialized,
      dataSync: dataStats,
      realTime: realtimeStatus,
      config: {
        userId: this.config.userId,
        userName: this.config.userName,
        enableWebSocket: this.config.enableWebSocket,
        enableSSE: this.config.enableSSE,
        enableOfflineSync: this.config.enableOfflineSync,
        autoSync: this.config.autoSync,
        syncInterval: this.config.syncInterval,
      },
    };
  }

  // Update configuration
  updateConfig(newConfig: Partial<SyncInitConfig>): void {
    const oldConfig = { ...this.config };
    this.config = { ...this.config, ...newConfig };

    this.log("Config updated:", { old: oldConfig, new: this.config });

    // Restart auto-sync if interval changed
    if (
      oldConfig.syncInterval !== this.config.syncInterval ||
      oldConfig.autoSync !== this.config.autoSync
    ) {
      this.restartAutoSync();
    }
  }

  // Restart auto-sync
  private restartAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.config.autoSync) {
      this.setupAutoSync();
    }
  }

  // Enable/disable sync features
  toggleSync(
    feature: "autoSync" | "offlineSync" | "debug",
    enabled: boolean,
  ): void {
    this.config[feature] = enabled;
    this.log(`${feature} ${enabled ? "enabled" : "disabled"}`);

    if (feature === "autoSync") {
      this.restartAutoSync();
    }
  }

  // Clear all sync data
  clearAllSyncData(): void {
    this.log("Clearing all sync data");
    dataSyncService.clearAll();
    localStorage.removeItem("sync-state");
    this.broadcastEvent("sync-data-cleared", {
      userId: this.config.userId,
      timestamp: Date.now(),
    });
  }

  // Force sync specific entity
  async forceSyncEntity(entityType: string, entityId?: string): Promise<void> {
    this.log(
      `Force syncing entity: ${entityType}${entityId ? ` (${entityId})` : ""}`,
    );

    const operations = dataSyncService.getPendingOperations().filter((op) => {
      if (entityId) {
        return op.entity === entityType && op.data.id === entityId;
      }
      return op.entity === entityType;
    });

    for (const operation of operations) {
      // Call syncAll instead of syncOperation
      await dataSyncService.syncAll();
    }
  }

  // Get sync conflicts
  getSyncConflicts(): any[] {
    return dataSyncService.getConflicts();
  }

  // Resolve sync conflict
  resolveSyncConflict(
    conflictId: string,
    resolution: "local" | "remote" | "merge",
    mergedData?: any,
  ): void {
    this.log(`Resolving sync conflict: ${conflictId} with ${resolution}`);
    dataSyncService.resolveConflict(conflictId, resolution, mergedData);
  }

  // Cleanup on shutdown
  cleanup(): void {
    this.log("Cleaning up sync service");

    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    // Remove event listeners
    if (this.config.onlineHandler) {
      window.removeEventListener("online", this.config.onlineHandler);
    }
    if (this.config.offlineHandler) {
      window.removeEventListener("offline", this.config.offlineHandler);
    }

    // Disconnect real-time service
    realTimeService.disconnect();

    // Broadcast cleanup event
    this.broadcastEvent("sync-cleanup", {
      userId: this.config.userId,
      timestamp: Date.now(),
    });

    this.initialized = false;
  }

  // Debug logging
  private log(message: string, data?: any): void {
    if (this.config.debug) {
      console.log(`[SyncInit] ${message}`, data || "");
    }
  }

  // Get debug info
  getDebugInfo(): any {
    return {
      config: this.config,
      initialized: this.initialized,
      syncStatus: this.getSyncStatus(),
      pendingOperations: dataSyncService.getPendingOperations(),
      conflicts: this.getSyncConflicts(),
      realtimeStatus: realTimeService.getConnectionStatus(),
    };
  }
}

// Create singleton instance
export const syncInitService = new SyncInitService();

// Auto-initialize when imported (in development)
if (process.env.NODE_ENV === "development") {
  // Initialize with default test user
  syncInitService
    .initialize({
      userId: "test-user-id",
      userName: "Test User",
      debug: true,
    })
    .catch((error) => {
      console.error("Failed to auto-initialize sync service:", error);
    });
}

export default SyncInitService;

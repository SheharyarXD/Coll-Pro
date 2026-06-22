import { useEffect, useCallback, useState } from "react";
import { useSyncContext } from "../contexts/SyncContext";
import { useToast } from "../components/ui/use-toast";

interface PageSyncConfig {
  pageId: string;
  syncFilters?: boolean;
  syncResults?: boolean;
  syncOperations?: boolean;
  syncStatus?: boolean;
  realTimeUpdates?: boolean;
}

interface SyncData {
  filters?: any;
  results?: any[];
  operations?: any[];
  status?: any;
  lastUpdated?: number;
  updatedBy?: string;
}

export const usePageSync = (config: PageSyncConfig) => {
  const { syncState, updateSyncState, broadcastUpdate, subscribeToUpdates } =
    useSyncContext();
  const { toast } = useToast();
  const [syncData, setSyncData] = useState<SyncData>({});
  const [isReceiving, setIsReceiving] = useState(false);

  // Initialize sync data from context
  useEffect(() => {
    const existingData = syncState.realTimeData[config.pageId];
    if (existingData) {
      setSyncData(existingData);
    }
  }, [config.pageId, syncState.realTimeData]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!config.realTimeUpdates) return;

    const unsubscribe = subscribeToUpdates((type: string, data: any) => {
      if (type === `${config.pageId}-sync` || type === "global-sync") {
        setIsReceiving(true);
        setSyncData((prevData) => ({
          ...prevData,
          ...data.syncData,
          lastUpdated: Date.now(),
          updatedBy: data.userId,
        }));

        // Show notification for important updates
        if (data.showNotification) {
          toast({
            title: "Data Synchronized",
            description:
              data.message || `${config.pageId} data has been updated`,
            duration: 3000,
          });
        }

        setTimeout(() => setIsReceiving(false), 500);
      }
    });

    return unsubscribe;
  }, [config.pageId, config.realTimeUpdates, subscribeToUpdates, toast]);

  // Sync filters between pages
  const syncFilters = useCallback(
    (
      filters: any,
      options: { broadcast?: boolean; showNotification?: boolean } = {},
    ) => {
      if (!config.syncFilters) return;

      const newSyncData = {
        ...syncData,
        filters,
        lastUpdated: Date.now(),
      };

      setSyncData(newSyncData);
      updateSyncState("realTimeData", {
        ...syncState.realTimeData,
        [config.pageId]: newSyncData,
      });

      if (options.broadcast !== false) {
        broadcastUpdate(`${config.pageId}-sync`, {
          syncData: newSyncData,
          type: "filters",
          showNotification: options.showNotification,
          message: `Filters synchronized from ${config.pageId}`,
        });
      }
    },
    [
      config.syncFilters,
      config.pageId,
      syncData,
      updateSyncState,
      broadcastUpdate,
      syncState.realTimeData,
    ],
  );

  // Sync search results between pages
  const syncResults = useCallback(
    (
      results: any[],
      options: { broadcast?: boolean; showNotification?: boolean } = {},
    ) => {
      if (!config.syncResults) return;

      const newSyncData = {
        ...syncData,
        results,
        lastUpdated: Date.now(),
      };

      setSyncData(newSyncData);
      updateSyncState("realTimeData", {
        ...syncState.realTimeData,
        [config.pageId]: newSyncData,
      });

      if (options.broadcast !== false) {
        broadcastUpdate(`${config.pageId}-sync`, {
          syncData: newSyncData,
          type: "results",
          showNotification: options.showNotification,
          message: `Search results synchronized (${results.length} records)`,
        });
      }
    },
    [
      config.syncResults,
      config.pageId,
      syncData,
      updateSyncState,
      broadcastUpdate,
      syncState.realTimeData,
    ],
  );

  // Sync operations status between pages
  const syncOperations = useCallback(
    (
      operations: any[],
      options: { broadcast?: boolean; showNotification?: boolean } = {},
    ) => {
      if (!config.syncOperations) return;

      const newSyncData = {
        ...syncData,
        operations,
        lastUpdated: Date.now(),
      };

      setSyncData(newSyncData);
      updateSyncState("realTimeData", {
        ...syncState.realTimeData,
        [config.pageId]: newSyncData,
      });

      if (options.broadcast !== false) {
        broadcastUpdate(`${config.pageId}-sync`, {
          syncData: newSyncData,
          type: "operations",
          showNotification: options.showNotification,
          message: `Operations status synchronized`,
        });
      }
    },
    [
      config.syncOperations,
      config.pageId,
      syncData,
      updateSyncState,
      broadcastUpdate,
      syncState.realTimeData,
    ],
  );

  // Sync status information between pages
  const syncStatus = useCallback(
    (
      status: any,
      options: { broadcast?: boolean; showNotification?: boolean } = {},
    ) => {
      if (!config.syncStatus) return;

      const newSyncData = {
        ...syncData,
        status,
        lastUpdated: Date.now(),
      };

      setSyncData(newSyncData);
      updateSyncState("realTimeData", {
        ...syncState.realTimeData,
        [config.pageId]: newSyncData,
      });

      if (options.broadcast !== false) {
        broadcastUpdate(`${config.pageId}-sync`, {
          syncData: newSyncData,
          type: "status",
          showNotification: options.showNotification,
          message: `Status synchronized from ${config.pageId}`,
        });
      }
    },
    [
      config.syncStatus,
      config.pageId,
      syncData,
      updateSyncState,
      broadcastUpdate,
      syncState.realTimeData,
    ],
  );

  // Get synchronized data from other pages
  const getSyncedData = useCallback(
    (fromPageId: string): SyncData | null => {
      return syncState.realTimeData[fromPageId] || null;
    },
    [syncState.realTimeData],
  );

  // Check if data is available from other pages
  const hasSyncedData = useCallback(
    (fromPageId: string, dataType?: keyof SyncData): boolean => {
      const data = syncState.realTimeData[fromPageId];
      if (!data) return false;
      if (!dataType) return true;
      return data[dataType] !== undefined;
    },
    [syncState.realTimeData],
  );

  // Clear sync data
  const clearSyncData = useCallback(
    (dataType?: keyof SyncData) => {
      if (dataType) {
        const newSyncData = { ...syncData };
        delete newSyncData[dataType];
        setSyncData(newSyncData);
        updateSyncState("realTimeData", {
          ...syncState.realTimeData,
          [config.pageId]: newSyncData,
        });
      } else {
        setSyncData({});
        updateSyncState("realTimeData", {
          ...syncState.realTimeData,
          [config.pageId]: {},
        });
      }
    },
    [config.pageId, syncData, updateSyncState, syncState.realTimeData],
  );

  // Batch sync multiple data types
  const batchSync = useCallback(
    (
      data: Partial<SyncData>,
      options: { broadcast?: boolean; showNotification?: boolean } = {},
    ) => {
      const newSyncData = {
        ...syncData,
        ...data,
        lastUpdated: Date.now(),
      };

      setSyncData(newSyncData);
      updateSyncState("realTimeData", {
        ...syncState.realTimeData,
        [config.pageId]: newSyncData,
      });

      if (options.broadcast !== false) {
        broadcastUpdate(`${config.pageId}-sync`, {
          syncData: newSyncData,
          type: "batch",
          showNotification: options.showNotification,
          message: `Multiple data types synchronized from ${config.pageId}`,
        });
      }
    },
    [
      config.pageId,
      syncData,
      updateSyncState,
      broadcastUpdate,
      syncState.realTimeData,
    ],
  );

  return {
    // Current sync data
    syncData,
    isReceiving,

    // Sync methods
    syncFilters,
    syncResults,
    syncOperations,
    syncStatus,
    batchSync,

    // Query methods
    getSyncedData,
    hasSyncedData,

    // Utility methods
    clearSyncData,

    // Direct access to context
    updateSyncState,
    broadcastUpdate,
  };
};

export default usePageSync;

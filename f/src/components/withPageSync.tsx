import React, { useEffect, useState, useCallback } from "react";
import {
  useRealTimeSync,
  useAutoRefresh,
  useNotificationSync,
} from "../hooks/useSyncHooks";
import { useSyncContext } from "../contexts/SyncContext";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { RefreshCw, Wifi, WifiOff } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

// Type for page sync configuration
interface PageSyncConfig {
  dataKey?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  showSyncStatus?: boolean;
  enableNotifications?: boolean;
  syncFormData?: boolean;
  syncFilters?: boolean;
}

// Higher-order component for page synchronization
export function withPageSync<T extends {}>(
  WrappedComponent: React.ComponentType<T>,
  config: PageSyncConfig = {},
) {
  const {
    dataKey = "page-data",
    autoRefresh = true,
    refreshInterval = 30000,
    showSyncStatus = true,
    enableNotifications = true,
    syncFormData = true,
    syncFilters = true,
  } = config;

  return function PageSyncWrapper(props: T) {
    const { t } = useLanguage();
    const { isOnline, lastSyncTime, broadcastUpdate } = useSyncContext();
    const { data, updateData, loading, error } = useRealTimeSync(dataKey);
    const { addNotification } = useNotificationSync();
    const [lastRefresh, setLastRefresh] = useState(Date.now());
    const [refreshing, setRefreshing] = useState(false);

    // Auto-refresh function
    const refreshData = useCallback(async () => {
      if (!isOnline) return;

      setRefreshing(true);
      try {
        // Simulate data refresh - in real app, this would call your API
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const newData = {
          timestamp: Date.now(),
          refreshCount: (data?.refreshCount || 0) + 1,
          lastRefresh: Date.now(),
        };

        updateData(newData);
        setLastRefresh(Date.now());

        if (enableNotifications) {
          addNotification({
            type: "success",
            message: "Data refreshed successfully",
          });
        }
      } catch (err) {
        if (enableNotifications) {
          addNotification({
            type: "error",
            message: "Failed to refresh data",
          });
        }
      } finally {
        setRefreshing(false);
      }
    }, [isOnline, data, updateData, addNotification, enableNotifications]);

    // Setup auto-refresh
    useAutoRefresh(refreshData, refreshInterval);

    // Handle online/offline status changes
    useEffect(() => {
      if (isOnline && Date.now() - lastSyncTime > 60000) {
        refreshData();
      }
    }, [isOnline, lastSyncTime, refreshData]);

    // Manual refresh handler
    const handleManualRefresh = useCallback(() => {
      refreshData();
    }, [refreshData]);

    // Sync status component
    const SyncStatusBar = () => {
      if (!showSyncStatus) return null;

      return (
        <Card className="mb-4">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {isOnline ? (
                    <Wifi className="w-4 h-4 text-green-500" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-red-500" />
                  )}
                  <Badge variant={isOnline ? "default" : "destructive"}>
                    {isOnline ? "Online" : "Offline"}
                  </Badge>
                </div>

                <div className="text-sm text-muted-foreground">
                  {t("label.last_sync")} {new Date(lastSyncTime).toLocaleTimeString()}
                </div>

                {autoRefresh && (
                  <div className="text-sm text-muted-foreground">
                    {t("label.auto_refresh")} {refreshInterval / 1000}{t("label.s")}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {loading && (
                  <Badge variant="outline">
                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                    {t("label.syncing")}
                  </Badge>
                )}

                {error && <Badge variant="destructive">{t("label.error")} {error}</Badge>}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleManualRefresh}
                  disabled={refreshing}
                >
                  <RefreshCw
                    className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                  />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    };

    // Enhanced props with sync data
    const enhancedProps = {
      ...props,
      syncData: data,
      updateSyncData: updateData,
      syncLoading: loading,
      syncError: error,
      isOnline,
      lastSyncTime,
      refreshData: handleManualRefresh,
    } as T & {
      syncData: any;
      updateSyncData: (data: any) => void;
      syncLoading: boolean;
      syncError: string | null;
      isOnline: boolean;
      lastSyncTime: number;
      refreshData: () => void;
    };

    return (
      <div>
        <SyncStatusBar />
        <WrappedComponent {...enhancedProps} />
      </div>
    );
  };
}

// Utility function to create a sync-enabled component
export function createSyncPage<T extends {}>(
  Component: React.ComponentType<T>,
  config?: PageSyncConfig,
) {
  return withPageSync(Component, config);
}

// Hook for components that need sync functionality
export function usePageSync(dataKey: string) {
  const { data, updateData, loading, error } = useRealTimeSync(dataKey);
  const { isOnline, lastSyncTime, broadcastUpdate } = useSyncContext();
  const { addNotification } = useNotificationSync();

  const syncData = useCallback(
    (newData: any) => {
      updateData(newData);
      broadcastUpdate("data-update", { [dataKey]: newData });

      addNotification({
        type: "success",
        message: "Data synchronized successfully",
      });
    },
    [updateData, broadcastUpdate, dataKey, addNotification],
  );

  const forceSync = useCallback(() => {
    // Force a sync across all tabs
    broadcastUpdate("force-sync", { dataKey, timestamp: Date.now() });
  }, [broadcastUpdate, dataKey]);

  return {
    data,
    syncData,
    forceSync,
    loading,
    error,
    isOnline,
    lastSyncTime,
  };
}

export default withPageSync;

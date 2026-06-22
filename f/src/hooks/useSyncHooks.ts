import { useEffect, useCallback, useState, useRef } from "react";
import { useSyncContext } from "../contexts/SyncContext";

// Hook for real-time data synchronization
export const useRealTimeSync = (dataKey: string) => {
  const { syncState, subscribeToUpdates, broadcastUpdate } = useSyncContext();
  const [data, setData] = useState(syncState.realTimeData[dataKey] || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToUpdates((type, updateData) => {
      if (type === "data-update" && updateData[dataKey]) {
        setData(updateData[dataKey]);
        setError(null);
      }
    });

    return unsubscribe;
  }, [dataKey, subscribeToUpdates]);

  const updateData = useCallback(
    (newData: any) => {
      setLoading(true);
      try {
        setData(newData);
        broadcastUpdate("data-update", { [dataKey]: newData });
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Update failed");
      } finally {
        setLoading(false);
      }
    },
    [dataKey, broadcastUpdate],
  );

  return { data, updateData, loading, error };
};

// Hook for form data synchronization
export const useFormSync = (formId: string) => {
  const { syncState, updateSyncState, broadcastUpdate } = useSyncContext();
  const [formData, setFormData] = useState(syncState.formData[formId] || {});

  useEffect(() => {
    const savedData = syncState.formData[formId];
    if (savedData) {
      setFormData(savedData);
    }
  }, [formId, syncState.formData]);

  const updateFormData = useCallback(
    (fieldName: string, value: any) => {
      const newFormData = { ...formData, [fieldName]: value };
      setFormData(newFormData);

      const updatedFormData = { ...syncState.formData, [formId]: newFormData };
      updateSyncState("formData", updatedFormData);
      broadcastUpdate("form-data", { [formId]: newFormData });
    },
    [formId, formData, syncState.formData, updateSyncState, broadcastUpdate],
  );

  const resetForm = useCallback(() => {
    setFormData({});
    const updatedFormData = { ...syncState.formData };
    delete updatedFormData[formId];
    updateSyncState("formData", updatedFormData);
    broadcastUpdate("form-data", { [formId]: {} });
  }, [formId, syncState.formData, updateSyncState, broadcastUpdate]);

  return { formData, updateFormData, resetForm };
};

// Hook for filter synchronization
export const useFilterSync = (filterKey: string) => {
  const { syncState, updateSyncState, broadcastUpdate } = useSyncContext();
  const [filters, setFilters] = useState(syncState.filters[filterKey] || {});

  useEffect(() => {
    const savedFilters = syncState.filters[filterKey];
    if (savedFilters) {
      setFilters(savedFilters);
    }
  }, [filterKey, syncState.filters]);

  const updateFilter = useCallback(
    (filterName: string, value: any) => {
      const newFilters = { ...filters, [filterName]: value };
      setFilters(newFilters);

      const updatedFilters = { ...syncState.filters, [filterKey]: newFilters };
      updateSyncState("filters", updatedFilters);
      broadcastUpdate("filter-change", { [filterKey]: newFilters });
    },
    [filterKey, filters, syncState.filters, updateSyncState, broadcastUpdate],
  );

  const clearFilters = useCallback(() => {
    setFilters({});
    const updatedFilters = { ...syncState.filters };
    delete updatedFilters[filterKey];
    updateSyncState("filters", updatedFilters);
    broadcastUpdate("filter-change", { [filterKey]: {} });
  }, [filterKey, syncState.filters, updateSyncState, broadcastUpdate]);

  return { filters, updateFilter, clearFilters };
};

// Hook for navigation synchronization
export const useNavigationSync = () => {
  const { syncState, broadcastUpdate } = useSyncContext();
  const [activeUsers, setActiveUsers] = useState(syncState.activeUsers);

  useEffect(() => {
    setActiveUsers(syncState.activeUsers);
  }, [syncState.activeUsers]);

  const navigateAndSync = useCallback(
    (path: string) => {
      window.history.pushState(null, "", path);
      broadcastUpdate("page-change", {
        userId: "current-user",
        userName: "Current User",
        page: path,
      });
    },
    [broadcastUpdate],
  );

  return { activeUsers, navigateAndSync, currentPage: syncState.currentPage };
};

// Hook for user session synchronization
export const useSessionSync = () => {
  const { syncState, updateSyncState, broadcastUpdate } = useSyncContext();
  const [userStatus, setUserStatus] = useState(syncState.userStatus);

  useEffect(() => {
    setUserStatus(syncState.userStatus);
  }, [syncState.userStatus]);

  const updateUserStatus = useCallback(
    (status: "active" | "idle" | "away") => {
      setUserStatus(status);
      updateSyncState("userStatus", status);
      broadcastUpdate("user-status", { userId: "current-user", status });
    },
    [updateSyncState, broadcastUpdate],
  );

  return { userStatus, updateUserStatus };
};

// Hook for notification synchronization
export const useNotificationSync = () => {
  const { syncState, updateSyncState, broadcastUpdate } = useSyncContext();
  const [notifications, setNotifications] = useState(syncState.notifications);

  useEffect(() => {
    setNotifications(syncState.notifications);
  }, [syncState.notifications]);

  const addNotification = useCallback(
    (notification: {
      type: "info" | "warning" | "error" | "success";
      message: string;
    }) => {
      const newNotification = {
        id: Date.now().toString(),
        ...notification,
        timestamp: Date.now(),
      };

      const updatedNotifications = [...notifications, newNotification];
      setNotifications(updatedNotifications);
      updateSyncState("notifications", updatedNotifications);
      broadcastUpdate("notification", newNotification);
    },
    [notifications, updateSyncState, broadcastUpdate],
  );

  const removeNotification = useCallback(
    (id: string) => {
      const updatedNotifications = notifications.filter((n) => n.id !== id);
      setNotifications(updatedNotifications);
      updateSyncState("notifications", updatedNotifications);
    },
    [notifications, updateSyncState],
  );

  return { notifications, addNotification, removeNotification };
};

// Hook for user preferences synchronization
export const usePreferencesSync = () => {
  const { syncState, updateSyncState, broadcastUpdate } = useSyncContext();
  const [preferences, setPreferences] = useState(syncState.userPreferences);

  useEffect(() => {
    setPreferences(syncState.userPreferences);
  }, [syncState.userPreferences]);

  const updatePreference = useCallback(
    (key: string, value: any) => {
      const newPreferences = { ...preferences, [key]: value };
      setPreferences(newPreferences);
      updateSyncState("userPreferences", newPreferences);
      broadcastUpdate("preference-change", { [key]: value });
    },
    [preferences, updateSyncState, broadcastUpdate],
  );

  return { preferences, updatePreference };
};

// Hook for cross-tab synchronization
export const useCrossTabSync = () => {
  const { isOnline, lastSyncTime, syncErrors } = useSyncContext();
  const [tabCount, setTabCount] = useState(1);
  const [isMainTab, setIsMainTab] = useState(true);

  useEffect(() => {
    const channel = new BroadcastChannel("tab-count");

    const handleTabMessage = (event: MessageEvent) => {
      if (event.data.type === "tab-ping") {
        setTabCount((prev) => prev + 1);
        channel.postMessage({ type: "tab-pong" });
      } else if (event.data.type === "tab-pong") {
        setTabCount((prev) => prev + 1);
      }
    };

    channel.addEventListener("message", handleTabMessage);

    // Ping other tabs
    channel.postMessage({ type: "tab-ping" });

    // Determine if this is the main tab
    const tabId = Date.now().toString();
    localStorage.setItem("main-tab", tabId);

    const checkMainTab = () => {
      const mainTabId = localStorage.getItem("main-tab");
      setIsMainTab(mainTabId === tabId);
    };

    const interval = setInterval(checkMainTab, 1000);

    return () => {
      channel.removeEventListener("message", handleTabMessage);
      channel.close();
      clearInterval(interval);
    };
  }, []);

  return { tabCount, isMainTab, isOnline, lastSyncTime, syncErrors };
};

// Hook for automatic data refresh
export const useAutoRefresh = (
  refreshFn: () => void,
  interval: number = 30000,
) => {
  const { isOnline } = useSyncContext();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOnline) {
      intervalRef.current = setInterval(refreshFn, interval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [refreshFn, interval, isOnline]);

  return { isOnline };
};

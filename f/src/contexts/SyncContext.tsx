import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import type { ReactNode } from "react";
import { dataSyncService } from "../services/dataSyncService"; // Import dataSyncService

// Types for synchronization
interface SyncState {
  currentPage: string;
  userStatus: "active" | "idle" | "away";
  formData: Record<string, any>;
  filters: Record<string, any>;
  userPreferences: Record<string, any>;
  notifications: Array<{
    id: string;
    type: "info" | "warning" | "error" | "success";
    message: string;
    timestamp: number;
  }>;
  activeUsers: Array<{
    id: string;
    name: string;
    page: string;
    status: string;
    lastSeen: number;
  }>;
  realTimeData: Record<string, any>;
}

interface SyncContextType {
  syncState: SyncState;
  updateSyncState: (key: keyof SyncState, value: any) => void;
  broadcastUpdate: (type: string, data: any) => void;
  subscribeToUpdates: (
    callback: (type: string, data: any) => void,
  ) => () => void;
  isOnline: boolean;
  lastSyncTime: number;
  syncErrors: string[];
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export const useSyncContext = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error("useSyncContext must be used within a SyncProvider");
  }
  return context;
};

interface SyncProviderProps {
  children: ReactNode;
  userId: string;
  userName: string;
}

export const SyncProvider: React.FC<SyncProviderProps> = ({
  children,
  userId,
  userName,
}) => {
  const [syncState, setSyncState] = useState<SyncState>({
    currentPage: window.location.pathname,
    userStatus: "active",
    formData: {},
    filters: {},
    userPreferences: {},
    notifications: [],
    activeUsers: [],
    realTimeData: {},
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastSyncTime, setLastSyncTime] = useState(Date.now());
  const [syncErrors, setSyncErrors] = useState<string[]>([]);

  // BroadcastChannel for cross-tab communication
  const broadcastChannel = useRef<BroadcastChannel | null>(null);
  const updateCallbacks = useRef<Array<(type: string, data: any) => void>>([]);

  // WebSocket for real-time updates (mock implementation)
  const websocket = useRef<WebSocket | null>(null);

  // Initialize broadcast channel
  useEffect(() => {
    try {
      broadcastChannel.current = new BroadcastChannel("app-sync");

      broadcastChannel.current.onmessage = (event) => {
        const { type, data, senderId } = event.data;

        // Don't process our own messages
        if (senderId === userId) return;

        handleBroadcastMessage(type, data);

        // Notify subscribers
        updateCallbacks.current.forEach((callback) => {
          callback(type, data);
        });
      };
    } catch (error) {
      console.error("BroadcastChannel not supported:", error);
    }

    return () => {
      broadcastChannel.current?.close();
    };
  }, [userId]);

  // Initialize WebSocket connection (mock)
  useEffect(() => {
    try {
      // In a real app, you would connect to your WebSocket server
      // websocket.current = new WebSocket('ws://localhost:8080');

      // Mock WebSocket events
      const mockWebSocketEvents = () => {
        // Simulate real-time updates
        setInterval(() => {
          handleRealtimeUpdate("data-update", {
            timestamp: Date.now(),
            type: "debtor-update",
            data: { id: Math.random(), status: "updated" },
          });
        }, 30000); // Every 30 seconds
      };

      mockWebSocketEvents();
    } catch (error) {
      console.error("WebSocket connection failed:", error);
    }

    return () => {
      websocket.current?.close();
    };
  }, []);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Handle user activity tracking
  useEffect(() => {
    let activityTimer: NodeJS.Timeout;
    let idleTimer: NodeJS.Timeout;

    const resetTimers = () => {
      clearTimeout(activityTimer);
      clearTimeout(idleTimer);

      if (syncState.userStatus !== "active") {
        updateSyncState("userStatus", "active");
        broadcastUpdate("user-status", { userId, status: "active" });
      }

      // Set idle after 5 minutes of inactivity
      idleTimer = setTimeout(
        () => {
          updateSyncState("userStatus", "idle");
          broadcastUpdate("user-status", { userId, status: "idle" });
        },
        5 * 60 * 1000,
      );

      // Set away after 15 minutes of inactivity
      activityTimer = setTimeout(
        () => {
          updateSyncState("userStatus", "away");
          broadcastUpdate("user-status", { userId, status: "away" });
        },
        15 * 60 * 1000,
      );
    };

    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click",
    ];
    events.forEach((event) => {
      document.addEventListener(event, resetTimers, true);
    });

    resetTimers();

    return () => {
      clearTimeout(activityTimer);
      clearTimeout(idleTimer);
      events.forEach((event) => {
        document.removeEventListener(event, resetTimers, true);
      });
    };
  }, [syncState.userStatus, userId]);

  // Handle page navigation sync
  useEffect(() => {
    const handleLocationChange = () => {
      const newPath = window.location.pathname;
      updateSyncState("currentPage", newPath);
      broadcastUpdate("page-change", { userId, userName, page: newPath });
    };

    // Listen for browser back/forward
    window.addEventListener("popstate", handleLocationChange);

    // Listen for pushState/replaceState
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      originalPushState.apply(history, args);
      handleLocationChange();
    };

    history.replaceState = function (...args) {
      originalReplaceState.apply(history, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }, [userId, userName]);

  // Persist state to localStorage
  useEffect(() => {
    const savedState = localStorage.getItem(`sync-state-${userId}`);
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setSyncState((prev) => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error("Error parsing saved sync state:", error);
      }
    }
  }, [userId]);

  // Save state to localStorage
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      localStorage.setItem(
        `sync-state-${userId}`,
        JSON.stringify({
          formData: syncState.formData,
          filters: syncState.filters,
          userPreferences: syncState.userPreferences,
        }),
      );
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [
    syncState.formData,
    syncState.filters,
    syncState.userPreferences,
    userId,
  ]);

  // Handle sync operation failures
  useEffect(() => {
    const handleOperationFailed = (operation: any) => {
      setSyncErrors((prevErrors) => [
        ...prevErrors,
        `Sync operation failed: ${operation.type} ${operation.entity} (ID: ${operation.id}). Retries exhausted.`,
      ]);
    };

    dataSyncService.on("operation-failed", handleOperationFailed);

    return () => {
      dataSyncService.off("operation-failed", handleOperationFailed);
    };
  }, []);

  const handleBroadcastMessage = (type: string, data: any) => {
    switch (type) {
      case "page-change":
        setSyncState((prev) => ({
          ...prev,
          activeUsers: prev.activeUsers.map((user) =>
            user.id === data.userId
              ? { ...user, page: data.page, lastSeen: Date.now() }
              : user,
          ),
        }));
        break;

      case "user-status":
        setSyncState((prev) => ({
          ...prev,
          activeUsers: prev.activeUsers.map((user) =>
            user.id === data.userId
              ? { ...user, status: data.status, lastSeen: Date.now() }
              : user,
          ),
        }));
        break;

      case "form-data":
        setSyncState((prev) => ({
          ...prev,
          formData: { ...prev.formData, ...data },
        }));
        break;

      case "filter-change":
        setSyncState((prev) => ({
          ...prev,
          filters: { ...prev.filters, ...data },
        }));
        break;

      case "notification":
        setSyncState((prev) => ({
          ...prev,
          notifications: [
            ...prev.notifications,
            {
              id: Date.now().toString(),
              ...data,
              timestamp: Date.now(),
            },
          ],
        }));
        break;

      case "data-update":
        setSyncState((prev) => ({
          ...prev,
          realTimeData: { ...prev.realTimeData, ...data },
        }));
        setLastSyncTime(Date.now());
        break;
    }
  };

  const handleRealtimeUpdate = (type: string, data: any) => {
    handleBroadcastMessage(type, data);
    broadcastUpdate(type, data);
  };

  const updateSyncState = useCallback((key: keyof SyncState, value: any) => {
    setSyncState((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const broadcastUpdate = useCallback(
    (type: string, data: any) => {
      if (broadcastChannel.current) {
        broadcastChannel.current.postMessage({
          type,
          data,
          senderId: userId,
          timestamp: Date.now(),
        });
      }
    },
    [userId],
  );

  const subscribeToUpdates = useCallback(
    (callback: (type: string, data: any) => void) => {
      updateCallbacks.current.push(callback);

      return () => {
        const index = updateCallbacks.current.indexOf(callback);
        if (index > -1) {
          updateCallbacks.current.splice(index, 1);
        }
      };
    },
    [],
  );

  const value: SyncContextType = {
    syncState,
    updateSyncState,
    broadcastUpdate,
    subscribeToUpdates,
    isOnline,
    lastSyncTime,
    syncErrors,
  };

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
};

// Real-time data service for WebSocket and Server-Sent Events
interface RealTimeConfig {
  wsUrl?: string;
  sseUrl?: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}

interface RealTimeMessage {
  type: string;
  data: any;
  timestamp: number;
  id?: string;
}

type MessageHandler = (message: RealTimeMessage) => void;

class RealTimeService {
  private ws: WebSocket | null = null;
  private eventSource: EventSource | null = null;
  private config: RealTimeConfig;
  private messageHandlers: Map<string, MessageHandler[]> = new Map();
  private reconnectAttempts = 0;
  private isConnected = false;
  private heartbeatTimer: NodeJS.Timeout | null = null;

  constructor(config: RealTimeConfig = {}) {
    this.config = {
      wsUrl: config.wsUrl || "ws://localhost:8080",
      sseUrl: config.sseUrl || "http://localhost:8080/events",
      reconnectInterval: config.reconnectInterval || 3000,
      maxReconnectAttempts: config.maxReconnectAttempts || 10,
      heartbeatInterval: config.heartbeatInterval || 30000,
      ...config,
    };
  }

  // Initialize WebSocket connection
  initWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.config.wsUrl!);

        this.ws.onopen = () => {
          console.log("WebSocket connected");
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: RealTimeMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        };

        this.ws.onclose = () => {
          console.log("WebSocket disconnected");
          this.isConnected = false;
          this.stopHeartbeat();
          this.attemptReconnect();
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          reject(error);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  // Initialize Server-Sent Events connection
  initSSE(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.eventSource = new EventSource(this.config.sseUrl!);

        this.eventSource.onopen = () => {
          console.log("SSE connected");
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        };

        this.eventSource.onmessage = (event) => {
          try {
            const message: RealTimeMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error("Error parsing SSE message:", error);
          }
        };

        this.eventSource.onerror = (error) => {
          console.error("SSE error:", error);
          this.isConnected = false;
          this.attemptReconnect();
        };

        // Handle custom event types
        this.eventSource.addEventListener("data-update", (event) => {
          try {
            const message: RealTimeMessage = {
              type: "data-update",
              data: JSON.parse(event.data),
              timestamp: Date.now(),
            };
            this.handleMessage(message);
          } catch (error) {
            console.error("Error parsing custom SSE event:", error);
          }
        });

        this.eventSource.addEventListener("notification", (event) => {
          try {
            const message: RealTimeMessage = {
              type: "notification",
              data: JSON.parse(event.data),
              timestamp: Date.now(),
            };
            this.handleMessage(message);
          } catch (error) {
            console.error("Error parsing notification SSE event:", error);
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Handle incoming messages
  private handleMessage(message: RealTimeMessage) {
    const handlers = this.messageHandlers.get(message.type) || [];
    const allHandlers = this.messageHandlers.get("*") || [];

    [...handlers, ...allHandlers].forEach((handler) => {
      try {
        handler(message);
      } catch (error) {
        console.error("Error in message handler:", error);
      }
    });
  }

  // Subscribe to message types
  subscribe(type: string, handler: MessageHandler): () => void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, []);
    }

    this.messageHandlers.get(type)!.push(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.messageHandlers.get(type);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  // Send message via WebSocket
  send(message: RealTimeMessage): boolean {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(message));
        return true;
      } catch (error) {
        console.error("Error sending WebSocket message:", error);
        return false;
      }
    }
    return false;
  }

  // Start heartbeat to keep connection alive
  private startHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
    }

    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({
          type: "heartbeat",
          data: { timestamp: Date.now() },
          timestamp: Date.now(),
        });
      }
    }, this.config.heartbeatInterval!);
  }

  // Stop heartbeat
  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // Attempt to reconnect
  private attemptReconnect() {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts!) {
      console.error("Max reconnection attempts reached");
      return;
    }

    this.reconnectAttempts++;

    setTimeout(() => {
      console.log(
        `Attempting to reconnect (${this.reconnectAttempts}/${this.config.maxReconnectAttempts})...`,
      );

      if (this.ws) {
        this.initWebSocket().catch((error) => {
          console.error("Reconnection failed:", error);
        });
      }

      if (this.eventSource) {
        this.initSSE().catch((error) => {
          console.error("SSE reconnection failed:", error);
        });
      }
    }, this.config.reconnectInterval! * this.reconnectAttempts);
  }

  // Get connection status
  getConnectionStatus(): {
    isConnected: boolean;
    reconnectAttempts: number;
    connectionType: "websocket" | "sse" | "none";
  } {
    let connectionType: "websocket" | "sse" | "none" = "none";

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      connectionType = "websocket";
    } else if (
      this.eventSource &&
      this.eventSource.readyState === EventSource.OPEN
    ) {
      connectionType = "sse";
    }

    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      connectionType,
    };
  }

  // Close connections
  disconnect() {
    this.stopHeartbeat();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    this.isConnected = false;
    this.messageHandlers.clear();
  }
}

// Create singleton instance
export const realTimeService = new RealTimeService();

// Mock server implementation for development
export class MockRealTimeServer {
  private clients: Set<WebSocket> = new Set();
  private intervals: NodeJS.Timeout[] = [];

  start() {
    console.log("Starting mock real-time server...");

    // Simulate periodic data updates
    const dataUpdateInterval = setInterval(() => {
      this.broadcast({
        type: "data-update",
        data: {
          debtors: {
            totalCount: Math.floor(Math.random() * 1000) + 500,
            activeCount: Math.floor(Math.random() * 100) + 50,
            lastUpdate: Date.now(),
          },
          calls: {
            activeCount: Math.floor(Math.random() * 20) + 5,
            totalToday: Math.floor(Math.random() * 200) + 100,
            successRate: Math.floor(Math.random() * 30) + 70,
          },
        },
        timestamp: Date.now(),
      });
    }, 10000);

    // Simulate notifications
    const notificationInterval = setInterval(() => {
      const notifications = [
        "New debtor account added",
        "Payment received",
        "Call completed successfully",
        "System backup completed",
        "New user registered",
      ];

      this.broadcast({
        type: "notification",
        data: {
          type: "info",
          message:
            notifications[Math.floor(Math.random() * notifications.length)],
        },
        timestamp: Date.now(),
      });
    }, 30000);

    this.intervals.push(dataUpdateInterval, notificationInterval);
  }

  private broadcast(message: RealTimeMessage) {
    const messageStr = JSON.stringify(message);

    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  stop() {
    this.intervals.forEach((interval) => clearInterval(interval));
    this.intervals = [];
    this.clients.clear();
  }
}

// Initialize mock server in development
if (process.env.NODE_ENV === "development") {
  const mockServer = new MockRealTimeServer();
  mockServer.start();
}

export default RealTimeService;

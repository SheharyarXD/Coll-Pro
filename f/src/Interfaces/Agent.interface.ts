export interface Agent {
  id: string;
  name: string;
  ext?: string;
}
export interface AgentStatus extends Agent {
  status: "available" | "on_call" | "busy" | "offline";
  callsHandled: number;
  totalTalkTime: number;
  lastActivity: Date;
  currentCall?: {
    duration: number;
    contact: string;
    disposition?: string;
  };
}

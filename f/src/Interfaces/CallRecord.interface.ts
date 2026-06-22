export interface CallRecord {
  id: string;
  phoneNumber: string;
  callType: "outbound" | "inbound";
  startTime: string;
  endTime: string;
  duration: number; // in seconds
  status: "completed" | "missed" | "busy" | "no-answer" | "failed";
  callerName: string;
  agent: string;
  remark?: string;
  disposition?: string;
  recordingUrl?: string;
  campaignId?: string;
}

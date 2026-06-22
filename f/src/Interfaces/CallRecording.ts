
export interface CallRecording {
  account: any;
  priority: string;
  id: string;
  phoneNumber: string;
  callType: "inbound" | "outbound" | "internal" | string;
  startTime: string;
  endTime: string;
  duration: number;
  agent: string;
  callerName: string;
  status:
    | "completed"
    | "failed"
    | "missed"
    | "abandoned"
    | "transferred"
    | string;
  disposition?: string;
  remark?: string;
  campaignId?: string;
  // Add grading properties
  qualityScore?: number;
  isStarred?: boolean;
  grading?: CallGrade;
}
// Add CallGrade interface
interface CallGrade {
  criteria: {
    greetingsAndFarewells: number; // 20%
    ethicsAndListening: number; // 15%
    callStatus: number; // 15%
    debtNotification: number; // 15%
    argument: number; // 15%
    demands: number; // 10%
    resultsAndPaymentMethods: number; // 10%
  };
  totalScore: number;
  result: string;
  remark: string;
  gradedBy?: string;
  gradedAt?: string;
}
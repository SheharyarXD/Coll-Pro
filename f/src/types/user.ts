export type UserRole =
  | "director"
  | "manager"
  | "team_leader"
  | "collector"
  | "auditor"
  | "supervisor";
export type UserLiveStatus = "Available" | "On Call" | "Break" | "Offline";

export interface User {
  id: string;
  name: string;
  role: string;
  role_slug: string;
  roleId: string;
  avatar: string;
  liveStatus: UserLiveStatus;
  callsToday: number;
  callsThisWeek: number;
  callSuccessRate: number;
  avgCallDuration: number;
  targetAchievement: number;
  amountCollected: number;
  inboundCallLimit?: number;
  outboundCallLimit?: number;
  address?: string;
  district?: string;
  region?: string;
  callsMade: number;
  ptpRate: number;
  lastLogin: string; // Keeping this for now, but it might be replaced by a more specific 'lastActivity' or similar
  ext: string; // Extension number
  status: "active" | "block"; // Existing status for active/blocked users
  staffNo: string;
  icNumber: string;
  dateOfBirth: Date | undefined;
  emergencyContactName: string;
  emergencyContactNumber: string;
  gender: string;
  departmentId: string;
  //  **Add these new KPI fields**
  kpi_0_30: number;
  kpi_31_60: number;
  kpi_61_90: number;
  officerType: string;
  designation: string;
  legalCode: string;
  contact: string;
  accessLevel: string;
  login: string;
  password?: string; // Made optional as it shouldn't be sent to frontend usually
  permissions?: string[];
  level?: string;
  client?: string[];
  branchId: string; // Added branch field
  managerIds: string[];
  subordinateIds: string[];
  activeTasks?: number; // Number of active field visit tasks (for field agents)
}

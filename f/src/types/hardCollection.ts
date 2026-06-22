// Hard Collection Types
export interface CaseStatus {
  id: number;
  code: string;
  description: string;
  color: string;
}

export interface CollectionRemark {
  id: string;
  caseId: string;
  remark: string;
  addedBy: string;
  addedDate: string;
  category:
    | "general"
    | "payment"
    | "contact"
    | "legal"
    | "field_visit"
    | "system";
  priority: "low" | "medium" | "high";
}

export interface CaseProduct {
  id: string;
  productName: string;
  productType:
    | "loan"
    | "credit_card"
    | "mortgage"
    | "personal_loan"
    | "auto_loan"
    | "other";
  amount: number;
  addedDate: string;
  addedBy: string;
}

export interface HardCollectionCase {
  id: string;
  debtorName: string;
  debtorId: string;
  accountNumber: string;
  accountId?: number;
  originalAmount: number;
  currentBalance: number;
  daysPastDue: number;
  lastPaymentDate: string;
  collectionStage:
    | "pre_legal"
    | "legal_notice"
    | "legal_action"
    | "judgment"
    | "enforcement";
  assignedCollector: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: {
    id: number;
    code: string;
    description: string;
    color: string;
  };
  nextAction: string;
  nextActionDate: string;
  contactAttempts: number;
  lastContactDate: string;
  notes: string;
  remarks?: CollectionRemark[];
  products?: CaseProduct[];
  createdDate: string;
  updatedDate: string;
  fieldVisitPhone?: string;
  debtorPhone?: string;
  debtorEmail?: string;
  debtorAddress?: string;
  region?: string;
  district?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  fieldVisitScheduled?: boolean;
  fieldVisitDate?: string;
  fieldVisitNotes?: string;
  tags?: string[];
  paymentHistory?: Array<{
    id: string;
    amount: number;
    date: string;
    method: string;
    reference: string;
  }>;
  legalStatus?: string;
  legalNotes?: string;
  interestRate?: number;
  penaltyAmount?: number;
  totalAmountDue?: number;
  alternativeContacts?: Array<{
    name: string;
    phone?: string;
    email?: string;
    relationship: string;
  }>;
  timeline?: Array<{
    action: string;
    description: string;
    timestamp: string;
    user?: string;
  }>;
}

export interface CollectionMetrics {
  totalCases: number;
  totalAmount: number;
  recoveredAmount: number;
  recoveryRate: number;
  averageDaysToResolve: number;
  activeCases: number;
  settledCases: number;
  legalCases: number;
}

export interface PhoneCall {
  id: string;
  caseId: string;
  debtorName: string;
  debtorPhone: string;
  callType: "outbound" | "inbound";
  status: "active" | "completed" | "missed" | "failed" | "queued" | "ringing";
  startTime: string;
  endTime?: string;
  duration?: number;
  agent: string;
  agentExtension: string;
  callResult?:
    | "answered"
    | "no_answer"
    | "busy"
    | "invalid_number"
    | "voicemail";
  debtorResponse?:
    | "cooperative"
    | "hostile"
    | "promised_payment"
    | "disputed"
    | "unavailable";
  notes?: string;
  recordingUrl?: string;
  transferredTo?: string;
  holdTime?: number;
  priority: "low" | "medium" | "high" | "urgent";
  debtorDetails?: {
    address?: string;
    email?: string;
    alternativePhone?: string;
    [key: string]: any;
  };
  canScheduleFieldVisit?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  extension: string;
  status: "available" | "busy" | "on_call" | "break" | "offline";
  currentCall?: string;
  callsToday: number;
  callsAnswered: number;
  avgCallDuration: number;
  totalTalkTime: number;
  lastActivity: string;
}

export interface CallQueue {
  id: string;
  name: string;
  description: string;
  waitingCalls: number;
  avgWaitTime: number;
  maxWaitTime: number;
  assignedAgents: string[];
  priority: number;
  status: "active" | "paused" | "disabled";
}

export interface CallMetrics {
  totalCalls: number;
  activeCalls: number;
  completedCalls: number;
  missedCalls: number;
  avgCallDuration: number;
  avgWaitTime: number;
  answerRate: number;
  abandonRate: number;
  totalTalkTime: number;
  peakHour: string;
}

// Field Visit Types
export interface FieldAgent {
  id: number;
  userId?: number;
  name: string;
  phone?: string;
  email: string;
  status: "active" | "on_visit" | "break" | "offline";
  liveStatus?: string;
  currentLocation?: {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: string;
  };
  assignedTasks?: number;
  activeTasks?: number; // Number of active field visit tasks
  completedTasks: number;
  successRate: number;
  averageVisitTime?: number;
  totalDistance?: number;
  lastActivity: string;
  deviceInfo?: {
    deviceId: string;
    appVersion: string;
    batteryLevel: number;
    networkStatus: "online" | "offline" | "poor";
  };
}

export interface FieldVisitTask {
  id: number;
  caseId: string;
  debtorName: string;
  debtorPhone: string;
  debtorAddress: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  priority: "low" | "medium" | "high" | "urgent";
  status:
    | "pending"
    | "assigned"
    | "in_progress"
    | "completed"
    | "failed"
    | "cancelled";
  assignedAgentId?: number;
  assignedAgent?: string;
  assignedDate?: string;
  scheduledDate: string;
  scheduledTime: string;
  visitType: "collection" | "verification" | "legal_notice" | "asset_check";
  instructions: string;
  expectedAmount?: number;
  actualAmountCollected?: number;
  createdBy: string;
  createdDate: string;
  updatedDate: string;
  estimatedDuration: number;
  visitHistory: FieldVisitReport[];
}

export interface FieldVisitReport {
  id: number;
  taskId: number;
  agentId: number;
  visitDate: string;
  visitTime: string;
  arrivalTime: string;
  departureTime: string;
  duration: number;
  visitResult:
    | "successful"
    | "debtor_not_found"
    | "refused_to_meet"
    | "partial_payment"
    | "promise_to_pay"
    | "dispute"
    | "other";
  debtorResponse: "cooperative" | "hostile" | "neutral" | "unavailable";
  paymentReceived?: number;
  paymentMethod?: "cash" | "bank_transfer" | "check" | "mobile_payment";
  paymentReference?: string;
  promiseAmount?: number;
  promiseDate?: string;
  nextVisitRequired: boolean;
  nextVisitDate?: string;
  remarks: string;
  photos: FieldVisitPhoto[];
  documents: FieldVisitDocument[];
  gpsLocation: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  signature?: string;
  witnessName?: string;
  witnessPhone?: string;
  createdAt: string;
  syncedAt?: string;
  reviewStatus: "pending" | "approved" | "rejected";
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface FieldVisitPhoto {
  id: string;
  filename: string;
  description: string;
  timestamp: string;
  gpsLocation?: {
    latitude: number;
    longitude: number;
  };
  thumbnailUrl: string;
  fullUrl: string;
  fileSize: number;
  uploadStatus: "pending" | "uploading" | "uploaded" | "failed";
}

export interface FieldVisitDocument {
  id: string;
  filename: string;
  documentType:
    | "legal_notice"
    | "payment_receipt"
    | "agreement"
    | "id_copy"
    | "other";
  description: string;
  timestamp: string;
  fileUrl: string;
  fileSize: number;
  uploadStatus: "pending" | "uploading" | "uploaded" | "failed";
}

export interface FieldVisitMetrics {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  successRate: number;
  averageVisitTime: number;
  totalPaymentsCollected: number;
  totalAmountCollected: number;
  activeAgents: number;
  averageResponseTime: number;
  todayVisits: number;
}

// Form Types
export interface MakeCallForm {
  phoneNumber: string;
  caseId: string;
  debtorName: string;
  priority: "low" | "medium" | "high" | "urgent";
  notes: string;
}

export interface FieldTaskFormData extends Partial<FieldVisitTask> {
  priority: "low" | "medium" | "high" | "urgent";
  visitType: "collection" | "verification" | "legal_notice" | "asset_check";
  scheduledDate: string;
  scheduledTime: string;
  estimatedDuration: number;
}

// Filter Types
export interface CaseFilters {
  searchTerm: string;
  statusFilter: string;
  priorityFilter: string;
  stageFilter: string;
  collectorFilter: string;
  assignedAgent?: string;
  dateFrom?: string;
  dateTo?: string;
  amountFrom?: number;
  amountTo?: number;
  tags?: string[];
  region?: string;
  district?: string;
}

export interface CallFilters {
  callStatusFilter: string;
  agentFilter: string;
  callTypeFilter: string;
}

export interface FieldFilters {
  fieldSearchTerm: string;
  fieldStatusFilter: string;
  fieldAgentFilter: string;
  fieldPriorityFilter: string;
  fieldDateFilter: string;
}

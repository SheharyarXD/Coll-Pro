// Enhanced Debt Collection Types for Advanced Features
import { z } from "zod";

// PINFL-based Debtor Management
export const DebtorSchema = z.object({
  id: z.string().uuid(),
  pinfl: z.string().length(14).regex(/^\d+$/, "PINFL must be 14 digits"),
  fullName: z.string().min(1).max(255),
  birthDate: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  address: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  postalCode: z.string().optional(),

  // Geo-filtering
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),

  // Compliance
  consentCalls: z.boolean().default(false),
  consentSms: z.boolean().default(false),
  consentDate: z.string().datetime().optional(),

  // AI Scoring
  riskScore: z.number().min(0).max(100).default(50),
  priorityScore: z.number().min(0).max(100).default(50),

  status: z
    .enum(["active", "inactive", "deceased", "disputed"])
    .default("active"),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Debtor = z.infer<typeof DebtorSchema>;

// Multi-phone Support
export const DebtorPhoneSchema = z.object({
  id: z.string().uuid(),
  debtorId: z.string().uuid(),
  phoneNumber: z.string().min(1).max(20),
  phoneType: z.enum(["mobile", "work", "home", "relative", "emergency"]),
  priority: z.number().min(1).max(10).default(1), // 1 = highest priority
  isVerified: z.boolean().default(false),
  isActive: z.boolean().default(true),
  lastCalledAt: z.string().datetime().optional(),
  callAttempts: z.number().min(0).default(0),
  successRate: z.number().min(0).max(100).default(0),
  notes: z.string().optional(),
  contactPerson: z.string().optional(), // For relative/emergency contacts
  relationship: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type DebtorPhone = z.infer<typeof DebtorPhoneSchema>;

// Campaign Configuration with Dynamic Scheduling
export const CampaignSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  campaignType: z
    .enum(["manual", "predictive", "progressive", "preview"])
    .default("manual"),

  // Dynamic calling schedule
  timezone: z.string().default("Asia/Tashkent"),
  callWindowStart: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
    .default("09:00:00"),
  callWindowEnd: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
    .default("20:00:00"),
  allowedDays: z.array(z.number().min(0).max(6)).default([1, 2, 3, 4, 5, 6]), // 0=Sunday

  // Retry logic
  maxAttempts: z.number().min(1).max(10).default(3),
  retryIntervalMinutes: z.number().min(1).default(60),
  retryEscalationFactor: z.number().min(1).default(1.5),

  // Dialer settings
  dialRatio: z.number().min(1).max(5).default(1.2),
  maxConcurrentCalls: z.number().min(1).max(100).default(10),
  answerMachineDetection: z.boolean().default(true),

  // Targeting filters
  minAmount: z.number().optional(),
  maxAmount: z.number().optional(),
  targetRegions: z.array(z.string()).optional(),
  targetCollectionStages: z.array(z.string()).optional(),
  targetPriorities: z.array(z.string()).optional(),

  status: z
    .enum(["draft", "active", "paused", "completed", "cancelled"])
    .default("draft"),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),

  createdBy: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Campaign = z.infer<typeof CampaignSchema>;

// Enhanced Call Record with Disposition Tracking
export const CallRecordSchema = z.object({
  id: z.string().uuid(),
  campaignId: z.string().uuid().optional(),
  debtorId: z.string().uuid(),
  contractId: z.string().uuid().optional(),
  phoneId: z.string().uuid().optional(),

  phoneNumber: z.string().min(1).max(20),
  callDirection: z.enum(["inbound", "outbound"]).default("outbound"),

  // Agent information
  agentId: z.string().uuid(),
  agentExtension: z.string().optional(),

  // Call timing
  initiatedAt: z.string().datetime(),
  connectedAt: z.string().datetime().optional(),
  endedAt: z.string().datetime().optional(),
  durationSeconds: z.number().min(0).optional(),
  talkTimeSeconds: z.number().min(0).optional(),
  holdTimeSeconds: z.number().min(0).default(0),

  // Call outcome
  callResult: z
    .enum([
      "answered",
      "no_answer",
      "busy",
      "invalid_number",
      "voicemail",
      "failed",
      "abandoned",
    ])
    .optional(),

  // Call disposition (operator selected)
  dispositionCode: z
    .enum([
      "payment_made",
      "promise_to_pay",
      "callback_requested",
      "dispute_raised",
      "wrong_number",
      "not_interested",
      "do_not_call",
      "deceased",
      "payment_arrangement",
      "partial_payment",
      "full_payment",
      "legal_threat",
      "harassment_claim",
      "bankruptcy",
      "hardship",
      "contact_later",
    ])
    .optional(),

  // Promise to Pay tracking
  promiseAmount: z.number().min(0).optional(),
  promiseDate: z.string().optional(),
  promiseNotes: z.string().optional(),

  // Payment information
  paymentAmount: z.number().min(0).optional(),
  paymentMethod: z.string().optional(),
  paymentReference: z.string().optional(),
  paymentConfirmed: z.boolean().default(false),

  // Call quality metrics
  callQualityScore: z.number().min(1).max(5).optional(),
  audioQuality: z.number().min(1).max(100).optional(),
  connectionQuality: z.number().min(1).max(100).optional(),

  // Recording and compliance
  recordingUrl: z.string().optional(),
  recordingDuration: z.number().min(0).optional(),
  consentRecorded: z.boolean().default(false),
  complianceNotes: z.string().optional(),

  // Notes and follow-up
  agentNotes: z.string().optional(),
  nextAction: z.string().optional(),
  nextActionDate: z.string().datetime().optional(),
  callbackRequested: z.boolean().default(false),
  callbackDate: z.string().datetime().optional(),

  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type CallRecord = z.infer<typeof CallRecordSchema>;

// Call Queue with AI Prioritization
export const CallQueueItemSchema = z.object({
  id: z.string().uuid(),
  debtorId: z.string().uuid(),
  campaignId: z.string().uuid().optional(),
  phoneId: z.string().uuid().optional(),

  // AI-driven priority
  priorityScore: z.number().min(0).max(100).default(50),
  predictionScore: z.number().min(0).max(1).optional(), // ML model prediction

  // Scheduling
  scheduledAt: z.string().datetime(),
  attemptsMade: z.number().min(0).default(0),
  lastAttemptAt: z.string().datetime().optional(),
  nextRetryAt: z.string().datetime().optional(),

  status: z
    .enum([
      "pending",
      "calling",
      "completed",
      "failed",
      "cancelled",
      "blacklisted",
    ])
    .default("pending"),

  // Assignment
  assignedAgentId: z.string().uuid().optional(),
  assignedAt: z.string().datetime().optional(),

  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type CallQueueItem = z.infer<typeof CallQueueItemSchema>;

// Real-time Payment Update
export const PaymentUpdateSchema = z.object({
  id: z.string().uuid(),
  debtorId: z.string().uuid(),
  contractId: z.string().uuid().optional(),

  paymentAmount: z.number().min(0),
  paymentDate: z.string(),
  paymentMethod: z.string().optional(),
  paymentReference: z.string().optional(),

  // Core banking system sync
  coreSystemId: z.string().optional(),
  syncStatus: z
    .enum(["pending", "synced", "failed", "manual"])
    .default("pending"),
  syncTimestamp: z.string().datetime().optional(),

  // Balance updates
  previousBalance: z.number().optional(),
  newBalance: z.number().optional(),

  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type PaymentUpdate = z.infer<typeof PaymentUpdateSchema>;

// Enhanced Agent with Performance Tracking
export const AgentSchema = z.object({
  id: z.string().uuid(),
  username: z.string().min(1).max(100),
  fullName: z.string().min(1).max(255),
  email: z.string().email(),
  phone: z.string().optional(),
  extension: z.string().optional(),

  role: z.enum(["agent", "supervisor", "manager", "admin"]).default("agent"),

  // Skills and capabilities
  languages: z.array(z.string()).default(["uz", "ru"]),
  maxConcurrentCalls: z.number().min(1).default(1),
  canMakeOutbound: z.boolean().default(true),
  canReceiveInbound: z.boolean().default(true),

  // Performance tracking
  callsToday: z.number().min(0).default(0),
  callsAnswered: z.number().min(0).default(0),
  totalTalkTime: z.number().min(0).default(0), // in seconds
  avgCallDuration: z.number().min(0).default(0),

  currentStatus: z
    .enum(["available", "busy", "on_call", "break", "offline", "training"])
    .default("offline"),
  lastActivity: z.string().datetime().optional(),

  isActive: z.boolean().default(true),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Agent = z.infer<typeof AgentSchema>;

// Blacklist Management
export const BlacklistEntrySchema = z.object({
  id: z.string().uuid(),
  debtorId: z.string().uuid().optional(),
  phoneNumber: z.string().optional(),
  pinfl: z.string().optional(),
  blacklistType: z.enum([
    "do_not_call",
    "disputed",
    "legal_restriction",
    "deceased",
    "fraud",
  ]),
  reason: z.string().min(1),
  addedBy: z.string().uuid(),
  addedAt: z.string().datetime(),
  expiresAt: z.string().datetime().optional(),
  isActive: z.boolean().default(true),
});

export type BlacklistEntry = z.infer<typeof BlacklistEntrySchema>;

// Call Disposition Options
export const CALL_DISPOSITIONS = [
  {
    code: "payment_made",
    label: "Payment Made",
    category: "success",
    requiresAmount: true,
  },
  {
    code: "promise_to_pay",
    label: "Promise to Pay",
    category: "promise",
    requiresDate: true,
    requiresAmount: true,
  },
  {
    code: "callback_requested",
    label: "Callback Requested",
    category: "callback",
    requiresDate: true,
  },
  {
    code: "dispute_raised",
    label: "Dispute Raised",
    category: "dispute",
    requiresNotes: true,
  },
  { code: "wrong_number", label: "Wrong Number", category: "invalid" },
  { code: "not_interested", label: "Not Interested", category: "refusal" },
  { code: "do_not_call", label: "Do Not Call", category: "restriction" },
  { code: "deceased", label: "Deceased", category: "restriction" },
  {
    code: "payment_arrangement",
    label: "Payment Arrangement",
    category: "arrangement",
    requiresNotes: true,
  },
  {
    code: "partial_payment",
    label: "Partial Payment",
    category: "success",
    requiresAmount: true,
  },
  {
    code: "full_payment",
    label: "Full Payment",
    category: "success",
    requiresAmount: true,
  },
  {
    code: "legal_threat",
    label: "Legal Threat",
    category: "escalation",
    requiresNotes: true,
  },
  {
    code: "harassment_claim",
    label: "Harassment Claim",
    category: "complaint",
    requiresNotes: true,
  },
  {
    code: "bankruptcy",
    label: "Bankruptcy",
    category: "restriction",
    requiresNotes: true,
  },
  {
    code: "hardship",
    label: "Financial Hardship",
    category: "hardship",
    requiresNotes: true,
  },
  {
    code: "contact_later",
    label: "Contact Later",
    category: "callback",
    requiresDate: true,
  },
] as const;

// Analytics and Reporting Types
export interface CallAnalytics {
  totalCalls: number;
  connectedCalls: number;
  connectionRate: number;
  averageTalkTime: number;
  totalTalkTime: number;
  dispositionBreakdown: Record<string, number>;
  promisesToPay: {
    count: number;
    totalAmount: number;
    averageAmount: number;
  };
  paymentsCollected: {
    count: number;
    totalAmount: number;
    averageAmount: number;
  };
}

export interface AgentPerformance {
  agentId: string;
  agentName: string;
  callsHandled: number;
  talkTime: number;
  averageCallDuration: number;
  connectionRate: number;
  dispositionBreakdown: Record<string, number>;
  paymentsCollected: number;
  promisesToPay: number;
  customerSatisfactionScore?: number;
}

export interface CampaignMetrics {
  campaignId: string;
  campaignName: string;
  totalContacts: number;
  contactsAttempted: number;
  contactsReached: number;
  reachRate: number;
  totalPayments: number;
  totalPromises: number;
  roi: number; // Return on Investment
  costPerContact: number;
  averageHandlingTime: number;
}

// AI and Automation Types
export interface CallPrediction {
  debtorId: string;
  phoneId: string;
  successProbability: number; // 0-1
  bestTimeToCall: string; // ISO datetime
  recommendedApproach: string;
  riskFactors: string[];
  confidenceScore: number; // 0-1
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: {
    event: string;
    conditions: Record<string, any>;
  };
  actions: Array<{
    type: string;
    parameters: Record<string, any>;
  }>;
  isActive: boolean;
  priority: number;
}

// Speech Analytics Types
export interface CallTranscription {
  callId: string;
  transcript: string;
  confidence: number;
  language: string;
  keywords: string[];
  sentiment: "positive" | "neutral" | "negative";
  sentimentScore: number; // -1 to 1
  complianceFlags: string[];
  qualityScore: number; // 0-100
}

// Compliance and Audit Types
export interface ComplianceCheck {
  callId: string;
  checkType: string;
  result: "pass" | "fail" | "warning";
  details: string;
  timestamp: string;
  reviewRequired: boolean;
}

export interface AuditTrail {
  id: string;
  tableName: string;
  recordId: string;
  action: "INSERT" | "UPDATE" | "DELETE";
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  changedBy: string;
  changedAt: string;
  ipAddress?: string;
  userAgent?: string;
  reason?: string;
}

// Export validation functions
export const validateDebtor = (data: unknown): Debtor =>
  DebtorSchema.parse(data);
export const validateDebtorPhone = (data: unknown): DebtorPhone =>
  DebtorPhoneSchema.parse(data);
export const validateCampaign = (data: unknown): Campaign =>
  CampaignSchema.parse(data);
export const validateCallRecord = (data: unknown): CallRecord =>
  CallRecordSchema.parse(data);
export const validateAgent = (data: unknown): Agent => AgentSchema.parse(data);

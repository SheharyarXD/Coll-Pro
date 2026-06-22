// Application Constants

export const APP_NAME = "Coll Pro";
export const APP_VERSION = "1.0.0";
export const API_URL = import.meta.env.VITE_API_BASE_URL;

// API Constants
export const API_ENDPOINTS = {

  //               Departments
  DEPARTMENTS: `${API_URL}/departments`,
  SCHEDULE: `${API_URL}/schedules`,


  CASE_PAYMENTS: (caseId: number) => `/cases/${caseId}/payments`,
  APPROVE_PAYMENT: (paymentId: number) =>
    `/payments/${paymentId}/approve`,
  REJECT_PAYMENT: (paymentId: number) =>
    `/payments/${paymentId}/reject`,

  AUDIT_LOGS:`${API_URL}/audit-logs`,

  SCRIPTS:`${API_URL}/admin/scripts`,


//                 Credentials

CREDENTIAL:`${API_URL}/credentials`,

      //           Notifications
  ALL_NOTIFICATIONS: `${API_URL}/notifications`,
  CREATE_NOTIFICATIONS: `${API_URL}/notifications`,
  MARK_READ: (id: string) => `${API_URL}/notifications/${id}/mark-read`,
  CLEAR_NOTIFICATION: (id: string) => `${API_URL}/notifications/${id}/clear`,
  CLEAR_ALL_NOTIFICATIONS: `${API_URL}/notifications/clear-all`,


  // Authentication
  LOGIN: `${API_URL}/auth/login`,
  LOGOUT: `${API_URL}/auth/logout`,
  REFRESH_TOKEN: `${API_URL}/auth/refresh`,

 //  SMS
  SEND_BULK_SMS: `${API_URL}/sms/send`,
  SINGLE_SMS: `${API_URL}/sms/send-single`,
  SMS_REPORT:`${API_URL}/sms/report`,

  // Users
  USERS: `${API_URL}/users`,
  CLIENTS: `${API_URL}/clients`,
  USER_PROFILE: `${API_URL}/users/profile`,
  USER_ROLES: `${API_URL}/users/roles`,
  AGENTS: `${API_URL}/agents/`,
  FIELD_AGENT_APPROVALS: `${API_URL}/users/field-agents`,
  FIELD_AGENT_APPROVAL: (id: number | string) => `${API_URL}/users/field-agents/${id}/approval`,
  
  // Keywords
  KEYWORDS: `${API_URL}/keywords`,

  // Status
  STATUS: `${API_URL}/status`,

  // Modules
  MODULES: `${API_URL}/modules`,

  // Debtors
  DEBTORS: `${API_URL}/debtors`,
  DEBTOR_SEARCH: `${API_URL}/debtors/search`,
  DEBTOR_ADVANCED_SEARCH: `${API_URL}/debtors/advanced-search`,

  // Calls
  CALLS: `${API_URL}/calls`,
  CALL_HISTORY: `${API_URL}/calls/history`,
  CALL_RECORDINGS: `${API_URL}/calls/recordings`,
  CALL_RECORD: `${API_URL}/call-records`,
  CALL_GRADING: `${API_URL}/call-grading`,

  // Payments
  PAYMENTS: `${API_URL}/payments`,
  PAYMENT_HISTORY: `${API_URL}/payments/history`,
  PAYMENT_PLANS: `${API_URL}/payments/plans`,

  // Notes
  NOTES: `${API_URL}/notes`,

  // Cases
  CASES: `${API_URL}/cases`,
  CASE_STATUSES: `${API_URL}/cases/statuses`,
  CASES_BULK_LIST: `${API_URL}/cases/bulk/list`,

  // Field Visits
  FIELD_VISIT_TASKS: `${API_URL}/field-visit/tasks`,
  FIELD_VISIT_REPORTS: `${API_URL}/field-visit/reports`,
  // Field agents are users with role level = 4
  AGENTS_BY_TYPE: (type: string) => `${API_URL}/agents?type=${type}`,
  FIELD_VISIT_METRICS: `${API_URL}/field-visit/metrics`,
  FIELD_VISIT_TASK_ATTACHMENTS: (taskId: number) => `${API_URL}/field-visit/tasks/${taskId}/attachments`,
  FIELD_VISIT_ATTACHMENT_DOWNLOAD: (attachmentId: number) => `${API_URL}/field-visit/attachments/${attachmentId}/download`,
  FIELD_VISIT_ATTACHMENT_DELETE: (attachmentId: number) => `${API_URL}/field-visit/attachments/${attachmentId}`,

  // Contact Numbers
  CONTACT_NUMBER: `${API_URL}/contact-numbers`,

  //Promise Payments
  PROMISE_PAYMENTS: `${API_URL}/promise-payments`,

  //Payment Methods
  PAYMENT_METHOD: `${API_URL}/payment-method`,

  //Payment Methods
  SKIP_TRACE: `${API_URL}/skip-trace`,
  // Reports
  REPORTS: `${API_URL}/reports`,
  REPORT_GENERATE: `${API_URL}/reports/generate`,
  REPORTS_RECOVERY_SUMMARY: `${API_URL}/reports/recovery-summary`,
  REPORTS_CREDIT_ANALYTICS: `${API_URL}/reports/credit-analytics`,
  REPORTS_TEAM_PERFORMANCE: `${API_URL}/reports/team-performance`,
  REPORTS_ATTENDANCE: `${API_URL}/reports/attendance`,

  // Settings
  SETTINGS: `${API_URL}/settings`,
  SMS_SETTINGS: `${API_URL}/settings/sms`,
  DIALER_SETTINGS: `${API_URL}/settings/dialer`,

  // Messages
  MESSAGES: `${API_URL}/messages`,
  MESSAGE_SEND: `${API_URL}/messages/send`,

  // System
  SYSTEM_LOGS: `${API_URL}/system/logs`,
  SYSTEM_HEALTH: `${API_URL}/system/health`,
  MAINTENANCE: `${API_URL}/maintenance`,

  // file
  UPLOAD_FILE_CHUNK: `${API_URL}/files/upload-chunk`,
  UPLOAD_FILE_COMPLETE: `${API_URL}/files/complete-upload`,
  UPLOAD_FILE: `${API_URL}/files/upload`,
  FILE_DOWNLOAD: `${API_URL}/files/file/download`,
  FILE_STREAM: `${API_URL}/files/file/stream`,

  // Contract Documents
  CONTRACT_DOCUMENTS: `${API_URL}/contract-documents`,
  // batch
  BATCH_IMPORT: `${API_URL}/batches/import`,
  BATCH: `${API_URL}/batches`,
  ACCOUNT: `${API_URL}/accounts`,
  ACCOUNT_SEARCH: `${API_URL}/accounts/all/account`,
  EXPORT_DATA: `${API_URL}/accounts/export/data`,

  PERMISSION: `${API_URL}/permissions`,
  ROLE: `${API_URL}/roles`,

  DASHBOARD: `${API_URL}/dashboard`,

  CAMPAIGN: `${API_URL}/campaigns`,
  VICIDIAL_RECYCLE_CAMPAIGN: `${API_URL}/vici-dial/recycle-campaign`,
  ASSIGN_CAMPAIGN_AGENT: (campaignId: number) => `${API_URL}/campaigns/${campaignId}/assign-campaign-agent`,
  SMS_CONNECTION: `${API_URL}/sms-connection`,
  SMS_TEMPLATE: `${API_URL}/sms-templates`,
  BRANCH: `${API_URL}/branches`,
  BUSINESS_SETTING: `${API_URL}/business-settings`,
  BULK_UPDATE_BUSINESS_SETTING: `${API_URL}/business-settings/bulk-add-update`,
  IVR_SETTING: `${API_URL}/ivr/setting`,
  IVR_MENU: `${API_URL}/ivr/menu`,
  IVR_FILE: `${API_URL}/ivr/file`,
  IVR_VOICE_TEMPLATE: `${API_URL}/ivr/voice-template`,
} as const;

// User Roles
export const USER_ROLES = {
  DIRECTOR: "director",
  MANAGER: "manager",
  TEAM_LEADER: "team_leader",
  COLLECTOR: "collector",
  AUDITOR: "auditor",
} as const;

// User Status
export const USER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
} as const;

// Call Status
export const CALL_STATUS = {
  CONNECTED: "connected",
  BUSY: "busy",
  NO_ANSWER: "no_answer",
  FAILED: "failed",
  COMPLETED: "completed",
  IN_PROGRESS: "in_progress",
} as const;

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: "pending",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const;

// Priority Levels
export const PRIORITY_LEVELS = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} as const;

// Message Types
export const MESSAGE_TYPES = {
  INFO: "info",
  WARNING: "warning",
  ERROR: "error",
  SUCCESS: "success",
} as const;

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: "MMM dd, yyyy",
  INPUT: "yyyy-MM-dd",
  DATETIME: "MMM dd, yyyy HH:mm",
  TIME: "HH:mm",
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  MAX_PAGE_SIZE: 100,
} as const;

// File Upload
export const FILE_UPLOAD = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ["image/*", "application/pdf", "text/csv", "application/json"],
  MAX_FILES: 5,
} as const;

// Validation Rules
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  USERNAME_MIN_LENGTH: 3,
  PHONE_REGEX: /^[+]?[\d\s\-()]{10,15}$/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  USER_TOKEN: "user_token",
  USER_PROFILE: "user_profile",
  LANGUAGE: "language",
  THEME: "theme",
  SETTINGS: "settings",
} as const;

// Route Paths
export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  DEBTOR_SEARCH: "/debtor-search-view",
  DEBTOR_DETAILS: "/debtor-details",
  MESSAGES: "/messages-view",
  SETTINGS: "/settings",
  USERS: "/users-page",
  REPORTS: "/reports-overview",
  MAINTENANCE: "/maintenance",
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Network error occurred. Please try again.",
  UNAUTHORIZED: "You are not authorized to perform this action.",
  VALIDATION_ERROR: "Please check your input and try again.",
  SERVER_ERROR: "Server error occurred. Please try again later.",
  NOT_FOUND: "The requested resource was not found.",
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  SAVED: "Data saved successfully.",
  UPDATED: "Data updated successfully.",
  DELETED: "Data deleted successfully.",
  SENT: "Message sent successfully.",
  IMPORTED: "Data imported successfully.",
  EXPORTED: "Data exported successfully.",
} as const;

// Field Visit Status Constants
export const FIELD_VISIT_STATUS = {
  PENDING: "pending",
  ASSIGNED: "assigned",
  SCHEDULED: "scheduled",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  FAILED: "failed",
} as const;

export type FieldVisitStatus = typeof FIELD_VISIT_STATUS[keyof typeof FIELD_VISIT_STATUS];

// Field Visit Status Configurations for UI
export const FIELD_VISIT_STATUS_CONFIG = [
  {
    key: FIELD_VISIT_STATUS.COMPLETED,
    translationKey: "fieldVisitAnalytics.completed",
    iconName: "CheckCircle",
    className: "text-green-600",
  },
  {
    key: FIELD_VISIT_STATUS.IN_PROGRESS,
    translationKey: "fieldVisitAnalytics.inProgress",
    iconName: "AlertCircle",
    className: "text-blue-600",
  },
  {
    key: FIELD_VISIT_STATUS.SCHEDULED,
    translationKey: "fieldVisitAnalytics.scheduled",
    iconName: "Clock",
    className: "text-yellow-600",
  },
  {
    key: FIELD_VISIT_STATUS.ASSIGNED,
    translationKey: "hardCollection.filters.status.assigned",
    iconName: "UserCheck",
    className: "text-purple-600",
  },
  {
    key: FIELD_VISIT_STATUS.PENDING,
    translationKey: "hardCollection.filters.status.pending",
    iconName: "Clock",
    className: "text-orange-600",
  },
  {
    key: FIELD_VISIT_STATUS.CANCELLED,
    translationKey: "fieldVisitAnalytics.cancelled",
    iconName: "XCircle",
    className: "text-red-600",
  },
] as const;

// Priority Constants
export const PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} as const;

export type Priority = typeof PRIORITY[keyof typeof PRIORITY];
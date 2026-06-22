// Legal Document Management Types
export interface LegalDocument {
  id: string;
  caseId: string;
  debtorId: string;
  title: string;
  description?: string;

  // Document Classification
  type: DocumentType;
  category: DocumentCategory;
  priority: Priority;

  // File Information
  fileName: string;
  originalFileName: string;
  fileType: FileType;
  fileSize: number;
  filePath: string;
  mimeType: string;

  // Content & Versioning
  content?: string; // For text-based documents
  version: string;
  isLatestVersion: boolean;
  parentDocumentId?: string; // For version tracking

  // Status & Workflow
  status: DocumentStatus;
  workflowStage: WorkflowStage;

  // Access Control
  accessLevel: AccessLevel;
  allowedRoles: UserRole[];
  isConfidential: boolean;

  // Metadata
  tags: string[];
  keywords: string[];

  // Audit Trail
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  uploadedBy: string;
  uploadedAt: string;

  // Legal Specific
  legalDeadline?: string;
  courtFilingDate?: string;
  expiryDate?: string;
  reminderDate?: string;

  // Relationships
  relatedDocuments: string[]; // Document IDs
  attachments: DocumentAttachment[];

  // Compliance
  retentionPeriod?: number; // in years
  isArchived: boolean;
  archiveDate?: string;

  // Comments & Annotations
  comments: DocumentComment[];
  annotations: DocumentAnnotation[];

  // Digital Signature
  isSigned: boolean;
  signedBy?: string;
  signedAt?: string;
  signatureHash?: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  version: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  content?: string;
  changes: string; // Description of changes
  createdBy: string;
  createdAt: string;
  isActive: boolean;
}

export interface DocumentComment {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  comment: string;
  isInternal: boolean; // Internal comments vs client-visible
  createdAt: string;
  updatedAt?: string;
  parentCommentId?: string; // For threaded comments
}

export interface DocumentAnnotation {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  type: AnnotationType;
  content: string;
  position?: AnnotationPosition; // For PDF annotations
  createdAt: string;
}

export interface DocumentAttachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  type: DocumentType;
  category: DocumentCategory;
  content: string;
  variables: TemplateVariable[];
  isActive: boolean;
  accessLevel: AccessLevel;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  tags: string[];
}

export interface TemplateVariable {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "currency" | "boolean";
  required: boolean;
  defaultValue?: string;
  description?: string;
}

export interface DebtorCase {
  id: string;
  caseNumber: string;

  // Debtor Information
  debtorId: string;
  debtorName: string;
  debtorAddress: string;
  debtorPhone?: string;
  debtorEmail?: string;
  debtorType: "individual" | "business";

  // Financial Information
  originalAmount: number;
  currentBalance: number;
  interestRate?: number;
  penaltyAmount?: number;
  totalAmount: number;

  // Contract Information
  contractNumber: string;
  contractDate: string;
  defaultDate: string;
  daysPastDue: number;

  // Legal Process
  legalStage: LegalStage;
  status: CaseStatus;
  priority: Priority;

  // Assignment
  assignedLawyer: string;
  assignedAgent?: string;
  legalFirm?: string;

  // Dates
  createdAt: string;
  updatedAt: string;
  lastContactDate?: string;
  nextActionDate?: string;

  // Financial Tracking
  legalCosts: number;
  recoveredAmount: number;
  collectionCosts: number;

  // Documents
  documents: string[]; // Document IDs
  documentCount: number;

  // Compliance
  regulatoryNotes?: string;
  complianceFlags: string[];
}

export interface DocumentAuditLog {
  id: string;
  documentId: string;
  action: AuditAction;
  userId: string;
  userName: string;
  userRole: UserRole;
  details: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface DocumentReminder {
  id: string;
  documentId: string;
  caseId: string;
  type: ReminderType;
  title: string;
  description: string;
  dueDate: string;
  reminderDate: string;
  isActive: boolean;
  isCompleted: boolean;
  assignedTo: string[];
  createdBy: string;
  createdAt: string;
}

export interface DocumentSearchFilter {
  query?: string;
  type?: DocumentType | "all";
  documentType?: DocumentType;
  category?: DocumentCategory | "all";
  status?: DocumentStatus | "all";
  caseId?: string;
  debtorId?: string;
  assignedLawyer?: string;
  assignedTo?: string;
  createdBy?: string;
  dateFrom?: string;
  dateTo?: string;
  tags?: string[];
  fileType?: FileType;
  priority?: Priority;
  hasDeadline?: boolean;
  isOverdue?: boolean;
  accessLevel?: AccessLevel;
}

export interface DocumentUploadRequest {
  file: File;
  caseId: string;
  debtorId: string;
  title: string;
  description?: string;
  type: DocumentType;
  category: DocumentCategory;
  priority: Priority;
  tags: string[];
  accessLevel: AccessLevel;
  legalDeadline?: string;
  reminderDate?: string;
}

export interface DocumentEditRequest {
  documentId: string;
  content: string;
  changes: string;
  version: string;
}

// Enums and Types
export type DocumentType =
  | "contract"
  | "demand_letter"
  | "final_notice"
  | "court_filing"
  | "court_order"
  | "judgment"
  | "settlement_agreement"
  | "payment_plan"
  | "correspondence"
  | "evidence"
  | "legal_memo"
  | "motion"
  | "brief"
  | "affidavit"
  | "subpoena"
  | "garnishment"
  | "lien"
  | "bankruptcy"
  | "complaint"
  | "settlement"
  | "summons"
  | "other";

export type DocumentCategory =
  | "pre_legal"
  | "legal_action"
  | "court_documents"
  | "settlement"
  | "enforcement"
  | "correspondence"
  | "evidence"
  | "compliance"
  | "internal";

export type DocumentStatus =
  | "draft"
  | "review"
  | "approved"
  | "sent"
  | "filed"
  | "served"
  | "responded"
  | "expired"
  | "archived";

export type WorkflowStage =
  | "creation"
  | "legal_review"
  | "client_review"
  | "approval"
  | "execution"
  | "filing"
  | "service"
  | "response"
  | "completion";

export type FileType =
  | "pdf"
  | "docx"
  | "doc"
  | "txt"
  | "rtf"
  | "xlsx"
  | "xls"
  | "png"
  | "jpg"
  | "jpeg"
  | "gif"
  | "tiff"
  | "zip"
  | "rar";

export type Priority = "low" | "medium" | "high" | "urgent";

export type AccessLevel = "public" | "internal" | "confidential" | "restricted";

export type UserRole =
  | "admin"
  | "legal_manager"
  | "lawyer"
  | "paralegal"
  | "legal_assistant"
  | "collection_manager"
  | "collection_agent"
  | "field_agent"
  | "viewer";

export type LegalStage =
  | "pre_legal"
  | "demand_letter"
  | "final_notice"
  | "court_filing"
  | "filed"
  | "in_court"
  | "discovery"
  | "trial"
  | "judgment"
  | "enforcement"
  | "settlement"
  | "settled"
  | "closed";

export type CaseStatus =
  | "active"
  | "pending"
  | "in_process"
  | "judgment_obtained"
  | "settlement_reached"
  | "settled"
  | "dismissed"
  | "satisfied"
  | "closed"
  | "suspended";

export type AuditAction =
  | "created"
  | "uploaded"
  | "viewed"
  | "downloaded"
  | "edited"
  | "deleted"
  | "shared"
  | "printed"
  | "signed"
  | "approved"
  | "rejected"
  | "archived"
  | "restored"
  | "access_granted"
  | "access_revoked";

export type ReminderType =
  | "deadline"
  | "court_date"
  | "filing_due"
  | "response_due"
  | "review_required"
  | "renewal_due"
  | "follow_up";

export type AnnotationType =
  | "highlight"
  | "note"
  | "comment"
  | "redaction"
  | "signature"
  | "stamp";

export interface AnnotationPosition {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

// API Response Types
export interface DocumentListResponse {
  documents: LegalDocument[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface DocumentUploadResponse {
  document: LegalDocument;
  success: boolean;
  message: string;
}

export interface DocumentVersionResponse {
  versions: DocumentVersion[];
  current: DocumentVersion;
}

export interface AuditLogResponse {
  logs: DocumentAuditLog[];
  total: number;
  page: number;
  limit: number;
}

// Dashboard Statistics
export interface DocumentStatistics {
  totalDocuments: number;
  documentsByType: Record<DocumentType, number>;
  documentsByStatus: Record<DocumentStatus, number>;
  documentsByPriority: Record<Priority, number>;
  overdueDocuments: number;
  documentsNeedingReview: number;
  recentActivity: DocumentAuditLog[];
  storageUsed: number; // in bytes
  storageLimit: number; // in bytes
}

// Common Types
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormState {
  isSubmitting: boolean;
  isValid: boolean;
  errors: Record<string, string>;
}

export interface TableColumn {
  key: string;
  title: string;
  sortable?: boolean;
  width?: string;
  render?: (value: any, record: any) => React.ReactNode;
}

export interface FilterOption {
  field: string;
  operator:
    | "eq"
    | "ne"
    | "lt"
    | "le"
    | "gt"
    | "ge"
    | "contains"
    | "startsWith"
    | "endsWith";
  value: any;
}

export interface SortOption {
  field: string;
  direction: "asc" | "desc";
}

// Status Types
export type Status =
  | "active"
  | "inactive"
  | "pending"
  | "suspended"
  | "deleted";

export type Priority = "low" | "medium" | "high" | "urgent";

export type CallStatus =
  | "connected"
  | "busy"
  | "no_answer"
  | "failed"
  | "completed";

export type PaymentStatus =
  | "pending"
  | "completed"
  | "failed"
  | "cancelled"
  | "refunded";

// Date Range
export interface DateRange {
  from?: Date;
  to?: Date;
}

// Component Props
export interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Error Types
export interface FormError {
  field: string;
  message: string;
}

export interface ValidationError {
  field: string;
  rules: string[];
  message: string;
}

// File Upload
export interface FileUpload {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "completed" | "failed";
  error?: string;
}

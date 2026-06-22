import React from "react";
import { Shield, Users, Crown, UserCheck, User } from "lucide-react";

let lastId = 0;
export const generateId = (prefix = "id") => {
  lastId++;
  return `${prefix}${lastId}`;
};

export interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  category: "read" | "write" | "admin";
}

export interface Role {
  id: string;
  name: string;
  description: string;
  level: number;
  permissions: string[];
  userCount: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MockUser {
  id: string;
  name: string;
  email: string;
  roleId: string;
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
  department?: string;
  location?: string;
  sessionTimeout?: number;
  requiresTwoFA?: boolean; // Corrected from require2FA
  ipRestrictions?: string[]; // Corrected from allowedIPs
  roleExpiry?: string; // Corrected from roleExpiryDate
}

export interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  level: number;
  category: "executive" | "management" | "operations" | "support";
}

export interface Department {
  id: string;
  name: string;
  description: string;
  defaultRoleId: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  targetType: "role" | "user" | "permission";
  targetId: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
  ipAddress?: string;
}

export interface AccessRequest {
  id: string;
  userId: string;
  userName: string;
  requestedRoleId: string;
  currentRoleId: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export const permissions: Permission[] = [
  {
    id: "1",
    name: "View Dashboard",
    description: "Access to main dashboard",
    module: "Dashboard",
    category: "read",
  },
  {
    id: "2",
    name: "View Accounts",
    description: "View customer accounts",
    module: "Accounts",
    category: "read",
  },
  {
    id: "3",
    name: "Edit Accounts",
    description: "Edit customer account information",
    module: "Accounts",
    category: "write",
  },
  {
    id: "4",
    name: "Delete Accounts",
    description: "Delete customer accounts",
    module: "Accounts",
    category: "admin",
  },
  {
    id: "5",
    name: "View Reports",
    description: "Access to all reports",
    module: "Reports",
    category: "read",
  },
  {
    id: "6",
    name: "Export Reports",
    description: "Export report data",
    module: "Reports",
    category: "write",
  },
  {
    id: "7",
    name: "Make Calls",
    description: "Make outbound calls",
    module: "Dialer",
    category: "write",
  },
  {
    id: "8",
    name: "View Call History",
    description: "Access call history",
    module: "Dialer",
    category: "read",
  },
  {
    id: "9",
    name: "Send SMS",
    description: "Send SMS messages",
    module: "SMS",
    category: "write",
  },
  {
    id: "10",
    name: "View SMS History",
    description: "View SMS history",
    module: "SMS",
    category: "read",
  },
  {
    id: "11",
    name: "Manage Users",
    description: "Create, edit, delete users",
    module: "Users",
    category: "admin",
  },
  {
    id: "12",
    name: "View Users",
    description: "View user list",
    module: "Users",
    category: "read",
  },
  {
    id: "13",
    name: "System Settings",
    description: "Configure system settings",
    module: "Settings",
    category: "admin",
  },
  {
    id: "14",
    name: "View System Logs",
    description: "Access system logs",
    module: "System",
    category: "read",
  },
  {
    id: "15",
    name: "Import Data",
    description: "Import customer data",
    module: "Data",
    category: "write",
  },
  {
    id: "16",
    name: "Export Data",
    description: "Export customer data",
    module: "Data",
    category: "write",
  },
];

export const roles: Role[] = [
  {
    id: "1",
    name: "Super Admin",
    description: "Full system access with all permissions",
    level: 1,
    permissions: permissions.map((p) => p.id),
    userCount: 2,
    isActive: true,
    isDefault: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    name: "Manager",
    description: "Management level access with reporting capabilities",
    level: 2,
    permissions: [
      "1",
      "2",
      "3",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "12",
      "14",
      "15",
      "16",
    ],
    userCount: 8,
    isActive: true,
    isDefault: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "3",
    name: "Agent",
    description: "Basic agent access for daily operations",
    level: 3,
    permissions: ["1", "2", "5", "7", "8", "9", "10"],
    userCount: 25,
    isActive: true,
    isDefault: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "4",
    name: "Viewer",
    description: "Read-only access to reports and data",
    level: 4,
    permissions: ["1", "2", "5", "8", "10", "12", "14"],
    userCount: 5,
    isActive: true,
    isDefault: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "5",
    name: "Suspended Role",
    description: "Inactive role for testing",
    level: 5,
    permissions: ["1", "2"],
    userCount: 0,
    isActive: false,
    isDefault: false,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export const users: MockUser[] = [
  {
    id: "1",
    name: "John Admin",
    email: "john@company.com",
    roleId: "1",
    isActive: true,
    lastLogin: "2024-01-15T10:30:00Z",
    createdAt: "2024-01-01T00:00:00Z",
    department: "IT",
    location: "New York",
    sessionTimeout: 60,
    requiresTwoFA: true,
    ipRestrictions: ["192.168.1.0/24"],
  },
  {
    id: "2",
    name: "Sarah Manager",
    email: "sarah@company.com",
    roleId: "2",
    isActive: true,
    lastLogin: "2024-01-15T09:15:00Z",
    createdAt: "2024-01-01T00:00:00Z",
    department: "Operations",
    location: "Chicago",
    sessionTimeout: 30,
    requiresTwoFA: true,
  },
  {
    id: "3",
    name: "Mike Agent",
    email: "mike@company.com",
    roleId: "3",
    isActive: true,
    lastLogin: "2024-01-15T08:45:00Z",
    createdAt: "2024-01-01T00:00:00Z",
    department: "Collections",
    location: "Dallas",
    sessionTimeout: 15,
    requiresTwoFA: false,
  },
  {
    id: "4",
    name: "Emma Viewer",
    email: "emma@company.com",
    roleId: "4",
    isActive: false,
    lastLogin: "2024-01-10T14:20:00Z",
    createdAt: "2024-01-01T00:00:00Z",
    department: "Legal",
    location: "Los Angeles",
    sessionTimeout: 30,
    requiresTwoFA: false,
    roleExpiry: "2024-12-31T23:59:59Z",
  },
];

export const roleTemplates: RoleTemplate[] = [
  {
    id: "1",
    name: "Executive Template",
    description: "Full access for executives",
    permissions: ["1", "2", "3", "4", "5", "6", "11", "13", "14"],
    level: 1,
    category: "executive",
  },
  {
    id: "2",
    name: "Manager Template",
    description: "Management level access",
    permissions: ["1", "2", "3", "5", "6", "7", "8", "9", "10", "12"],
    level: 2,
    category: "management",
  },
  {
    id: "3",
    name: "Agent Template",
    description: "Daily operations access",
    permissions: ["1", "2", "5", "7", "8", "9", "10"],
    level: 3,
    category: "operations",
  },
  {
    id: "4",
    name: "Support Template",
    description: "Read-only support access",
    permissions: ["1", "2", "5", "8", "10", "12", "14"],
    level: 4,
    category: "support",
  },
];

export const departments: Department[] = [
  {
    id: "1",
    name: "IT Department",
    description: "Information Technology",
    defaultRoleId: "1",
  },
  {
    id: "2",
    name: "Operations",
    description: "Daily Operations Management",
    defaultRoleId: "2",
  },
  {
    id: "3",
    name: "Collections",
    description: "Debt Collection Team",
    defaultRoleId: "3",
  },
  {
    id: "4",
    name: "Legal",
    description: "Legal Department",
    defaultRoleId: "4",
  },
  {
    id: "5",
    name: "Finance",
    description: "Financial Operations",
    defaultRoleId: "2",
  },
];

export const auditLogs: AuditLog[] = [
  {
    id: "1",
    userId: "1",
    userName: "John Admin",
    action: "Role Created",
    targetType: "role",
    targetId: "1",
    newValue: "Super Admin",
    timestamp: "2024-01-15T10:30:00Z",
    ipAddress: "192.168.1.100",
  },
  {
    id: "2",
    userId: "2",
    userName: "Sarah Manager",
    action: "Permission Updated",
    targetType: "role",
    targetId: "2",
    oldValue: "Manager",
    newValue: "Senior Manager",
    timestamp: "2024-01-15T09:15:00Z",
    ipAddress: "192.168.1.101",
  },
  {
    id: "3",
    userId: "1",
    userName: "John Admin",
    action: "User Role Changed",
    targetType: "user",
    targetId: "3",
    oldValue: "Viewer",
    newValue: "Agent",
    timestamp: "2024-01-15T08:45:00Z",
    ipAddress: "192.168.1.100",
  },
];

export const accessRequests: AccessRequest[] = [
  {
    id: "1",
    userId: "3",
    userName: "Mike Agent",
    requestedRoleId: "2",
    currentRoleId: "3",
    reason: "Promotion to team lead position",
    status: "pending",
    requestedAt: "2024-01-15T08:00:00Z",
  },
  {
    id: "2",
    userId: "4",
    userName: "Emma Viewer",
    requestedRoleId: "3",
    currentRoleId: "4",
    reason: "Need access to make calls",
    status: "approved",
    requestedAt: "2024-01-14T14:00:00Z",
    reviewedBy: "John Admin",
    reviewedAt: "2024-01-15T10:00:00Z",
    reviewNotes: "Approved for temporary access",
  },
];

export const getRoleIcon = (level: number) => {
  if (level === 1) return <Crown className="h-4 w-4" />;
  if (level === 2) return <Shield className="h-4 w-4" />;
  if (level === 3) return <UserCheck className="h-4 w-4" />;
  return <User className="h-4 w-4" />;
};

export const getRoleBadgeVariant = (level: number) => {
  if (level === 1) return "default";
  if (level === 2) return "secondary";
  if (level === 3) return "outline";
  return "outline";
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import {
  Shield,
  Users,
  Plus,
  Search,
  Filter,
  Key,
  UserCheck,
  Download,
  GitCompare,
  CheckCircle,
  Lock,
  History,
  UserPlus,
  Zap,
  AlertTriangle,
  Globe,
  Clock,
  Building,
  User as UserIcon,
} from "lucide-react";
import {
  permissions as mockPermissions,
  roles as mockRoles,
  users as mockUsers,
  roleTemplates as mockRoleTemplates,
  departments as mockDepartments,
  auditLogs as mockAuditLogs,
  accessRequests as mockAccessRequests,
  generateId,
  formatDate,
  Role,
  Permission,
  MockUser,
  RoleTemplate,
  Department,
  AuditLog,
  AccessRequest,
} from "@/lib/mock-data";
import RoleForm from "@/components/RoleForm";
import DepartmentForm from "@/components/DepartmentForm";
import RoleCard from "@/components/RoleCard";
import DepartmentCard from "@/components/DepartmentCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api.ts";
import { User } from "@/types/user";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const AccessLevelPage: React.FC = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [loading, setLoading] = useState<boolean>(true);
  const { permissions: userPermissions } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedRole, setSelectedRole] = useState<Partial<Role> | null>(null);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("roles");
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [isRoleTemplateOpen, setIsRoleTemplateOpen] = useState(false);
  const [isAuditLogOpen, setIsAuditLogOpen] = useState(false);
  const [isAccessRequestOpen, setIsAccessRequestOpen] = useState(false);
  const [isDepartmentOpen, setIsDepartmentOpen] = useState(false);
  const [isRoleCompareOpen, setIsRoleCompareOpen] = useState(false);
  const [compareRoles, setCompareRoles] = useState<string[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]); //mockPermissions);
  const [roles, setRoles] = useState<Role[]>([]); //mockRoles);
  const [users, setUsers] = useState<MockUser[]>([]); //mockUsers);
  const [roleTemplates, setRoleTemplates] =
    useState<RoleTemplate[]>(mockRoleTemplates);
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [accessRequests, setAccessRequests] =
    useState<AccessRequest[]>(mockAccessRequests);
  const initialRole: Partial<Role> = {
    name: "",
    description: "",
    level: 3,
    permissions: [],
    isActive: true,
    isDefault: false,
  };
  const [newRole, setNewRole] = useState<Partial<Role>>(initialRole);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);
  const [newDepartment, setNewDepartment] = useState<Partial<Department>>({
    name: "",
    description: "",
    defaultRoleId: "",
  });
  const [editingDepartment, setEditingDepartment] =
    useState<Partial<Department> | null>(null);
  const [isDepartmentModalOpen, setIsDepartmentModalOpen] = useState(false);
  const [securitySettings, setSecuritySettings] = useState({
    passwordComplexity: true,
    twoFactorRequired: true,
    sessionTimeout: 30,
    maxFailedLogins: 5,
    ipWhitelist: true,
  });
  const [complianceStatus, setComplianceStatus] = useState({
    gdpr: true,
    sox: true,
    pciDss: false,
    iso27001: true,
  });
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes] = await Promise.all([
          apiClient.get<Department[]>(API_ENDPOINTS.DEPARTMENTS),
        ]);

        if (deptRes.success) setDepartments(deptRes.data || []);
      } catch (err) {
        console.error(err);
        toast({ title: t("message.campaigns_toast_error"), description: t("message.failed_to_load_data"), variant: "destructive" });
      }
    };
    fetchData();
  }, []);
const handleAddDepartment = useCallback(async () => {
  
  if (!newDepartment.name) return;

  try {
    const payload = { ...newDepartment };

    const response = await apiClient.post(API_ENDPOINTS.DEPARTMENTS, payload);

    if (!response.success) {
      toast({ title: t("message.campaigns_toast_error"), description: response.message, variant: "destructive" });
      return;
    }

    // Cast response.data to Department
    const createdDepartment = response.data as Department;

    setDepartments((prev) => [...prev, createdDepartment]);
    setNewDepartment({ name: "", description: "", defaultRoleId: "" });
    setIsDepartmentModalOpen(false);

    toast({ title: t("button.agent_tracker_success"), description: t("message.department_created_successfully") });
  } catch (err) {
    console.error(err);
    toast({ title: t("message.campaigns_toast_error"), description: t("message.failed_to_create_department"), variant: "destructive" });
  }
}, [newDepartment]);

const handleUpdateDepartment = useCallback(async () => {
  if (!editingDepartment || !editingDepartment.id) return;

  try {
    const response = await apiClient.put(
      `${API_ENDPOINTS.DEPARTMENTS}/${editingDepartment.id}`,
      editingDepartment
    );

    if (!response.success) {
      toast({ title: t("message.campaigns_toast_error"), description: response.message, variant: "destructive" });
      return;
    }

    const updatedDepartment = response.data as Department;

    setDepartments((prev) =>
      prev.map((d) => (d.id === updatedDepartment.id ? updatedDepartment : d))
    );

    setEditingDepartment(null);
    setIsDepartmentModalOpen(false);
    toast({ title: t("button.agent_tracker_success"), description: t("message.department_updated_successfully") });
  } catch (err) {
    console.error(err);
    toast({ title: t("message.campaigns_toast_error"), description: t("message.failed_to_update_department"), variant: "destructive" });
  }
}, [editingDepartment]);

const handleDeleteDepartment = useCallback(
  async (id: string) => {
    try {
      const response = await apiClient.delete(
        `${API_ENDPOINTS.DEPARTMENTS}/${id}`
      );

      if (!response.success) {
        toast({
          title: t("message.campaigns_toast_error"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }

      setDepartments((prev) => prev.filter((d) => d.id !== id));

      toast({
        title: t("message.deleted"),
        description: t("message.department_deleted_successfully"),
      });
    } catch (err) {
      console.error(err);
      toast({
        title: t("message.campaigns_toast_error"),
        description: t("message.failed_to_delete_department"),
        variant: "destructive",
      });
    }
  },
  [setDepartments]
);

  const handleEditDepartment = (dept: Department) => {
    setEditingDepartment(dept);
    setIsDepartmentModalOpen(true);
  };

  useEffect(() => {
    fetchData();
  }, []);
  const fetchData = async () => {
    try {
      setLoading(true);
      const permissionResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.PERMISSION,
      );
      if (permissionResponse.success) {
        setPermissions(permissionResponse.data);
      }
      const roleResponse: ApiResponse = await apiClient.get(API_ENDPOINTS.ROLE);
      if (roleResponse.success) {
        setRoles(roleResponse.data);
      }
      const userResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.USERS,
      );
      if (userResponse.success) {
        setUsers(userResponse.data);
      }
    } catch (err) {
      setError(t("message.failed_to_fetch_access_level_data"));
    } finally {
      setLoading(false);
    }
  };
  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchesSearch =
        role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (role.description &&
          role.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesFilter =
        filterStatus === "all" ||
        (filterStatus === "active" && role.isActive) ||
        (filterStatus === "inactive" && !role.isActive);
      return matchesSearch && matchesFilter;
    });
  }, [roles, searchTerm, filterStatus]);

  const addAuditLog = useCallback(
    (
      action: string,
      targetType: AuditLog["targetType"],
      targetId: string,
      oldValue?: string,
      newValue?: string,
    ) => {
      const newLog: AuditLog = {
        id: generateId("log"),
        userId: "1", // Current user ID
        userName: "Current User",
        action,
        targetType,
        targetId,
        oldValue,
        newValue,
        timestamp: new Date().toISOString(),
        ipAddress: "192.168.1.100",
      };
      setAuditLogs((prev) => [newLog, ...prev]);
    },
    [],
  );

  const handleCreateRole = useCallback(async () => {
    if (!newRole.name || !newRole.description) {
      toast({
        title: t("message.campaigns_toast_error"),
        description: t("message.please_fill_in_all_required_fields"),
        variant: "destructive",
      });
      return;
    }

    const response: ApiResponse = await apiClient.post(
      API_ENDPOINTS.ROLE,
      newRole,
    );
    if (!response.success) {
      return toast({
        title: t("message.campaigns_toast_error"),
        description: response.error,
        variant: "destructive",
      });
    }
    const role: Role = response.data;
    // const role: Role = {
    //     id: generateId('role'),
    //     ...newRole,
    //     userCount: 0,
    //     createdAt: new Date().toISOString(),
    //     updatedAt: new Date().toISOString()
    // } as Role;
    setRoles((prev) => [...prev, response.data]);
    addAuditLog("Role Created", "role", role.id, undefined, role.name);
    setNewRole({
      name: "",
      description: "",
      level: 3,
      permissions: [],
      isActive: true,
      isDefault: false,
    });
    setIsCreateRoleOpen(false);
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.role_created_successfully"),
    });
  }, [newRole, addAuditLog]);

  const handleUpdateRole = useCallback(async () => {
    if (!editingRole || !editingRole.id) return;
    const response: ApiResponse = await apiClient.patch(
      `${API_ENDPOINTS.ROLE}/${editingRole.id}`,
      editingRole,
    );

    if (!response.success) {
      toast({
        title: t("message.campaigns_toast_error"),
        description: response.error,
        variant: "destructive",
      });
      return;
    }
    const updatedRole: Role = response.data;
    setRoles((prev) =>
      prev.map((r) =>
        r.id === editingRole.id
          ? ({
              ...r,
              ...updatedRole,
              updatedAt: new Date().toISOString(),
            } as Role)
          : r,
      ),
    );
    addAuditLog(
      "Role Updated",
      "role",
      editingRole.id,
      undefined,
      editingRole.name,
    );
    setEditingRole(initialRole);
    setIsEditRoleOpen(false);
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.role_updated_successfully"),
    });
  }, [editingRole, addAuditLog]);

  const handleEditRole = useCallback((role: Role) => {
    setEditingRole({ ...role });
    setIsEditRoleOpen(true);
  }, []);

  const handleCreateDepartment = useCallback(() => {
    
    if (
      !newDepartment.name ||
      !newDepartment.description ||
      !newDepartment.defaultRoleId
    ) {
      toast({
        title: t("message.campaigns_toast_error"),
        description: t("message.please_fill_in_all_required_fields"),
        variant: "destructive",
      });
      return;
    }
    const department: Department = {
      id: generateId("dept"),
      ...newDepartment,
    } as Department;
    setDepartments((prev) => [...prev, department]);
    addAuditLog(
      "Department Created",
      "role",
      department.id,
      undefined,
      department.name,
    );
    setNewDepartment({ name: "", description: "", defaultRoleId: "" });
    setIsDepartmentModalOpen(false);
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.department_created_successfully"),
    });
  }, [newDepartment, addAuditLog]);

  // const handleUpdateDepartment = useCallback(() => {
  //   if (!editingDepartment || !editingDepartment.id) return;
  //   setDepartments((prev) =>
  //     prev.map((d) =>
  //       d.id === editingDepartment.id
  //         ? ({ ...d, ...editingDepartment } as Department)
  //         : d,
  //     ),
  //   );
  //   addAuditLog(
  //     "Department Updated",
  //     "role",
  //     editingDepartment.id,
  //     undefined,
  //     editingDepartment.name,
  //   );
  //   setEditingDepartment(null);
  //   setIsDepartmentModalOpen(false);
  //   toast({
  //     title: "Success",
  //     description: "Department updated successfully",
  //   });
  // }, [editingDepartment, addAuditLog]);

  // const handleEditDepartment = useCallback((department: Department) => {
  //   setEditingDepartment({ ...department });
  //   setIsDepartmentModalOpen(true);
  // }, []);

  const handleToggleRoleStatus = useCallback(
    async (roleId: string) => {
      
      const role = roles.find((r) => r.id === roleId);
      if (!role) return;
      const updatedRole = { ...role, isActive: !role.isActive };
      const response: ApiResponse = await apiClient.patch(
        `${API_ENDPOINTS.ROLE}/${roleId}`,
        updatedRole,
      );
      if (!response.success) {
        toast({
          title: t("message.campaigns_toast_error"),
          description: response.error,
          variant: "destructive",
        });
        return;
      }

      setRoles(roles.map((r) => (r.id === roleId ? updatedRole : r)));

      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.role_status_updated"),
      });
    },
    [roles],
  );

  const handleDeleteRole = useCallback(
    async (roleId: string) => {
      
      const role = roles.find((r) => r.id === roleId);
      if (role?.userCount && role.userCount > 0) {
        toast({
          title: t("message.campaigns_toast_error"),
          description: t("message.cannot_delete_role_with_assigned_users"),
          variant: "destructive",
        });
        return;
      }
      const response: ApiResponse = await apiClient.delete(
        `${API_ENDPOINTS.ROLE}/${roleId}`,
      );
      if (!response.success) {
        return toast({
          title: t("message.campaigns_toast_error"),
          description: response.error,
          variant: "destructive",
        });
      }

      setRoles(roles.filter((role) => role.id !== roleId));
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.role_deleted_successfully"),
      });
    },
    [roles],
  );

  const handleCloneRole = useCallback(
    async (roleId: string) => {
      
      const roleToClone = roles.find((r) => r.id === roleId);
      if (!roleToClone) return;
      const { id: _, userCount: u, ...copyRole } = roleToClone;
      copyRole.name = `${copyRole?.name} Copy`;
      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.ROLE,
        copyRole,
      );
      if (!response.success) {
        return toast({
          title: t("message.campaigns_toast_error"),
          description: response.error,
          variant: "destructive",
        });
      }
      // const clonedRole: Role = {
      //     ...roleToClone,
      //     id: generateId('role'),
      //     name: `${roleToClone.name} (Copy)`,
      //     userCount: 0,
      //     createdAt: new Date().toISOString(),
      //     updatedAt: new Date().toISOString()
      // };
      setRoles((prev) => [...prev, response.data]);
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.role_cloned_successfully"),
      });
    },
    [roles],
  );

  const handleSelectRole = useCallback((roleId: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  }, []);

  const handleSelectAllRoles = useCallback(() => {
    if (selectedRoles.length === filteredRoles.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles(filteredRoles.map((role) => role.id));
    }
  }, [selectedRoles.length, filteredRoles]);

  const handleBulkStatusToggle = useCallback(
    (activate: boolean) => {
      
      setRoles(
        roles.map((role) =>
          selectedRoles.includes(role.id)
            ? { ...role, isActive: activate }
            : role,
        ),
      );
      setSelectedRoles([]);
      toast({
        title: t("button.agent_tracker_success"),
        description: `${selectedRoles.length} roles ${activate ? "activated" : "deactivated"}`,
      });
    },
    [roles, selectedRoles],
  );

  const handleCompareRoles = useCallback((roleIds: string[]) => {
    setCompareRoles(roleIds);
    setIsRoleCompareOpen(true);
  }, []);

  const handleExportRoles = useCallback(() => {
    
    const exportData = {
      roles: roles,
      permissions: permissions,
      departments: departments,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roles_export_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.roles_exported_successfully"),
    });
  }, [roles, permissions, departments]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>{t("label.loading_access_level_data")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-500 text-lg">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Quick Actions Bar */}
      <div className="bg-muted/50 p-4 rounded-lg border">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <h3 className="text-sm font-medium">{t("label.quick_actions")}:</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("templates")}
            >
              <Zap className="h-3 w-3 mr-1" />
              {t("button.quick_role")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("requests")}
            >
              <UserPlus className="h-3 w-3 mr-1" />
              {t("button.review_requests")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab("security")}
            >
              <Shield className="h-3 w-3 mr-1" />
              {t("button.security_check")}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleExportRoles}>
              <Download className="h-3 w-3 mr-1" />
              {t("button.backup")}
            </Button>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <span>{t("label.system_healthy")}</span>
            </div>
            <span>•</span>
            <span>{t("label.access_level_last_sync")}: {new Date().toLocaleTimeString()}</span>
            <span>•</span>
            <span>
              {accessRequests.filter((r) => r.status === "pending").length}{" "}
              {t("label.pending")}
            </span>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("label.access_level_title")}
          </h1>
          <p className="text-muted-foreground">
            {t("label.access_level_description")}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Dialog open={isCreateRoleOpen} onOpenChange={setIsCreateRoleOpen}>
            <DialogTrigger asChild>
              {userPermissions.includes("manage_access_level") && (
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.create_role")}
                </Button>
              )}
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{t("label.create_new_role")}</DialogTitle>
              </DialogHeader>
              <RoleForm
                role={newRole}
                setRole={setNewRole}
                permissions={permissions}
                onSave={handleCreateRole}
                onCancel={() => setIsCreateRoleOpen(false)}
              />
            </DialogContent>
          </Dialog>
          <Dialog open={isEditRoleOpen} onOpenChange={setIsEditRoleOpen}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{t("label.edit_role")}</DialogTitle>
              </DialogHeader>
              <RoleForm
                role={editingRole!}
                setRole={setEditingRole}
                permissions={permissions}
                onSave={handleUpdateRole}
                onCancel={() => setIsEditRoleOpen(false)}
                isEdit
              />
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={() => setActiveTab("templates")}>
            <Zap className="h-4 w-4 mr-2" />
            {t("button.templates")}
          </Button>
          <Button variant="outline" onClick={() => setActiveTab("audit")}>
            <History className="h-4 w-4 mr-2" />
            {t("button.audit_log")}
          </Button>
          <Button variant="outline" onClick={() => setActiveTab("requests")}>
            <UserPlus className="h-4 w-4 mr-2" />
            {t("button.requests")} (
            {accessRequests.filter((r) => r.status === "pending").length})
          </Button>
          <Button variant="outline" onClick={() => setActiveTab("security")}>
            <Shield className="h-4 w-4 mr-2" />
            {t("button.security")}
          </Button>
          <Button variant="outline" onClick={handleExportRoles}>
            <Download className="h-4 w-4 mr-2" />
            {t("button.export_all")}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              
              fetchData().then((r) =>
                toast({
                  title: t("button.sync_started"),
                  description: t("button.synchronizing_with_external_systems"),
                }),
              );
            }}
          >
            <Globe className="h-4 w-4 mr-2" />
            {t("button.sync")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setActiveTab("roles")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("label.total_roles")}</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length}</div>
            <p className="text-xs text-muted-foreground">
              {roles.filter((r) => r.isActive).length} {t("message.active")}{" "}
              {roles.filter((r) => !r.isActive).length} {t("label.inactive")}
            </p>
            <div className="mt-2 text-xs">
              <Badge variant="outline" className="text-xs">
                {roles.filter((r) => r.level <= 2).length} {t("label.admin")}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setActiveTab("users")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("label.total_users")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground">
              {users.filter((u) => u.isActive).length} {t("message.active")}{" "}
              {users.filter((u) => !u.isActive).length} {t("label.inactive")}
            </p>
            <div className="mt-2 text-xs">
              <Badge variant="secondary" className="text-xs">
                {users.filter((u) => u.requiresTwoFA).length} {t("label.2fa_enabled")}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setActiveTab("permissions")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("label.permissions")}</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{permissions.length}</div>
            <p className="text-xs text-muted-foreground">
              {permissions.filter((p) => p.category === "admin").length} {t("label.admin")}{" "}
              {permissions.filter((p) => p.category === "write").length} {t("label.write")}
            </p>
            <div className="mt-2 text-xs">
              <Badge variant="default" className="text-xs">
                {
                  Object.keys(
                    permissions.reduce(
                      (acc, p) => ({ ...acc, [p.module]: true }),
                      {},
                    ),
                  ).length
                }{" "}
                {t("label.modules")}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setActiveTab("departments")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("label.departments")}</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{departments.length}</div>
            <p className="text-xs text-muted-foreground">
              {departments
                .map((d) => users.filter((u) => u.department === d.name).length)
                .reduce((a, b) => a + b, 0)}{" "}
              {t("label.users_assigned")}
            </p>
            <div className="mt-2 text-xs">
              <Badge variant="outline" className="text-xs">
                {roles.find((r) => r.isDefault)?.name || "None"} {t("label.default")}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setActiveTab("requests")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("button.requests")}</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {accessRequests.filter((r) => r.status === "pending").length}
            </div>
            <p className="text-xs text-muted-foreground">
              {accessRequests.filter((r) => r.status === "approved").length}{" "}
              {t("label.approved")}{" "}
              {accessRequests.filter((r) => r.status === "rejected").length}{" "}
              {t("label.rejected")}
            </p>
            <div className="mt-2 text-xs">
              {accessRequests.filter((r) => r.status === "pending").length >
                0 && (
                <Badge variant="destructive" className="text-xs">
                  {t("label.action_needed")}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
        <Card
          className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => setActiveTab("security")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("label.security_score")}
            </CardTitle>
            <Lock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground">
              {users.filter((u) => u.requiresTwoFA).length}/{users.length} {t("label.2fa_enabled")}
            </p>
            <div className="mt-2 text-xs">
              <Badge variant="default" className="text-xs">
                <CheckCircle className="h-3 w-3 mr-1" />
                {t("label.secure")}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid grid-cols-8 w-full">
          <TabsTrigger value="roles">{t("label.roles")}</TabsTrigger>
          <TabsTrigger value="permissions">{t("label.permissions")}</TabsTrigger>
          <TabsTrigger value="users">{t("button.users")}</TabsTrigger>
          <TabsTrigger value="templates">{t("button.templates")}</TabsTrigger>
          <TabsTrigger value="departments">{t("label.departments")}</TabsTrigger>
          <TabsTrigger value="requests">{t("button.requests")}</TabsTrigger>
          <TabsTrigger value="security">{t("button.security")}</TabsTrigger>
          <TabsTrigger value="audit">{t("label.audit")}</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>{t("label.role_management")}</CardTitle>
                <div className="flex items-center gap-2">
                  {selectedRoles.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {selectedRoles.length} {t("label.selected")}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleBulkStatusToggle(true)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        {t("button.activate")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleBulkStatusToggle(false)}
                      >
                        <Lock className="h-4 w-4 mr-1" />
                        {t("button.deactivate")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCompareRoles(selectedRoles)}
                        disabled={selectedRoles.length < 2}
                      >
                        <GitCompare className="h-4 w-4 mr-1" />
                        {t("button.compare")}
                      </Button>
                    </div>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportRoles}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    {t("button.export")}
                  </Button>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={t("label.search_roles")}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 w-64"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-32">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("button.all")}</SelectItem>
                      <SelectItem value="active">{t("message.active")}</SelectItem>
                      <SelectItem value="inactive">{t("label.inactive")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2">
                  <Checkbox
                    checked={
                      selectedRoles.length === filteredRoles.length &&
                      filteredRoles.length > 0
                    }
                    onCheckedChange={handleSelectAllRoles}
                  />
                  <span className="text-sm text-muted-foreground">
                    {t("label.access_level_select_all")} ({filteredRoles.length} {t("label.roles").toLowerCase()})
                  </span>
                </div>
                {filteredRoles.map((role) => (
                  <RoleCard
                    key={role.id}
                    role={role}
                    selectedRoles={selectedRoles}
                    onSelectRole={handleSelectRole}
                    onToggleStatus={handleToggleRoleStatus}
                    onClone={handleCloneRole}
                    onEdit={handleEditRole}
                    onDelete={handleDeleteRole}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.permission_management")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(
                  permissions.reduce(
                    (acc, permission) => {
                      if (!acc[permission.module]) {
                        acc[permission.module] = [];
                      }
                      acc[permission.module].push(permission);
                      return acc;
                    },
                    {} as Record<string, Permission[]>,
                  ),
                ).map(([module, modulePermissions]) => (
                  <Card key={module} className="p-4">
                    <h3 className="font-semibold mb-3 flex items-center">
                      <Shield className="h-4 w-4 mr-2" />
                      {module}
                    </h3>
                    <div className="space-y-2">
                      {modulePermissions.map((permission) => (
                        <div
                          key={permission.id}
                          className="flex items-center justify-between"
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {permission.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {permission.description}
                            </p>
                          </div>
                          <Badge
                            variant={
                              permission.category === "admin"
                                ? "destructive"
                                : permission.category === "write"
                                  ? "default"
                                  : "secondary"
                            }
                          >
                            {permission.category}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.role_templates")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {roleTemplates.map((template) => (
                  <Card
                    key={template.id}
                    className="p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{template.name}</h3>
                      <Badge variant="outline">{template.category}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {template.description}
                    </p>
                    <div className="space-y-2 mb-4">
                      <h4 className="text-sm font-medium">
                        {t("label.included_permissions")}:
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {template.permissions.slice(0, 3).map((permId) => {
                          const permission = permissions.find(
                            (p) => p.id === permId,
                          );
                          return permission ? (
                            <Badge
                              key={permId}
                              variant="secondary"
                              className="text-xs"
                            >
                              {permission.name}
                            </Badge>
                          ) : null;
                        })}
                        {template.permissions.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{template.permissions.length - 3} {t("button.more")}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setNewRole({
                          name: `${template.name} Role`,
                          description: template.description,
                          level: template.level,
                          permissions: [...template.permissions],
                          isActive: true,
                          isDefault: false,
                        });
                        setIsCreateRoleOpen(true);
                      }}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      {t("button.use_template")}
                    </Button>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{t("label.department_management")}</CardTitle>
          <Button
            onClick={() => {
              setEditingDepartment(null);
              setIsDepartmentModalOpen(true);
                
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> {t("button.add_department")}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {departments.map((dept) => (
            <DepartmentCard
              key={dept.id}
              department={dept}
              roles={roles}
              users={users}
              onEdit={handleEditDepartment}
              onDelete={handleDeleteDepartment}
            />
          ))}
        </div>
      </CardContent>
    </Card>
    </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>{t("label.access_requests")}</CardTitle>
                <Badge variant="secondary">
                  {accessRequests.filter((r) => r.status === "pending").length}{" "}
                  {t("label.pending")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {accessRequests.map((request) => {
                  
                  const requestedRole = roles.find(
                    (r) => r.id === request.requestedRoleId,
                  );
                  const currentRole = roles.find(
                    (r) => r.id === request.currentRoleId,
                  );
                  return (
                    <Card key={request.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold">
                              {request.userName}
                            </h3>
                            <Badge
                              variant={
                                request.status === "pending"
                                  ? "default"
                                  : request.status === "approved"
                                    ? "default"
                                    : "destructive"
                              }
                            >
                              {request.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {t("label.requesting")}: {currentRole?.name} →{" "}
                            {requestedRole?.name}
                          </p>
                          <p className="text-sm">{request.reason}</p>
                          <p className="text-xs text-muted-foreground">
                            {t("label.requested")}: {formatDate(request.requestedAt)}
                          </p>
                        </div>
                        {request.status === "pending" && (
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                
                                setAccessRequests(
                                  accessRequests.map((r) =>
                                    r.id === request.id
                                      ? {
                                          ...r,
                                          status: "approved",
                                          reviewedBy: "Current User",
                                          reviewedAt: new Date().toISOString(),
                                        }
                                      : r,
                                  ),
                                );
                                toast({
                                  title: t("button.agent_tracker_success"),
                                  description: t("button.access_request_approved"),
                                });
                              }}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {t("button.approve")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                
                                setAccessRequests(
                                  accessRequests.map((r) =>
                                    r.id === request.id
                                      ? {
                                          ...r,
                                          status: "rejected",
                                          reviewedBy: "Current User",
                                          reviewedAt: new Date().toISOString(),
                                        }
                                      : r,
                                  ),
                                );
                                toast({
                                  title: t("button.agent_tracker_success"),
                                  description: t("button.access_request_rejected"),
                                });
                              }}
                            >
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {t("button.reject")}
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t("label.security_policies")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">
                      {t("label.password_complexity")}
                    </label>
                    <Badge variant="default">{t("label.enabled")}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">
                      {t("label.two_factor_auth")}
                    </label>
                    <Badge variant="default">{t("label.required")}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">
                      {t("label.session_timeout")}
                    </label>
                    <Badge variant="outline">30 {t("label.minutes")}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">
                      {t("label.failed_login_attempts")}
                    </label>
                    <Badge variant="destructive">5 {t("label.access_level_max")}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">{t("label.ip_whitelist")}</label>
                    <Badge variant="secondary">{t("label.configured")}</Badge>
                  </div>
                </div>
                <Button className="w-full mt-4">
                  <Shield className="h-4 w-4 mr-2" />
                  {t("button.configure_security")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.access_analytics")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">24</div>
                    <div className="text-xs text-muted-foreground">
                      {t("label.active_sessions")}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">156</div>
                    <div className="text-xs text-muted-foreground">
                      {t("label.login_attempts_today")}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">3</div>
                    <div className="text-xs text-muted-foreground">
                      {t("label.failed_logins")}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold">98%</div>
                    <div className="text-xs text-muted-foreground">
                      {t("label.security_score")}
                    </div>
                  </div>
                </div>
                <Button variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.export_security_report")}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.role_based_security")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {roles.slice(0, 5).map((role) => (
                  <div
                    key={role.id}
                    className="flex items-center justify-between p-2 border rounded"
                  >
                    <div>
                      <span className="font-medium">{role.name}</span>
                      <div className="text-xs text-muted-foreground">
                        {t("label.level")} {role.level} • {role.permissions.length}{" "}
                        {t("label.permissions")}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {role.level <= 2 && (
                        <Badge variant="destructive" className="text-xs">
                          {t("label.high_risk")}
                        </Badge>
                      )}
                      {role.permissions.length > 10 && (
                        <Badge variant="default" className="text-xs">
                          {t("label.full_access")}
                        </Badge>
                      )}
                      <Lock className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.compliance_status")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("label.gdpr_compliance")}</span>
                  <Badge variant="default">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {t("label.compliant")}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("label.sox_requirements")}</span>
                  <Badge variant="default">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {t("label.compliant")}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("label.pci_dss")}</span>
                  <Badge variant="secondary">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {t("label.access_level_review_required")}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("label.iso27001")}</span>
                  <Badge variant="default">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {t("label.certified")}
                  </Badge>
                </div>
                <Button variant="outline" className="w-full mt-3">
                  <Shield className="h-4 w-4 mr-2" />
                  {t("button.generate_compliance_report")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-semibold">{t("label.audit_trail")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("label.complete_activity_log")}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-1" />
                {t("button.filter")}
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                {t("button.export")}
              </Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="space-y-0">
                {auditLogs.slice(0, 15).map((log, index) => (
                  <div
                    key={log.id}
                    className={`p-4 border-b last:border-b-0 ${index % 2 === 0 ? "bg-muted/25" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center space-x-3">
                          <div className="h-2 w-2 rounded-full bg-primary"></div>
                          <Badge variant="outline" className="text-xs">
                            {log.action}
                          </Badge>
                          <span className="text-sm font-medium">
                            {log.userName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            •
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(log.timestamp)}
                          </span>
                        </div>
                        <div className="ml-5 space-y-1">
                          <p className="text-sm text-muted-foreground">
                            {t("label.target")}: {log.targetType} - {log.targetId}
                          </p>
                          {log.oldValue && log.newValue && (
                            <p className="text-xs text-muted-foreground">
                              <span className="text-red-600">
                                "{log.oldValue}"
                              </span>
                              <span className="mx-2">→</span>
                              <span className="text-green-600">
                                "{log.newValue}"
                              </span>
                            </p>
                          )}
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                            <span>{t("label.ip")} {log.ipAddress}</span>
                            <span>{t("label.user_id")} {log.userId}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          {log.targetType}
                        </Badge>
                        <History className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>{t("label.user_management")}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <UserPlus className="h-4 w-4 mr-1" />
                    {t("button.add_user")}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-1" />
                    {t("button.export_users")}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.map((user) => {
                  
                  const userRole = roles.find((r) => r.id === user.roleId);
                  return (
                    <Card
                      key={user.id}
                      className="p-4 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <UserIcon className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-semibold">{user.name}</h3>
                              {!user.isActive && (
                                <Badge variant="destructive">{t("label.inactive")}</Badge>
                              )}
                              {user.requiresTwoFA && (
                                <Badge variant="default">{t("label.2fa")}</Badge>
                              )}
                              {user.roleExpiry &&
                                new Date(user.roleExpiry) < new Date() && (
                                  <Badge variant="destructive">{t("message.expired")}</Badge>
                                )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {user.email}
                            </p>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs text-muted-foreground">
                              <div className="flex items-center space-x-1">
                                <Building className="h-3 w-3" />
                                <span>{user.department}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Globe className="h-3 w-3" />
                                <span>{user.location}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{user.sessionTimeout}{t("label.m_timeout")}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Key className="h-3 w-3" />
                                <span>
                                  {t("label.ip")}{" "}
                                  {user.ipRestrictions
                                    ? user.ipRestrictions[0]
                                    : "Any"}
                                </span>
                              </div>
                            </div>
                            {user.roleExpiry && (
                              <div className="mt-2 text-xs">
                                <span className="text-muted-foreground">
                                  {t("label.role_expires")}:{" "}
                                </span>
                                <span
                                  className={
                                    user.roleExpiry &&
                                    new Date(user.roleExpiry) < new Date()
                                      ? "text-red-600"
                                      : "text-orange-600"
                                  }
                                >
                                  {formatDate(user.roleExpiry)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="flex items-center space-x-2 mb-1">
                              <p className="text-sm font-medium">
                                {userRole?.name}
                              </p>
                              <Badge variant="outline" className="text-xs">
                                {t("label.level")} {userRole?.level}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {t("label.access_level_last_login")}: {formatDate(user.lastLogin)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("message.created")}: {formatDate(user.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <Select
                              value={user.roleId}
                              onValueChange={(newRoleId) => {
                                
                                const oldRole = roles.find(
                                  (r) => r.id === user.roleId,
                                );
                                const newRole = roles.find(
                                  (r) => r.id === newRoleId,
                                );
                                setUsers(
                                  users.map((u) =>
                                    u.id === user.id
                                      ? { ...u, roleId: newRoleId }
                                      : u,
                                  ),
                                );
                                addAuditLog(
                                  "User Role Changed",
                                  "user",
                                  user.id,
                                  oldRole?.name,
                                  newRole?.name,
                                );
                                toast({
                                  title: t("button.agent_tracker_success"),
                                  description: `Role updated for ${user.name}`,
                                });
                              }}
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {roles
                                  .filter((r) => r.isActive)
                                  .map((role) => (
                                    <SelectItem key={role.id} value={role.id}>
                                      {role.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                            <div className="flex space-x-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  
                                  setUsers(
                                    users.map((u) =>
                                      u.id === user.id
                                        ? { ...u, isActive: !u.isActive }
                                        : u,
                                    ),
                                  );
                                  toast({
                                    title: t("button.agent_tracker_success"),
                                    description: `User ${user.isActive ? "deactivated" : "activated"}`,
                                  });
                                }}
                              >
                                {user.isActive ? "Deactivate" : "Activate"}
                              </Button>
                              <Button variant="outline" size="sm">
                                {t("button.edit")}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <Dialog
          open={isDepartmentModalOpen}
          onOpenChange={setIsDepartmentModalOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingDepartment ? t("label.edit_department") : t("button.add_department")}
              </DialogTitle>
            </DialogHeader>
            <DepartmentForm
              department={editingDepartment || newDepartment}
              setDepartment={
                editingDepartment ? setEditingDepartment : setNewDepartment
              }
              roles={roles}
              onSave={
                editingDepartment
                  ? handleUpdateDepartment
                  : handleAddDepartment
              }
              onCancel={() => setIsDepartmentModalOpen(false)}
              isEdit={!!editingDepartment}
            />
          </DialogContent>
        </Dialog>

        <Dialog open={isRoleCompareOpen} onOpenChange={setIsRoleCompareOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("label.role_comparison")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {compareRoles.length >= 2 && (
                <div className="grid grid-cols-2 gap-4">
                  {compareRoles.slice(0, 2).map((roleId) => {
                    
                    const role = roles.find((r) => r.id === roleId);
                    if (!role) return null;
                    return (
                      <Card key={roleId} className="p-4">
                        <h3 className="font-semibold mb-2">{role.name}</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          {role.description}
                        </p>
                        <div className="space-y-2">
                          <h4 className="font-medium">{t("label.permissions")}</h4>
                          {role.permissions.map((permId) => {
                            const permission = permissions.find(
                              (p) => p.id === permId,
                            );
                            return permission ? (
                              <div
                                key={permId}
                                className="flex items-center space-x-2"
                              >
                                <CheckCircle className="h-3 w-3 text-green-500" />
                                <span className="text-sm">
                                  {permission.name}
                                </span>
                              </div>
                            ) : null;
                          })}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </Tabs>
    </div>
  );
};
export default AccessLevelPage;

import { FieldAgentTracker } from "@/components/FieldAgentTracker";
import { FieldVisitAnalytics } from "@/components/FieldVisitAnalytics";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.tsx";
import { useToast } from "@/components/ui/use-toast.ts";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient, { getCookie } from "@/lib/api.ts";
import { format } from "date-fns";
import {
    Activity,
    AlertCircle,
    BarChart3,
    Calendar,
    CalendarClock,
    Car,
    CheckCircle,
    Clock,
    Download,
    Edit,
    Eye,
    FileText,
    Filter,
    ListChecks,
    Lock,
    Map,
    MapPin,
    Navigation,
    Phone,
    Plus,
    RefreshCw,
    Route,
    Search,
    Target,
    Trash2,
    User,
    UserCheck,
    XCircle
} from "lucide-react";
import React, { useCallback, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import { ContractDocumentsTab } from "./ContractDocumentsTab";

const formatDate = (value?: string | number | Date): string => {
  if (!value) return "-";
  try {
    return format(new Date(value), "MMM dd, yyyy");
  } catch (error) {
    console.error("formatDate error", error);
    return "-";
  }
};

const formatTime = (value?: string | number | Date): string => {
  if (!value) return "-";
  try {
    return format(new Date(value), "hh:mm a");
  } catch (error) {
    console.error("formatTime error", error);
    return "-";
  }
};

interface ContractRow {
  contract: any;
  assignmentAgent?: any;
  rowKey: string;
}

/**
 * Professional Field Visits Management Component
 *
 * Enhanced features:
 * - Advanced filtering and search
 * - Bulk operations
 * - Real-time tracking
 * - Route optimization
 * - Performance analytics
 * - Mobile integration
 * - Smart scheduling
 * - Automated workflows
 */
export const FieldVisitsTab: React.FC = () => {
  const { fieldTasks, fieldMetrics, fieldAgents, state, dispatch, loadData } =
    useHardCollectionContext();
  const { user } = useAuth();

  const { toast } = useToast();

  const { t } = useLanguage();

  // My Contracts state
  const [myContracts, setMyContracts] = React.useState<any[]>([]);
  const [loadingMyContracts, setLoadingMyContracts] = React.useState(false);
  const [contractSearchTerm, setContractSearchTerm] = React.useState("");
  const [adminActionLoading, setAdminActionLoading] = React.useState<
    { contractId: number; agentId: number } | null
  >(null);

  // Check if user is admin
  const isAdmin = React.useMemo(() => {
    if (!user) return false;
    const roleSlug = String((user as any).role_slug || "").toLowerCase();
    const role = String((user as any).role || "").toLowerCase();

    return (
      roleSlug === "admin" ||
      roleSlug === "manager" ||
      roleSlug === "director" ||
      role === "admin" ||
      role === "manager" ||
      role === "director" ||
      role.includes("director")
    );
  }, [user]);

  // Fetch user's assigned contracts
  const fetchMyContracts = React.useCallback(async () => {
    if (!user?.id) return;
    setLoadingMyContracts(true);
    try {
      const endpoint = isAdmin
        ? API_ENDPOINTS.CONTRACT_DOCUMENTS
        : `${API_ENDPOINTS.CONTRACT_DOCUMENTS}?userId=${user.id}`;
      const res = await apiClient.get<any[]>(endpoint);
      if (res.success && res.data) {
        let contracts = Array.isArray(res.data) ? res.data : [];
        if (isAdmin) {
          contracts = contracts.filter(
            (contract: any) => Number(contract.createdBy?.id) === Number(user.id),
          );
        }
        setMyContracts(contracts);
      }
    } catch (error) {
      console.error("Failed to load my contracts:", error);
    } finally {
      setLoadingMyContracts(false);
    }
  }, [user?.id, isAdmin]);

  const contractRows = React.useMemo<ContractRow[]>(() => {
    if (isAdmin) {
      return myContracts.flatMap((contract) => {
        if (!Array.isArray(contract.fieldAgents) || contract.fieldAgents.length === 0) {
          return [];
        }
        return contract.fieldAgents.map((agent: any) => ({
          contract,
          assignmentAgent: agent,
          rowKey: `${contract.id}-${agent.id}`,
        }));
      });
    }

    return myContracts.map((contract) => ({
      contract,
      rowKey: String(contract.id),
    }));
  }, [isAdmin, myContracts]);

  const filteredContractRows = React.useMemo<ContractRow[]>(() => {
    const searchTerm = contractSearchTerm.trim().toLowerCase();
    if (!searchTerm) return contractRows;

    return contractRows.filter(({ contract, assignmentAgent }) => {
      const matchesTitle = contract?.title?.toString()?.toLowerCase().includes(searchTerm);
      if (matchesTitle) return true;

      if (isAdmin && assignmentAgent) {
        const agentName = String(assignmentAgent.name || assignmentAgent.username || "").toLowerCase();
        if (agentName.includes(searchTerm)) return true;
      }

      return false;
    });
  }, [contractRows, contractSearchTerm, isAdmin]);

  const handleRevokeAssignment = useCallback(
    async (contract: any, agent: any) => {
      
      if (!contract?.id || !agent?.id) return;
      setAdminActionLoading({ contractId: contract.id, agentId: agent.id });
      try {
        const currentAgentIds = (contract.fieldAgents || [])
          .map((a: any) => Number(a.id))
          .filter((id: number) => !isNaN(id) && id > 0);
        const remainingAgentIds = currentAgentIds.filter((id: number) => id !== Number(agent.id));

        const res = await apiClient.put<any>(
          `${API_ENDPOINTS.CONTRACT_DOCUMENTS}/${contract.id}/field-agents`,
          { userIds: remainingAgentIds },
        );

        if (!res.success) {
          throw new Error(res.error || "Failed to revoke assignment");
        }

        toast({
          title: t("message.revoked"),
          description: `${agent?.name || agent?.username || "Field agent"} will no longer receive this contract.`,
        });

        await fetchMyContracts();
      } catch (error) {
        console.error("Failed to revoke assignment:", error);
        toast({
          title: t("message.error"),
          description: t("message.unable_to_revoke_the_assignment_right_now"),
          variant: "destructive",
        });
      } finally {
        setAdminActionLoading(null);
      }
    },
    [fetchMyContracts, toast],
  );

  const sanitizeFileName = React.useCallback((name: string) => {
    return (name || 'contract')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }, []);

  const wrapContractHtml = React.useCallback((title: string, bodyHtml: string) => {
    const safeTitle = title || 'Contract';
    return `<!doctype html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${safeTitle}</title></head><body>${bodyHtml || ''}</body></html>`;
  }, []);

  const applyContractPlaceholders = React.useCallback(
    (html: string) => {
      const raw = html || '';
      const userName = String((user as any)?.name || (user as any)?.username || '').trim();
      const passportNumber = String((user as any)?.icNumber || '').trim();

      // Replace both new + legacy placeholders for backward compatibility.
      let result = raw;
      if (userName) {
        result = result.split('{{USER_NAME}}').join(userName);
        result = result.split('{{DEBTOR_NAME}}').join(userName);
      }
      if (passportNumber) {
        result = result.split('{{PASSPORT_NUMBER}}').join(passportNumber);
        result = result.split('{{DEBT_AMOUNT}}').join(passportNumber);
      }
      return result;
    },
    [user],
  );

  const handleViewContract = React.useCallback(
    (contract: any) => {
      
      const html = contract?.currentVersion?.contentHtml;
      if (!html) {
        toast({
          title: t("message.error"),
          description: t("message.contract_content_not_available"),
          variant: 'destructive',
        });
        return;
      }

      const title = String(contract?.title || 'Contract');
      const substituted = applyContractPlaceholders(html);
      const fullHtml = wrapContractHtml(title, substituted);
      const blob = new Blob([fullHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    },
    [applyContractPlaceholders, toast, wrapContractHtml],
  );

  const handleDownloadContract = React.useCallback(
    async (contract: any) => {
      
      const contractId = Number(contract?.id);
      if (!contractId) return;

      const title = String(contract?.title || 'Contract');
      const url = `${API_ENDPOINTS.CONTRACT_DOCUMENTS}/${contractId}/download`;

      try {
        const headers: Record<string, string> = {};
        const token = getCookie('token');
        if (token) {
          const cleanedToken = token.replace(/^["']?(.*?)["']?$/, '$1').trim();
          headers.Authorization = `Bearer ${cleanedToken}`;
        }

        const response = await fetch(url, {
          method: 'GET',
          headers,
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `${sanitizeFileName(title)}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
      } catch (e) {
        console.error('Failed to download contract PDF:', e);
        toast({
          title: t("message.error"),
          description: t("message.failed_to_download_contract_pdf"),
          variant: 'destructive',
        });
      }
    },
    [sanitizeFileName, toast],
  );

  const handleMainTabChange = React.useCallback(
    (value: string) => {
      if (value === "my-contracts" || value === "contracts-admin") {
        fetchMyContracts();
      }
    },
    [fetchMyContracts],
  );

  // Load data when component mounts
  React.useEffect(() => {
    console.log("FieldVisitsTab mounted, loading data...");
    if (loadData) {
      loadData();
    }
    fetchMyContracts();
  }, [loadData, fetchMyContracts]);

  // State management
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [agentFilter, setAgentFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("today");
  const [viewMode, setViewMode] = useState<"list" | "grid" | "timeline">(
    "list",
  );
  const [sortBy, setSortBy] = useState<
    "date" | "priority" | "status" | "agent"
  >("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Handlers
  const handleCreateFieldTask = useCallback(() => {
    dispatch({ type: "SET_SHOW_CREATE_FIELD_TASK", payload: true });
  }, [dispatch]);

  const handleViewTask = useCallback(
    (task: any) => {
      dispatch({ type: "SET_SELECTED_FIELD_TASK", payload: task });
      dispatch({ type: "SET_SHOW_FIELD_TASK_DETAILS", payload: true });
    },
    [dispatch],
  );

  const handleEditTask = useCallback(
    (task: any) => {
      dispatch({ type: "SET_SELECTED_FIELD_TASK", payload: task });
      dispatch({ type: "SET_SHOW_EDIT_FIELD_TASK", payload: true });
    },
    [dispatch],
  );

  const handleSelectTask = useCallback((taskId: string, checked: boolean) => {
    setSelectedTasks((prev) =>
      checked ? [...prev, taskId] : prev.filter((id) => id !== taskId),
    );
  }, []);

  const handleSelectAll = useCallback((checked: boolean) => {
    setSelectedTasks(checked ? filteredTasks.map((task) => task.id) : []);
  }, []);

  const handleBulkAssign = useCallback(() => {
    
    if (selectedTasks.length === 0) {
      toast({
        title: t("message.error"),
        description: t("message.select_visits_to_assign"),
        variant: "destructive",
      });
      return;
    }
    
    // Get the selected field tasks
    const tasksToAssign = fieldTasks.filter(task => selectedTasks.includes(task.id));
    
    // For now, show a toast with details - in production this would open an agent selection dialog
    toast({
      title: t("button.assign_agent"),
      description: `${selectedTasks.length} tasks selected for assignment. Agent selection dialog will open here.`,
    });
    
    // TODO: Implement actual assignment dialog
    // dispatch({ type: "SET_SHOW_TASK_ASSIGNMENT", payload: true });
    
    setSelectedTasks([]);
  }, [selectedTasks, fieldTasks, toast, t]);

  const handleBulkDelete = useCallback(() => {
    
    if (selectedTasks.length === 0) {
      toast({
        title: t("message.error"),
        description: t("message.select_visits_to_assign"),
        variant: "destructive",
      });
      return;
    }
    toast({
      title: t("button.label_delete"),
    });
    setSelectedTasks([]);
  }, [selectedTasks, toast]);

  const handleExport = useCallback(() => {
    
    toast({
      title: t("button.export"),
    });
  }, [toast]);

  const handleRefresh = useCallback(() => {
    
    console.log("Refreshing field visits data...");
    if (loadData) {
      loadData();
    }
    toast({
      title: t("button.refresh"),
      description: t("message.refreshing_field_visits"),
    });
  }, [toast, loadData, t]);

  const handleShowMap = useCallback(() => {
    
    toast({
      title: t("button.map"),
    });
  }, [toast]);

  const handleOptimizeRoute = useCallback(() => {
    
    if (selectedTasks.length < 2) {
      toast({
        title: t("message.error"),
        description: t("message.select_at_least_two_for_route"),
        variant: "destructive",
      });
      return;
    }
    
    // Get the selected tasks with their coordinates
    const tasksForRoute = fieldTasks.filter(task => selectedTasks.includes(task.id));
    
    // Calculate simple optimized route (in production, use real routing algorithm)
    const optimizedTasks = [...tasksForRoute].sort((a, b) => {
      // Sort by geographic proximity (simplified - in production use proper TSP algorithm)
      if (a.coordinates && b.coordinates) {
        return a.coordinates.latitude - b.coordinates.latitude;
      }
      return 0;
    });
    
    // Show success message with route details
    toast({
      title: t("message.route_optimized"),
      description: t("message.route_description").replace("{count}", String(selectedTasks.length)),
      duration: 4000,
    });
    
    // Log the optimized route for debugging
    console.log("Optimized Route:", optimizedTasks.map(task => ({
      id: task.id,
      debtor: task.debtorName,
      address: task.debtorAddress,
      coordinates: task.coordinates
    })));
    
    // TODO: Visualize the route on a map
    // Or export to navigation app
    
    setSelectedTasks([]);
  }, [selectedTasks, fieldTasks, toast, t]);

  const handleCallDebtor = useCallback((phone: string) => {
    window.open(`tel:${phone}`, "_self");
  }, []);

  const handleSendSMS = useCallback((phone: string) => {
    window.open(`sms:${phone}`, "_self");
  }, []);

  const handleNavigate = useCallback((coordinates: any) => {
    if (coordinates) {
      const { latitude, longitude } = coordinates;
      const url = `https://maps.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, "_blank");
    }
  }, []);

  // Filtered and sorted tasks
  const filteredTasks = useMemo(() => {
    let tasks = fieldTasks.filter((task) => {
      const matchesSearch =
        task.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.debtorAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.caseId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;
      const matchesAgent =
        agentFilter === "all" || String(task.assignedAgentId) === agentFilter;
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      let matchesDate = true;
      if (dateFilter === "today") {
        const today = new Date().toDateString();
        matchesDate = new Date(task.scheduledDate).toDateString() === today;
      } else if (dateFilter === "tomorrow") {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        matchesDate =
          new Date(task.scheduledDate).toDateString() ===
          tomorrow.toDateString();
      } else if (dateFilter === "this_week") {
        const today = new Date();
        const weekFromNow = new Date();
        weekFromNow.setDate(today.getDate() + 7);
        const taskDate = new Date(task.scheduledDate);
        matchesDate = taskDate >= today && taskDate <= weekFromNow;
      } else if (dateFilter === "overdue") {
        const today = new Date();
        const taskDate = new Date(task.scheduledDate);
        matchesDate = taskDate < today && task.status !== "completed";
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesAgent &&
        matchesPriority &&
        matchesDate
      );
    });

    // Sort tasks
    tasks.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "date":
          comparison =
            new Date(a.scheduledDate).getTime() -
            new Date(b.scheduledDate).getTime();
          break;
        case "priority":
          const priorityOrder: Record<string, number> = {
            urgent: 0,
            high: 1,
            medium: 2,
            low: 3,
          };
          comparison =
            (priorityOrder[a.priority] || 999) -
            (priorityOrder[b.priority] || 999);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
        case "agent":
          comparison = a.assignedAgent.localeCompare(b.assignedAgent);
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return tasks;
  }, [
    fieldTasks,
    searchTerm,
    statusFilter,
    agentFilter,
    priorityFilter,
    dateFilter,
    sortBy,
    sortOrder,
  ]);

  // Statistics
  const statistics = useMemo(() => {
    const today = new Date().toDateString();
    const todayTasks = filteredTasks.filter(
      (task) => new Date(task.scheduledDate).toDateString() === today,
    );

    return {
      total: filteredTasks.length,
      today: todayTasks.length,
      completed: filteredTasks.filter((t) => t.status === "completed").length,
      inProgress: filteredTasks.filter((t) => t.status === "in_progress")
        .length,
      scheduled: filteredTasks.filter((t) => t.status === "scheduled").length,
      overdue: filteredTasks.filter((t) => {
        const taskDate = new Date(t.scheduledDate);
        return taskDate < new Date() && t.status !== "completed";
      }).length,
    };
  }, [filteredTasks]);

  // Helper functions
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return CheckCircle;
      case "cancelled":
        return XCircle;
      case "in_progress":
        return AlertCircle;
      case "scheduled":
        return Clock;
      default:
        return Clock;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "cancelled":
        return "destructive";
      case "in_progress":
        return "secondary";
      case "scheduled":
        return "outline";
      default:
        return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-50";
      case "cancelled":
        return "text-red-600 bg-red-50";
      case "in_progress":
        return "text-orange-600 bg-orange-50";
      case "scheduled":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-red-600 bg-red-50 border-red-200";
      case "high":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "medium":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "low":
        return "text-green-600 bg-green-50 border-green-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "🔴";
      case "high":
        return "🟠";
      case "medium":
        return "🟡";
      case "low":
        return "🟢";
      default:
        return "⚪";
    }
  };

  return (
    <div className="space-y-6">
      {/* Enhanced Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-600 mb-1">
                  {t("label.today_visits")}
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {statistics.today}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {fieldMetrics?.todayVisits || 0} {t("label.total")}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-600 mb-1">
                  {t("label.completed")}
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {statistics.completed}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {statistics.total > 0
                    ? Math.round(
                        (statistics.completed / statistics.total) * 100,
                      )
                    : 0}
                  % {t("label.hard_collection_outcome_success_rate")}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-600 mb-1">
                  {t("button.in_progress")}
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {statistics.inProgress}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t("label.active_tasks")}
                </p>
              </div>
              <Activity className="h-8 w-8 text-orange-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-600 mb-1">
                  {t("label.scheduled")}
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {statistics.scheduled}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t("label.waiting")}
                </p>
              </div>
              <CalendarClock className="h-8 w-8 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-600 mb-1">
                  {t("label.hard_collection_stats_overdue")}
                </p>
                <p className="text-2xl font-bold text-red-600">
                  {statistics.overdue}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t("label.needs_attention")}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-600 mb-1">
                  {t("label.active_agents")}
                </p>
                <p className="text-2xl font-bold text-purple-600">
                  {fieldMetrics?.activeAgents || 0}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t("label.field_staff")}
                </p>
              </div>
              <Car className="h-8 w-8 text-purple-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue={t("button.list")} className="w-full" onValueChange={handleMainTabChange}>
        <TabsList className={`grid w-full ${isAdmin ? "grid-cols-7" : "grid-cols-6"}`}>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <ListChecks className="h-4 w-4" />
            {t("label.task_list")}
          </TabsTrigger>
          <TabsTrigger value="map" className="flex items-center gap-2">
            <Map className="h-4 w-4" />
            {t("button.map") || "Map View"}
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            {t("label.analysis")}
          </TabsTrigger>
          <TabsTrigger value="tracking" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {t("label.agent_tracking")}
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="contracts-admin" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {t("label.hard_collection_contracts_admin") || "Contracts (Admin)"}
            </TabsTrigger>
          )}
          <TabsTrigger value="my-contracts" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {t("label.hard_collection_contracts_my_contracts") || "My Contracts"}
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4" />
            {t("button.hard_collection_tabs_schedule")}
          </TabsTrigger>
        </TabsList>

        {/* Tasks List Tab */}
        <TabsContent value="list" className="space-y-6">
          {/* Advanced Filters and Controls */}
          <Card>
            <CardHeader>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <CardTitle className="flex items-center space-x-2">
                  <Filter className="h-5 w-5 text-blue-600" />
                  <span>{t("label.hard_collection_filters_title")}</span>
                  {filteredTasks.length !== fieldTasks.length && (
                    <Badge variant="secondary" className="ml-2">
                      {filteredTasks.length} / {fieldTasks.length}
                    </Badge>
                  )}
                </CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleRefresh}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {t("button.refresh")}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleShowMap}>
                    <Map className="h-4 w-4 mr-2" />
                    {t("button.map")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleOptimizeRoute}
                    disabled={selectedTasks.length < 2}
                  >
                    <Route className="h-4 w-4 mr-2" />
                    {t("button.route")}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleExport}>
                    <Download className="h-4 w-4 mr-2" />
                    {t("button.export")}
                  </Button>
                  <Button
                    onClick={handleCreateFieldTask}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {t("button.new_visit")}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Search and Filters Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                  {/* Search */}
                  <div className="relative lg:col-span-2">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder={t("label.hard_collection_filters_search_placeholder",
                      )}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {/* Status Filter */}
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.status")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("label.all_statuses")}
                      </SelectItem>
                      <SelectItem value="pending">
                        {t("label.pending")}
                      </SelectItem>
                      <SelectItem value="assigned">
                        {t("label.assigned")}
                      </SelectItem>
                      <SelectItem value="scheduled">
                        {t("label.scheduled")}
                      </SelectItem>
                      <SelectItem value="in_progress">
                        {t("button.in_progress")}
                      </SelectItem>
                      <SelectItem value="completed">
                        {t("label.completed")}
                      </SelectItem>
                      <SelectItem value="cancelled">
                        {t("label.cancelled")}
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Agent Filter */}
                  <Select value={agentFilter} onValueChange={setAgentFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("button.agent")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("label.hard_collection_filters_all_agents")}
                      </SelectItem>
                      {fieldAgents?.map((agent) => (
                        <SelectItem key={agent.id} value={String(agent.id)}>
                          {agent.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Priority Filter */}
                  <Select
                    value={priorityFilter}
                    onValueChange={setPriorityFilter}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.priority")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("label.hard_collection_filters_all_priorities")}
                      </SelectItem>
                      <SelectItem value="urgent">
                        {t("label.hard_collection_filters_priority_urgent")}
                      </SelectItem>
                      <SelectItem value="high">
                        {t("label.hard_collection_filters_priority_high")}
                      </SelectItem>
                      <SelectItem value="medium">
                        {t("label.hard_collection_filters_priority_medium")}
                      </SelectItem>
                      <SelectItem value="low">
                        {t("label.hard_collection_filters_priority_low")}
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Date Filter */}
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("button.label_date")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("label.hard_collection_filters_date_all_dates")}
                      </SelectItem>
                      <SelectItem value="today">
                        {t("label.today")}
                      </SelectItem>
                      <SelectItem value="tomorrow">
                        {t("label.tomorrow")}
                      </SelectItem>
                      <SelectItem value="this_week">
                        {t("label.this_week_mwvrbq")}
                      </SelectItem>
                      <SelectItem value="overdue">
                        {t("button.hard_collection_filters_date_overdue")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort and View Options */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">
                      {t("label.sort_by")}:
                    </span>
                    <Select
                      value={sortBy}
                      onValueChange={(value: any) => setSortBy(value)}
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date">
                          {t("label.by_date")}
                        </SelectItem>
                        <SelectItem value="priority">
                          {t("label.priority")}
                        </SelectItem>
                        <SelectItem value="status">
                          {t("label.status")}
                        </SelectItem>
                        <SelectItem value="agent">
                          {t("button.agent")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                      }
                    >
                      {sortOrder === "asc" ? "↑" : "↓"}
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">
                      {t("button.hard_collection_view_label")}:
                    </span>
                    <div className="flex border rounded-md">
                      <Button
                        variant={viewMode === "list" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("list")}
                        className="rounded-r-none"
                      >
                        {t("button.list")}
                      </Button>
                      <Button
                        variant={viewMode === "grid" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("grid")}
                        className="rounded-none border-x"
                      >
                        {t("button.grid")}
                      </Button>
                      <Button
                        variant={viewMode === "timeline" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("timeline")}
                        className="rounded-l-none"
                      >
                        {t("button.timeline")}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Bulk Actions */}
                {selectedTasks.length > 0 && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={true}
                          onCheckedChange={() => setSelectedTasks([])}
                        />
                        <span className="text-sm font-medium text-blue-800">
                          {selectedTasks.length}{" "}
                          {t("label.selected_count")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleBulkAssign}
                        >
                          <UserCheck className="h-4 w-4 mr-2" />
                          {t("button.assign_agent")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleOptimizeRoute}
                        >
                          <Route className="h-4 w-4 mr-2" />
                          {t("button.create_route")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleExport}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          {t("button.export")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleBulkDelete}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t("button.label_delete")}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tasks Display */}
          {viewMode === "list" && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {t("label.field_visits")} ({filteredTasks.length}{" "}
                    {t("button.items")})
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      <Target className="h-3 w-3 mr-1" />
                      {t("label.total")}: {fieldTasks.length}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="w-12">
                          <Checkbox
                            checked={
                              selectedTasks.length === filteredTasks.length &&
                              filteredTasks.length > 0
                            }
                            onCheckedChange={handleSelectAll}
                          />
                        </TableHead>
                        <TableHead>
                          {t("label.date_time")}
                        </TableHead>
                        <TableHead>
                          {t("message.debtor")}
                        </TableHead>
                        <TableHead>
                          {t("label.address")}
                        </TableHead>
                        <TableHead>{t("label.type_1k7dm")}</TableHead>
                        <TableHead>
                          {t("label.priority")}
                        </TableHead>
                        <TableHead>{t("button.agent")}</TableHead>
                        <TableHead>
                          {t("label.status")}
                        </TableHead>
                        <TableHead className="text-right">
                          {t("button.actions")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTasks.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-8">
                            <div className="flex flex-col items-center justify-center text-gray-500">
                              <MapPin className="h-12 w-12 mb-4 opacity-20" />
                              <p className="text-lg font-medium">
                                {t("label.no_tasks")}
                              </p>
                              <p className="text-sm">
                                {t("label.no_tasks_hint")}
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredTasks.map((task) => {
                          
                          const StatusIcon = getStatusIcon(task.status);
                          const isOverdue =
                            new Date(task.scheduledDate) < new Date() &&
                            task.status !== "completed";

                          return (
                            <TableRow
                              key={task.id}
                              className={`hover:bg-gray-50 transition-colors ${isOverdue ? "bg-red-50" : ""}`}
                            >
                              <TableCell>
                                <Checkbox
                                  checked={selectedTasks.includes(task.id)}
                                  onCheckedChange={(checked) =>
                                    handleSelectTask(
                                      task.id,
                                      checked as boolean,
                                    )
                                  }
                                />
                              </TableCell>
                              <TableCell>
                                <div className="text-sm">
                                  <div className="font-medium flex items-center gap-1">
                                    {formatDate(task.scheduledDate)}
                                    {isOverdue && (
                                      <AlertCircle className="h-3 w-3 text-red-600" />
                                    )}
                                  </div>
                                  <div className="text-gray-500 flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatTime(task.scheduledTime)}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">
                                    {task.debtorName}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {task.caseId}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-start space-x-1 max-w-xs">
                                  <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-sm line-clamp-2">
                                    {task.address || task.debtorAddress}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  {t(`calls.fieldVisit.types.${task.visitType}`) || task.visitType}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={`text-xs border ${getPriorityColor(task.priority)}`}
                                >
                                  {getPriorityIcon(task.priority)} {t(`hardCollection.priority.${task.priority}`) || task.priority}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <User className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm">
                                    {task.assignedAgent}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <StatusIcon
                                    className={`h-4 w-4 ${
                                      task.status === "completed"
                                        ? "text-green-600"
                                        : task.status === "cancelled"
                                          ? "text-red-600"
                                          : task.status === "in_progress"
                                            ? "text-orange-600"
                                            : "text-blue-600"
                                    }`}
                                  />
                                  <Badge
                                    variant={getStatusBadge(task.status)}
                                    className="text-xs"
                                  >
                                    {t(`hardCollection.filters.status.${task.status === "in_progress" ? "inProgress" : task.status}`) || task.status}
                                  </Badge>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center justify-end gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleViewTask(task)}
                                    title={t("button.hard_collection_view_label")}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditTask(task)}
                                    title={t("button.edit")}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  {task.debtorPhone && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        handleCallDebtor(task.debtorPhone)
                                      }
                                      title={t("button.call")}
                                    >
                                      <Phone className="h-4 w-4" />
                                    </Button>
                                  )}
                                  {task.coordinates && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        handleNavigate(task.coordinates)
                                      }
                                      title={t("button.navigate")}
                                    >
                                      <Navigation className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Grid View */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTasks.map((task) => {
                
                const StatusIcon = getStatusIcon(task.status);
                const isOverdue =
                  new Date(task.scheduledDate) < new Date() &&
                  task.status !== "completed";

                return (
                  <Card
                    key={task.id}
                    className={`hover:shadow-lg transition-all cursor-pointer ${isOverdue ? "border-red-300" : ""}`}
                    onClick={() => handleViewTask(task)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Checkbox
                              checked={selectedTasks.includes(task.id)}
                              onCheckedChange={(checked) =>
                                handleSelectTask(task.id, checked as boolean)
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                            <Badge
                              variant="outline"
                              className={`text-xs border ${getPriorityColor(task.priority)}`}
                            >
                              {getPriorityIcon(task.priority)} {t(`hardCollection.priority.${task.priority}`) || task.priority}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-lg">
                            {task.debtorName}
                          </h3>
                          <p className="text-sm text-gray-500">{task.caseId}</p>
                        </div>
                        <div
                          className={`p-2 rounded-full ${getStatusColor(task.status)}`}
                        >
                          <StatusIcon className="h-5 w-5" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>
                          {formatDate(task.scheduledDate)}
                        </span>
                        <Clock className="h-4 w-4 text-gray-400 ml-2" />
                        <span>{formatTime(task.scheduledTime)}</span>
                      </div>

                      <div className="flex items-start gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          {task.address || task.debtorAddress}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-gray-400" />
                        <span>{task.assignedAgent}</span>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t">
                        <Badge
                          variant={getStatusBadge(task.status)}
                          className="text-xs"
                        >
                          {task.status}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {t(`calls.fieldVisit.types.${task.visitType}`) || task.visitType}
                        </Badge>
                      </div>

                      <div
                        className="flex items-center gap-1 pt-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleEditTask(task)}
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          {t("button.edit")}
                        </Button>
                        {task.coordinates && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleNavigate(task.coordinates)}
                            title={t("button.navigate")}
                          >
                            <Navigation className="h-4 w-4" />
                          </Button>
                        )}
                        {task.debtorPhone && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCallDebtor(task.debtorPhone)}
                            title={t("button.call")}
                          >
                            <Phone className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Timeline View */}
          {viewMode === "timeline" && (
            <Card>
                <CardHeader>
              <CardTitle>{t("label.hard_collection_timeline_title")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {filteredTasks.reduce((acc: any, task) => {
                    const date = formatDate(task.scheduledDate);
                    if (!acc[date]) acc[date] = [];
                    acc[date].push(task);
                    return acc;
                  }, {}) &&
                    Object.entries(
                      filteredTasks.reduce((acc: any, task) => {
                        const date = formatDate(task.scheduledDate);
                        if (!acc[date]) acc[date] = [];
                        acc[date].push(task);
                        return acc;
                      }, {}),
                    ).map(([date, tasks]: [string, any]) => (
                      <div
                        key={date}
                        className="relative pl-8 pb-6 border-l-2 border-blue-200"
                      >
                        <div className="absolute -left-3 top-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                          <Calendar className="h-3 w-3 text-white" />
                        </div>
                        <div className="mb-4">
                          <h3 className="font-semibold text-lg">{date}</h3>
                          <p className="text-sm text-gray-500">
                            {tasks.length} {t("label.tasks")}
                          </p>
                        </div>
                        <div className="space-y-3">
                          {tasks.map((task: any) => {
                            const StatusIcon = getStatusIcon(task.status);
                            return (
                              <div
                                key={task.id}
                                className="p-4 bg-white border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => handleViewTask(task)}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Clock className="h-4 w-4 text-gray-400" />
                                      <span className="font-medium">
                                        {formatTime(task.scheduledTime)}
                                      </span>
                                      <Badge
                                        variant="outline"
                                        className={`text-xs border ${getPriorityColor(task.priority)}`}
                                      >
                                        {getPriorityIcon(task.priority)}
                                      </Badge>
                                    </div>
                                    <h4 className="font-semibold">
                                      {task.debtorName}
                                    </h4>
                                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                      <MapPin className="h-3 w-3" />
                                      {task.address || task.debtorAddress}
                                    </p>
                                    <div className="flex items-center gap-2 mt-2">
                                      <User className="h-3 w-3 text-gray-400" />
                                      <span className="text-sm">
                                        {task.assignedAgent}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex flex-col items-end gap-2">
                                    <div
                                      className={`p-2 rounded-full ${getStatusColor(task.status)}`}
                                    >
                                      <StatusIcon className="h-4 w-4" />
                                    </div>
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {task.visitType}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <FieldVisitAnalytics />
        </TabsContent>

        {/* Tracking Tab */}
        <TabsContent value="tracking" className="space-y-6">
          <FieldAgentTracker />
        </TabsContent>

        {/* Map View Tab */}
        <TabsContent value="map" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5 text-blue-600" />
                {t("label.map_view")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <MapPin className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">{t("label.map_view_coming_soon")}</p>
                <p className="text-sm">{t("label.real_time_field_visit_tracking_on_map")}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contracts (Admin) Tab */}
        {isAdmin && (
          <TabsContent value="contracts-admin" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Lock className="h-6 w-6 text-blue-600" />
                {t("label.hard_collection_contracts_admin") || "Contracts (Admin)"}
              </h2>
            </div>
            {/* Use the previously working contracts tab wrapper */}
            <ContractDocumentsTab />
          </TabsContent>
        )}

        {/* My Contracts Tab */}
        <TabsContent value="my-contracts" className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <FileText className="h-6 w-6 text-blue-600" />
              {t("label.my_contracts")}
            </h2>
          </div>

          {/* Metric Cards */}
          {(() => {
            
            const totalContractsCount = filteredContractRows.length;
            const activeContractsCount = filteredContractRows.filter(
              (row) => row.contract?.status === "active",
            ).length;
            const expiringSoonContractsCount = filteredContractRows.filter((row) => {
              const expiryDate = row.contract?.expiryDate
                ? new Date(row.contract.expiryDate)
                : null;
              if (!expiryDate) return false;
              const today = new Date();
              const daysUntilExpiry = Math.floor(
                (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
              );
              return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
            }).length;
            const expiredContractsCount = filteredContractRows.filter(
              (row) => row.contract?.status === "expired",
            ).length;
            return (
              <div className="grid grid-cols-4 gap-4">
                <Card className="border-border">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                      <p className="text-2xl font-bold text-foreground">
                        {totalContractsCount}
                      </p>
                      <p className="text-sm text-muted-foreground">{t("message.total_contracts")}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                      <p className="text-2xl font-bold text-foreground">
                        {activeContractsCount}
                      </p>
                      <p className="text-sm text-muted-foreground">{t("message.active")}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                      <p className="text-2xl font-bold text-foreground">
                        {expiringSoonContractsCount}
                      </p>
                      <p className="text-sm text-muted-foreground">{t("message.expiring_soon")}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <XCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
                      <p className="text-2xl font-bold text-foreground">
                        {expiredContractsCount}
                      </p>
                      <p className="text-sm text-muted-foreground">{t("message.expired")}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })()}

          {/* Contract List Section */}
          <Card>
            <CardHeader>
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  {t("label.contract_list")}
                </CardTitle>
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t("label.search_contracts")}
                    className="pl-10"
                    value={contractSearchTerm}
                    onChange={(e) => setContractSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loadingMyContracts ? (
                <div className="text-center py-8 text-gray-500">
                  {t("button.common_loading")}
                </div>
              ) : filteredContractRows.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto opacity-30 mb-4" />
                  <p className="text-gray-500">
                    {isAdmin
                      ? "No contracts assigned by you yet"
                      : "No contracts assigned to you"}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("label.contract_title")}</TableHead>
                        {isAdmin && <TableHead>{t("label.assigned_field_agent")}</TableHead>}
                        <TableHead>{t("label.status")}</TableHead>
                        <TableHead>{t("label.activated_date")}</TableHead>
                        <TableHead>{t("label.expiry_date")}</TableHead>
                        <TableHead>{t("label.remaining_days")}</TableHead>
                        <TableHead className="text-right">{t("button.actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredContractRows.map(({ contract, assignmentAgent, rowKey }) => {
                        
                        const expiryDate = contract.expiryDate
                          ? new Date(contract.expiryDate)
                          : null;
                        const today = new Date();
                        const daysRemaining = expiryDate
                          ? Math.floor(
                            (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                          )
                          : null;

                        return (
                          <TableRow key={rowKey}>
                            <TableCell className="font-medium">
                              {contract.title}
                            </TableCell>
                            {isAdmin && (
                              <TableCell>
                                <div className="text-sm font-semibold text-foreground">
                                  {assignmentAgent?.name || assignmentAgent?.username || "Field Agent"}
                                </div>
                                {assignmentAgent?.email && (
                                  <p className="text-xs text-muted-foreground">
                                    {assignmentAgent.email}
                                  </p>
                                )}
                              </TableCell>
                            )}
                            <TableCell>
                              <Badge
                                className={
                                  contract.status === "active"
                                    ? "bg-cyan-500 text-white"
                                    : contract.status === "expired"
                                      ? "bg-red-500 text-white"
                                      : "bg-gray-500 text-white"
                                }
                              >
                                {contract.status || "Draft"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {contract.assignedDate
                                ? new Date(contract.assignedDate).toLocaleDateString()
                                : "-"}
                            </TableCell>
                            <TableCell>{expiryDate ? expiryDate.toLocaleDateString() : "-"}</TableCell>
                            <TableCell>
                              {daysRemaining !== null ? (
                                <span
                                  className={`flex items-center gap-1 ${
                                    daysRemaining < 0
                                      ? "text-red-500"
                                      : daysRemaining <= 30
                                        ? "text-yellow-500"
                                        : "text-green-500"
                                  }`}
                                >
                                  <Clock className="h-4 w-4" />
                                  {daysRemaining < 0 ? "Expired" : `${daysRemaining} days`}
                                </span>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewContract(contract)}
                                  title={t("button.hard_collection_view_label")}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDownloadContract(contract)}
                                  title={t("button.call_log_actions_download_button")}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                {isAdmin && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() =>
                                        toast({
                                          title: t("button.renew_pending"),
                                          description:
                                            t("button.renew_functionality_is_still_under_discussion"),
                                        })
                                      }
                                      title={t("button.renew")}
                                    >
                                      <RefreshCw className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={
                                        adminActionLoading?.contractId === contract.id &&
                                        adminActionLoading?.agentId === assignmentAgent?.id
                                      }
                                      onClick={() =>
                                        handleRevokeAssignment(contract, assignmentAgent)
                                      }
                                      title={t("button.revoke")}
                                    >
                                      <Trash2 className="h-4 w-4 text-red-500" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-blue-600" />
                {t("label.hard_collection_schedule_weekly")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg font-medium">
                  {t("label.hard_collection_schedule_title")}
                </p>
                <p className="text-sm">
                  {t("label.coming_soon")}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

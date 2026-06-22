import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api";
import { ApiResponse } from "@/types/api";
import { FieldAgent as FieldAgentType, FieldTaskFormData, HardCollectionCase } from "@/types/hardCollection";
import { UserLiveStatus, User as UserType } from "@/types/user";
import { formatCurrency } from "@/utils/hardCollectionUtils";
import {
    Activity,
    AlertTriangle,
    CheckCircle,
    Flag,
    Phone,
    Search,
    ShoppingBag,
    Target,
    TrendingUp,
    Users,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

interface CaseAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCases: string[];
  cases: HardCollectionCase[];
  onAssign: (assignments: CaseAssignment[]) => Promise<void>;
}

interface CaseAssignment {
  caseId: string;
  assignedTo: string;
  assignedAgentName?: string;
  assignedBy: string;
  assignmentDate: string;
  priority: "low" | "medium" | "high" | "urgent";
  dueDate?: string;
  notes?: string;
  workload?: number;
  visitType?: FieldTaskFormData["visitType"];
  scheduledTime?: string;
}

interface CollectorPerformance {
  userId: string;
  activeCases: number;
  completedCases: number;
  successRate: number;
  avgResolutionTime: number;
  totalCollected: number;
  workloadScore: number;
  availabilityScore: number;
  skillScore: number;
}

interface AssignableAgent {
  id: string;
  name: string;
  role: string;
  role_slug?: string;
  status: "active" | "inactive" | string;
  liveStatus: UserLiveStatus;
  designation?: string;
  ext?: string;
  phone?: string;
  callsToday?: number;
  callsMade?: number;
  callSuccessRate?: number;
  avgCallDuration?: number;
  amountCollected?: number;
  activeTasks?: number;
  fieldAgentId?: number;
  fieldAgentStatus?: FieldAgentType["status"];
  source: "user" | "fieldAgent";
}

// Helper function to normalize role names from backend to frontend format
const normalizeRole = (role: string | undefined, roleSlug?: string | undefined): string => {
  const slug = roleSlug?.toLowerCase() || role?.toLowerCase() || "";
  // Map backend role names/slugs to frontend format
  const roleMap: Record<string, string> = {
    "collector": "collector",
    "field_agent": "field_agent",
    "field-agent": "field_agent",
    "supervisor": "supervisor",
    "team_leader": "team_leader",
    "team-leader": "team_leader",
    "teamleader": "team_leader",
    "manager": "manager",
    "director": "director",
    "auditor": "auditor",
  };
  return roleMap[slug] || slug;
};

export const CaseAssignmentDialog: React.FC<CaseAssignmentDialogProps> = ({
  open,
  onOpenChange,
  selectedCases,
  cases,
  onAssign,
}) => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [assignmentType, setAssignmentType] = useState<
    "individual" | "bulk" | "smart"
  >("bulk");
  const [priority, setPriority] = useState<
    "low" | "medium" | "high" | "urgent"
  >("medium");
  const [dueDate, setDueDate] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterRole, setFilterRole] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("available");
  const [sortBy, setSortBy] = useState<"workload">("workload");
  const [individualAssignments, setIndividualAssignments] = useState<
    Record<string, string>
  >({});
  const [smartAssignmentEnabled, setSmartAssignmentEnabled] =
    useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [agents, setAgents] = useState<AssignableAgent[]>([]);
  const [fieldAgentProfiles, setFieldAgentProfiles] = useState<FieldAgentType[]>([]);
  const [loadingAgents, setLoadingAgents] = useState<boolean>(true);
  const [regionFilter, setRegionFilter] = useState<string>("");
  const [districtFilter, setDistrictFilter] = useState<string>("");

  // Fetch assignable agents and linked field agent IDs from API
  useEffect(() => {
    
    const fetchAgents = async () => {
      
      if (!open) return;

      setLoadingAgents(true);
      try {
        const usersResponse: ApiResponse<UserType[]> = await apiClient.get(
          API_ENDPOINTS.USERS,
        );
        const assignableAgents: AssignableAgent[] = [];
        if (usersResponse.success && usersResponse.data) {
          usersResponse.data.forEach((user) => {
            const normalizedRole = normalizeRole(user.role, user.role_slug);
            if (
              user.status === "active" &&
              ["collector", "field_agent", "supervisor", "team_leader"].includes(
                normalizedRole,
              )
            ) {
              assignableAgents.push({
                id: String(user.id),
                name: user.name,
                role: user.role,
                role_slug: user.role_slug,
                status: user.status,
                liveStatus: user.liveStatus || "available",
                designation: user.designation,
                ext: user.ext,
                phone: user.contact,
                callsToday: user.callsToday,
                callsMade: user.callsMade,
                callSuccessRate: user.callSuccessRate,
                avgCallDuration: user.avgCallDuration,
                amountCollected: user.amountCollected,
                activeTasks: user.activeTasks || 0,
                source: "user",
              });
            }
          });
        }

        setFieldAgentProfiles([]);
        setAgents(assignableAgents);
      } catch (error) {
        console.error("Error fetching agents:", error);
        setAgents([]);
        toast({
          title: t("message.error"),
          description: t("message.failed_to_load_agents"),
          variant: "destructive",
        });
      } finally {
        setLoadingAgents(false);
      }
    };

    fetchAgents();
  }, [open, t, toast]);

  // Get selected cases data
  const selectedCasesData = useMemo(
    () => cases.filter((c) => selectedCases.includes(c.id)),
    [cases, selectedCases],
  );

  const regionOptions = useMemo(() => {
    const regions = selectedCasesData
      .map((caseItem) => caseItem.region?.trim())
      .filter((value): value is string => Boolean(value));
    return Array.from(new Set(regions)).sort((a, b) => a.localeCompare(b));
  }, [selectedCasesData]);

  const districtOptions = useMemo(() => {
    const filteredByRegion = regionFilter
      ? selectedCasesData.filter((caseItem) => caseItem.region?.trim() === regionFilter)
      : selectedCasesData;
    const districts = filteredByRegion
      .map((caseItem) => caseItem.district?.trim())
      .filter((value): value is string => Boolean(value));
    return Array.from(new Set(districts)).sort((a, b) => a.localeCompare(b));
  }, [selectedCasesData, regionFilter]);

  const filteredSelectedCases = useMemo(() => {
    return selectedCasesData.filter((caseItem) => {
      if (regionFilter && caseItem.region?.trim() !== regionFilter) {
        return false;
      }
      if (districtFilter && caseItem.district?.trim() !== districtFilter) {
        return false;
      }
      return true;
    });
  }, [selectedCasesData, regionFilter, districtFilter]);

  const filteredTotalAmount = filteredSelectedCases.reduce(
    (sum, c) => sum + c.currentBalance,
    0,
  );
  const avgAmount = filteredSelectedCases.length
    ? filteredTotalAmount / filteredSelectedCases.length
    : 0;
  const highCount = filteredSelectedCases.filter((c) => c.priority === "high").length;
  const mediumCount = filteredSelectedCases.filter((c) => c.priority === "medium").length;
  const lowCount = filteredSelectedCases.filter((c) => c.priority === "low").length;

  useEffect(() => {
    setIndividualAssignments((prev) => {
      const prevEntries = Object.entries(prev);
      const allowedIds = new Set(filteredSelectedCases.map((caseItem) => caseItem.id));
      const filteredEntries = prevEntries.filter(([caseId]) => allowedIds.has(caseId));
      if (filteredEntries.length === prevEntries.length) {
        return prev;
      }
      return Object.fromEntries(filteredEntries);
    });
  }, [filteredSelectedCases]);

  useEffect(() => {
    if (regionFilter && !regionOptions.includes(regionFilter)) {
      setRegionFilter("");
    }
  }, [regionFilter, regionOptions]);

  useEffect(() => {
    if (districtFilter && !districtOptions.includes(districtFilter)) {
      setDistrictFilter("");
    }
  }, [districtFilter, districtOptions]);

  useEffect(() => {
    setSmartAssignmentEnabled(false);
  }, [regionFilter, districtFilter]);

  // Filter agents (collectors, field agents, supervisors, etc.)
  const filteredAgents = agents.filter((agent) => {
    if (
      searchTerm &&
      !agent.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      return false;
    }
    if (filterRole !== "all" && normalizeRole(agent.role, agent.role_slug) !== filterRole) {
      return false;
    }
    if (filterStatus !== "all") {
      if (filterStatus === "available" && agent.liveStatus !== "Available") {
        return false;
      }
      if (filterStatus === "busy" && agent.liveStatus === "Available") {
        return false;
      }
    }
    return true;
  });

  const parseNumericValue = (value?: string | number | null): number => {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  };

  // Get performance data for a collector or field agent
  const getPerformanceData = (
    userId: string,
  ): CollectorPerformance | undefined => {
    const agent = agents.find((a) => a.id === userId);
    if (!agent) return undefined;

    // Use actual agent data from backend (users are now unified with roles)
    const assignedTasks = agent.callsToday ?? 0;
    const completedTasks = agent.callsMade ?? 0;
    const successRate = agent.callSuccessRate || 0;
    const avgResolutionMinutes = Math.floor((agent.avgCallDuration || 720) / 60);

    return {
      userId: agent.id,
      activeCases: agent.activeTasks ?? 0, // ✅ Use real active tasks count from backend
      completedCases: completedTasks,
      successRate,
      avgResolutionTime: avgResolutionMinutes,
      totalCollected: agent.amountCollected || 0,
      workloadScore: Math.min(100, Math.floor((agent.activeTasks || assignedTasks || 0) * 1.5)),
      availabilityScore:
        agent.liveStatus === "Available"
          ? 95
          : agent.liveStatus === "On Call"
            ? 70
            : 50,
      skillScore: successRate, // ✅ Show actual success rate without fallback
    };
  };

  const sortedAgents = [...filteredAgents].sort((a, b) => {
    if (sortBy === "workload") {
      const perfA = getPerformanceData(a.id);
      const perfB = getPerformanceData(b.id);
      const wa = perfA?.workloadScore ?? 100;
      const wb = perfB?.workloadScore ?? 100;
      // Ascending: least workload first
      return wa - wb;
    }
    return 0;
  });

  // Smart assignment algorithm
  const generateSmartAssignments = (
    casesToAssign: HardCollectionCase[],
  ): Record<string, string> => {
    const assignments: Record<string, string> = {};
    const availableAgents = filteredAgents.filter(
      (c) => c.liveStatus === "Available",
    );

    if (availableAgents.length === 0) {
      return assignments;
    }

    // Sort agents by workload score (lower is better for assignment)
    const sortedAgents = availableAgents.sort((a, b) => {
      const perfA = getPerformanceData(a.id);
      const perfB = getPerformanceData(b.id);
      return (perfA?.workloadScore || 100) - (perfB?.workloadScore || 100);
    });

    // Distribute cases evenly
    casesToAssign.forEach((caseItem, index) => {
      const agentIndex = index % sortedAgents.length;
      assignments[caseItem.id] = sortedAgents[agentIndex].id;
    });

    return assignments;
  };

  // Handle smart assignment
  const handleSmartAssignment = () => {
    
    if (filteredSelectedCases.length === 0) {
      toast({
        title: t("message.error"),
        description: t("message.no_matching_cases"),
        variant: "destructive",
      });
      return;
    }

    const smartAssignments = generateSmartAssignments(filteredSelectedCases);
    setIndividualAssignments(smartAssignments);
    setAssignmentType("individual");
    setSmartAssignmentEnabled(true);

    toast({
      title: t("button.smart_button"),
      description: t("message.smart_assignment_description").replace("{count}", filteredSelectedCases.length.toString()),
      duration: 3000,
    });
  };

  // Handle assignment submission
  const handleAssign = async () => {
    
    if (filteredSelectedCases.length === 0) {
      toast({
        title: t("message.error"),
        description: t("message.no_matching_cases"),
        variant: "destructive",
      });
      return;
    }

    if (assignmentType === "bulk" && !selectedAgent) {
      toast({
        title: t("message.error"),
        description: t("message.please_select_agent"),
        variant: "destructive",
      });
      return;
    }

    if (assignmentType === "individual") {
      const unassignedCases = filteredSelectedCases.filter(
        (caseItem) => !individualAssignments[caseItem.id],
      );
      if (unassignedCases.length > 0) {
        toast({
          title: t("message.error"),
          description: t("message.please_assign_all_cases"),
          variant: "destructive",
        });
        return;
      }
    }

    setLoading(true);

    try {
      const assignments: CaseAssignment[] = [];
      const targetCaseIds = new Set(filteredSelectedCases.map((caseItem) => caseItem.id));

      if (assignmentType === "bulk") {
        const selectedAgentDetails = agents.find((agent) => agent.id === selectedAgent);
        if (!selectedAgentDetails) {
          toast({
            title: t("message.error"),
            description: t("message.selected_agent_not_found"),
            variant: "destructive",
          });
          return;
        }

        filteredSelectedCases.forEach((caseItem) => {
          assignments.push({
            caseId: caseItem.id,
            assignedTo: selectedAgentDetails.id,
            assignedAgentName: selectedAgentDetails.name,
            assignedBy: "current_user",
            assignmentDate: new Date().toISOString(),
            priority,
            dueDate: dueDate || undefined,
            notes: notes || undefined,
          });
        });
      } else {
        Object.entries(individualAssignments).forEach(([caseId, agentId]) => {
          if (!targetCaseIds.has(caseId)) return;

          const agentDetails = agents.find((agent) => agent.id === agentId);
          if (!agentDetails) {
            console.warn("Skipping assignment - agent not found", {
              caseId,
              agentId,
            });
            return;
          }

          assignments.push({
            caseId,
            assignedTo: agentDetails.id,
            assignedAgentName: agentDetails.name,
            assignedBy: "current_user",
            assignmentDate: new Date().toISOString(),
            priority,
            dueDate: dueDate || undefined,
            notes: notes || undefined,
          });
        });
      }

      if (assignments.length === 0) {
        toast({
          title: t("message.error"),
          description: t("message.no_agents_found"),
          variant: "destructive",
        });
        return;
      }

      await onAssign(assignments);

      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.assignment_success").replace("{count}", assignments.length.toString()),
        duration: 3000,
      });

      onOpenChange(false);

      setSelectedAgent("");
      setAssignmentType("bulk");
      setPriority("medium");
      setDueDate("");
      setNotes("");
      setIndividualAssignments({});
      setSmartAssignmentEnabled(false);
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.hard_collection_assignment_error_description"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Reset form when dialog closes
  useEffect(() => {
    
    if (!open) {
      setSelectedAgent("");
      setAssignmentType("bulk");
      setPriority("medium");
      setDueDate("");
      setNotes("");
      setSearchTerm("");
      setFilterRole("all");
      setFilterStatus("available");
      setIndividualAssignments({});
      setSmartAssignmentEnabled(false);
    }
  }, [open]);

  const mapFieldAgentStatusToLiveStatus = (
    status?: FieldAgentType["status"],
  ): UserLiveStatus => {
    switch (status) {
      case "active":
        return "Available";
      case "on_visit":
        return "On Call";
      case "break":
        return "Break";
      case "offline":
        return "Offline";
      default:
        return "Available";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available":
        return "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-950/50";
      case "On Call":
        return "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-950/50";
      case "Break":
        return "text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-950/50";
      case "Offline":
        return "text-muted-foreground bg-muted";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  const getWorkloadColor = (score: number) => {
    if (score <= 50) return "text-green-600 dark:text-green-400";
    if (score <= 75) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getRoleLabel = (role: string, roleSlug?: string) => {
    
    const normalized = normalizeRole(role, roleSlug);
    switch (normalized) {
      case "collector":
        return t("label.collector");
      case "field_agent":
        return t("label.field_agent");
      case "supervisor":
        return t("label.role_supervisor");
      case "team_leader":
        return t("label.team_leader");
      case "manager":
        return t("label.manager");
      case "director":
        return t("label.director");
      case "auditor":
        return t("label.auditor");
      default:
        return role;
    }
  };

  const getRoleBadgeColor = (role: string, roleSlug?: string) => {
    const normalized = normalizeRole(role, roleSlug);
    switch (normalized) {
      case "collector":
        return "bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400";
      case "field_agent":
        return "bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400";
      case "supervisor":
        return "bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-400";
      case "team_leader":
        return "bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400";
      case "manager":
        return "bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400";
      case "director":
        return "bg-muted text-muted-foreground";
      case "auditor":
        return "bg-yellow-100 dark:bg-yellow-950/50 text-yellow-700 dark:text-yellow-400";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>{t("label.hard_collection_assignment_title")}</span>
          </DialogTitle>
          <DialogDescription>
            {t("label.hard_collection_assignment_description")
              .replace("{count}", String(filteredSelectedCases.length))
              .replace("{amount}", formatCurrency(filteredTotalAmount))}
            {filteredSelectedCases.length !== selectedCases.length && (
              <p className="mt-2 text-xs text-muted-foreground">
                {t("label.filtered_note")
                  .replace("{filtered}", String(filteredSelectedCases.length))
                  .replace("{total}", String(selectedCases.length))}
              </p>
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Selected Cases Summary - Top Bar matching design */}
        <Card className="rounded-xl border border-border bg-muted">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Total Cases */}
              <div className="flex items-center space-x-3">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("label.hard_collection_assignment_total_cases")}</p>
                  <p className="text-xl font-bold text-primary">{filteredSelectedCases.length}</p>
                </div>
              </div>

              {/* Avg. Amount */}
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("label.avg_amount")}</p>
                  <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(avgAmount)}</p>
                </div>
              </div>

              {/* High Priority */}
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("label.hard_collection_assignment_high_priority")}</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">{highCount}</p>
                </div>
              </div>

              {/* Medium Priority */}
              <div className="flex items-center space-x-3">
                <Flag className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("label.hard_collection_assignment_medium_priority")}</p>
                  <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{mediumCount}</p>
                </div>
              </div>

              {/* Low Priority */}
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-xs text-muted-foreground">{t("label.hard_collection_assignment_low_priority")}</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">{lowCount}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-4">
          {/* Left Panel - Assignment Configuration */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("label.hard_collection_assignment_type")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs
                  value={assignmentType}
                  onValueChange={(value) => setAssignmentType(value as any)}
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="bulk" className="text-xs">
                      {t("label.bulk")}
                    </TabsTrigger>
                    <TabsTrigger value="individual" className="text-xs">
                      {t("label.individual")}
                    </TabsTrigger>
                    <TabsTrigger value="smart" className="text-xs">
                      {t("label.smart")}
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="bulk" className="space-y-3">
                    <div>
                      <Label htmlFor="bulk-agent">{t("label.hard_collection_assignment_select_agent")}</Label>
                      <Select
                        value={selectedAgent}
                        onValueChange={setSelectedAgent}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("label.hard_collection_assignment_select_agent")} />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredAgents.map((agent) => (
                            <SelectItem key={agent.id} value={agent.id}>
                              <div className="flex items-center space-x-2">
                                <span>{agent.name}</span>
                                <Badge
                                  variant="outline"
                                  className={getStatusColor(agent.liveStatus)}
                                >
                                  {agent.liveStatus}
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>

                  <TabsContent value="individual" className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      {t("label.individual_description")}
                    </p>
                  </TabsContent>

                  <TabsContent value="smart" className="space-y-3">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {t("label.smart_description")}
                      </p>
                      <Button
                        onClick={handleSmartAssignment}
                        variant="outline"
                        size="sm"
                        className="w-full"
                        disabled={filteredSelectedCases.length === 0}
                      >
                        <Target className="h-4 w-4 mr-2" />
                        {t("button.smart_button")}
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>

                <Separator />

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="priority">{t("label.hard_collection_assignment_priority")}</Label>
                    <Select
                      value={priority}
                      onValueChange={(value) => setPriority(value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">{t("label.low")}</SelectItem>
                        <SelectItem value="medium">{t("label.medium")}</SelectItem>
                        <SelectItem value="high">{t("label.high")}</SelectItem>
                        <SelectItem value="urgent">{t("label.urgent")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="due-date">{t("label.hard_collection_assignment_due_date")}</Label>
                    <Input
                      id="due-date"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="notes">{t("label.hard_collection_assignment_notes")}</Label>
                    <Textarea
                      id="notes"
                      placeholder={t("label.calls_removal_form_notes")}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("label.location_filter_title")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="assignment-region">{t("label.region")}</Label>
                  <Select
                    value={regionFilter}
                    onValueChange={(value) => setRegionFilter(value)}
                    disabled={regionOptions.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.any_region")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t("label.any_region")}</SelectItem>
                      {regionOptions.map((region) => (
                        <SelectItem key={region} value={region}>
                          {region}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="assignment-district">{t("label.district")}</Label>
                  <Select
                    value={districtFilter}
                    onValueChange={(value) => setDistrictFilter(value)}
                    disabled={districtOptions.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.any_district")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t("label.any_district")}</SelectItem>
                      {districtOptions.map((district) => (
                        <SelectItem key={district} value={district}>
                          {district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {filteredSelectedCases.length === 0 && (
                  <p className="text-xs text-destructive">
                    {t("message.no_matching_cases")}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Collectors List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filters */}
            <Card>
              <CardContent className="p-4">

                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder={t("label.search_agent")}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={filterRole} onValueChange={setFilterRole}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("label.all_types")}</SelectItem>
                      <SelectItem value="collector">{t("label.collectors")}</SelectItem>
                      <SelectItem value="field_agent">
                        {t("label.field_agents")}
                      </SelectItem>
                      <SelectItem value="supervisor">{t("label.supervisors")}</SelectItem>
                      <SelectItem value="team_leader">
                        {t("label.team_leaders")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("label.hard_collection_assignment_all_status")}</SelectItem>
                      <SelectItem value="available">{t("label.available")}</SelectItem>
                      <SelectItem value="busy">{t("label.busy")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{t("label.sort_by")}</span>
                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="workload">{t("label.workload")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Agents List */}
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {loadingAgents ? (
                  <div className="flex flex-col items-center justify-center h-64 space-y-3">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-muted-foreground">{t("button.common_loading")}</p>
                  </div>
                ) : filteredAgents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 space-y-3">
                    <Users className="h-16 w-16 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">{t("message.no_agents_found")}</p>
                  </div>
                ) : (
                  sortedAgents.map((agent) => {
                    
                  const performance = getPerformanceData(agent.id);
                  const successRateDisplay = performance?.successRate ?? agent.callSuccessRate ?? 0;
                  const usedPercent = Math.min(100, Math.max(0, performance?.workloadScore ?? 0));
                  const availablePercent = 100 - usedPercent;
                  const isSelected =
                    assignmentType === "bulk"
                      ? selectedAgent === agent.id
                      : Object.values(individualAssignments).includes(agent.id);

                  return (
                    <Card
                      key={agent.id}
                      className={`cursor-pointer transition-all hover:bg-accent hover:shadow-md ${
                        isSelected ? "ring-2 ring-primary bg-primary/10 dark:bg-primary/20" : ""
                      }`}
                      onClick={() => {
                        if (assignmentType === "bulk") {
                          setSelectedAgent(agent.id);
                        }
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                              {agent.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-medium">{agent.name}</h4>
                                <Badge
                                  variant="outline"
                                  className={getStatusColor(agent.liveStatus)}
                                >
                                  {agent.liveStatus}
                                </Badge>
                                <Badge
                                  className={`text-xs ${getRoleBadgeColor(agent.role, agent.role_slug)}`}
                                >
                                  {getRoleLabel(agent.role, agent.role_slug)}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {agent.designation || (agent.source === "fieldAgent" ? "Field Agent" : "")}
                              </p>
                              <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                                <span className="flex items-center">
                                  <Phone className="h-3 w-3 mr-1" />
                                  {agent.ext || agent.phone || "-"}
                                </span>
                                <span className="flex items-center">
                                  <Activity className="h-3 w-3 mr-1" />
                                  {successRateDisplay}% {t("label.hard_collection_outcome_success_rate")}
                                </span>
                              </div>
                            </div>
                          </div>

                          {assignmentType === "individual" && (
                            <div className="ml-4">
                              <Select
                                value={
                                  Object.entries(individualAssignments).find(
                                    ([_, agentId]) => agentId === agent.id,
                                  )?.[0] || ""
                                }
                                onValueChange={(caseId) => {
                                  if (caseId) {
                                    setIndividualAssignments((prev) => ({
                                      ...prev,
                                      [caseId]: agent.id,
                                    }));
                                  }
                                }}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue placeholder={t("label.select_case")} />
                                </SelectTrigger>
                                <SelectContent>
                                  {filteredSelectedCases.map((caseItem) => (
                                    <SelectItem
                                      key={caseItem.id}
                                      value={caseItem.id}
                                      disabled={
                                        !!(
                                          individualAssignments[caseItem.id] &&
                                          individualAssignments[caseItem.id] !==
                                            agent.id
                                        )
                                      }
                                    >
                                      {caseItem.debtorName}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        </div>

                        {performance && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              <div>
                                <p className="text-muted-foreground">{t("label.hard_collection_assignment_active_cases")}</p>
                                <p
                                  className={`font-medium ${getWorkloadColor(performance.workloadScore)}`}
                                >
                                  {performance.activeCases}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">{t("button.agent_tracker_success")}</p>
                                <p className="font-medium text-green-600 dark:text-green-400">
                                  {performance.successRate}%
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">{t("label.collected")}</p>
                                <p className="font-medium text-blue-600 dark:text-blue-400">
                                  {formatCurrency(performance.totalCollected)}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">{t("label.workload")}</p>
                                <p
                                  className={`font-medium ${getWorkloadColor(performance.workloadScore)}`}
                                >
                                  {performance.workloadScore}%
                                </p>
                              </div>
                            </div>
                            {/* Capacity bar */}
                            <div className="mt-4">
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>{t("label.capacity")}</span>
                                <span className="text-amber-600 dark:text-amber-400">{availablePercent}% {t("label.available")}</span>
                              </div>
                              <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden border border-border">
                                <div
                                  style={{ width: `${usedPercent}%` }}
                                  className="h-full bg-amber-500"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("button.cancel")}
          </Button>
          <Button onClick={handleAssign} disabled={loading || filteredSelectedCases.length === 0}>
            {loading ? (
              <>
                <Activity className="h-4 w-4 mr-2 animate-spin" />
                {t("button.assigning")}
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {t("button.assign_count").replace("{count}", String(filteredSelectedCases.length))}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

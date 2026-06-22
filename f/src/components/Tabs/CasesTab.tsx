import CallingDialog from "@/components/CallingDialog";
import { CaseActions } from "@/components/CaseActions";
import { CaseFilters } from "@/components/CaseFilters";
import { AddCasesDialog } from "@/components/Dialogs/AddCasesDialog";
import { Alert, AlertDescription } from "@/components/ui/alert.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { MultiSelect } from "@/components/ui/multi-select";
import { CompletePagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.tsx";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import { useLanguage } from "@/contexts/LanguageContext.tsx";
import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import apiClient from "@/lib/api";
import { CaseStatus, HardCollectionCase } from "@/types/hardCollection.ts";
import { formatCurrency } from "@/utils/hardCollectionUtils";
import {
  BarChart3,
  Brain,
  CheckCircle,
  DollarSign,
  Eye,
  FileText,
  Loader2,
  MoreHorizontal,
  Phone,
  PlayCircle,
  Plus,
  RefreshCw,
  Settings,
  TrendingUp,
  Users
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext.tsx";
import { BulkCaseFilter, CaseQueryParams, caseService } from "../../services/caseService";
import { getProfessionalTranslation } from "../../utils/translations.tsx";

/**
 * Cases tab component
 *
 * Displays and manages debt collection cases
 */
// Agent interface
interface Agent {
  id: string;
  name: string;
  email: string;
  role?: string;
}

// Campaign settings interface
interface CampaignSettings {
  fetchNumber: number;
  availableNumbersOnly: boolean;
  campaignName: string;
  campaignType: "ivr_dialer" | "preview_dialer" | "predictive_dialer" | 'ai_dialer' | 'ivr_template';
  autoCreateCampaign: boolean;
  predictiveMode: boolean;
  dialRatio: number;
  maxConcurrentCalls: number;
  scheduleTime: string;
  campaignPriority: "high" | "medium" | "low";
  scheduleCampaign: boolean;
  enableMultiAssign: boolean;
  autoDistributeRecords: boolean;
  assignedCollectors: string[];
  assignmentStrategy: "round_robin" | "load_balanced" | "priority_based" | "manual";
  maxRecordsPerCollector: number;
}

const initialCampaignSettings: CampaignSettings = {
  fetchNumber: 0,
  availableNumbersOnly: false,
  campaignName: "",
  campaignType: "predictive_dialer",
  autoCreateCampaign: false,
  predictiveMode: false,
  dialRatio: 1,
  maxConcurrentCalls: 1,
  scheduleTime: "",
  campaignPriority: "medium",
  scheduleCampaign: false,
  enableMultiAssign: false,
  autoDistributeRecords: false,
  assignedCollectors: [],
  assignmentStrategy: "round_robin",
  maxRecordsPerCollector: 20, // Backend requires non-zero value (has @IsNotEmpty())
};

export const CasesTab: React.FC = () => {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const { agents: contextAgents } = useApp();
  const [cases, setCases] = useState<HardCollectionCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [totalCasesCount, setTotalCasesCount] = useState<number>(0);
  const [showAddCasesDialog, setShowAddCasesDialog] = useState(false);

  // Campaign-related state
  const [showCampaignSettings, setShowCampaignSettings] = useState(false);
  const [fetchedCases, setFetchedCases] = useState<HardCollectionCase[]>([]);
  const [campaignSettings, setCampaignSettings] = useState<CampaignSettings>(initialCampaignSettings);
  const agents: Agent[] = useMemo(() => {
    const list = Array.isArray(contextAgents) ? contextAgents : [];
    const roleOf = (user: any): string | undefined => {
      if (!user) return undefined;
      if (typeof user.role === "string") return user.role;
      return user.role_slug ?? user.role?.slug ?? user.role?.name;
    };
    const usersList = list.map((u: any) => ({
      id: String(u.id ?? ""),
      name: String(u.name ?? u.email ?? u.username ?? u.id ?? ""),
      email: String(u.email ?? ""),
      role: roleOf(u),
    }));
    const collectors = usersList.filter((user) =>
      !user.role || user.role === "collector" || user.role === "agent" || user.role === "user",
    );
    return collectors.length > 0 ? collectors : usersList;
  }, [contextAgents]);
  const [availablePhoneNumbers, setAvailablePhoneNumbers] = useState(0);

  // Calling Dialog state
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);
  const [selectedCallCase, setSelectedCallCase] = useState<HardCollectionCase | null>(null);

  // Status state
  const [caseStatuses, setCaseStatuses] = useState<CaseStatus[]>([]);

  const {
    // cases,
    state,
    dispatch,
    updateCase,
  } = useHardCollectionContext();

  const { selectedCases, selectAll, caseFilters, currentPage, allResultsSelected, selectionExceptions } = state;

  // Agents are provided via AppContext

  // Fetch case statuses
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await apiClient.get<CaseStatus[]>(API_ENDPOINTS.CASE_STATUSES);
        
        if (response.success && response.data) {
          setCaseStatuses(Array.isArray(response.data) ? response.data : []);
        } else {
          console.error('Failed to fetch case statuses:', response.error);
          setCaseStatuses([]);
        }
      } catch (error) {
        console.error('Failed to fetch case statuses:', error);
        setCaseStatuses([]);
      }
    };
    fetchStatuses();
  }, []);

  // Handler for campaign settings changes
  const handleCampaignSettingChange = (field: keyof CampaignSettings, value: any) => {
    setCampaignSettings((prev) => ({ ...prev, [field]: value }));
  };

  // Distribute cases to collectors
  const distributeCasesToCollectors = (casesToDistribute: HardCollectionCase[]) => {
    if (!Array.isArray(agents) || agents.length === 0) {
      console.warn('No agents available for distribution');
      return casesToDistribute;
    }

    if (campaignSettings.assignmentStrategy === 'round_robin') {
      return casesToDistribute.map((caseItem, index) => {
        const collectorIndex = index % campaignSettings.assignedCollectors.length;
        const collectorName = campaignSettings.assignedCollectors[collectorIndex];
        const collector = agents.find(a => a.name === collectorName);
        
        return {
          ...caseItem,
          agentId: collector?.id || '',
          agentName: collector?.name || collectorName,
        };
      });
    }
    
    // For now, just return the cases as-is for other strategies
    // TODO: Implement load-balanced, priority-based strategies
    return casesToDistribute.map((caseItem) => ({
      ...caseItem,
      agentId: agents[0]?.id || '',
      agentName: agents[0]?.name || '',
    }));
  };

  // Fetch numbers handler
  const handleFetchNumbers = async () => {
    
    // If no selection and not in all-results mode
    if (!allResultsSelected && selectedCases.length === 0) {
      toast({
        title: t("button.title_column"),
        description: t("message.cases_toasts_no_cases_selected_description"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      let casesToFetch: HardCollectionCase[] = [];

      if (allResultsSelected) {
        // Query backend for light list of cases by current filters, excluding explicit exceptions
        const filter: BulkCaseFilter = {
          search: caseFilters.searchTerm?.trim() || undefined,
          statusId:
            caseFilters.statusFilter !== "all"
              ? parseInt(caseFilters.statusFilter)
              : undefined,
          priority:
            caseFilters.priorityFilter !== "all"
              ? caseFilters.priorityFilter
              : undefined,
          collectionStage:
            caseFilters.stageFilter !== "all" ? caseFilters.stageFilter : undefined,
          agentId:
            caseFilters.collectorFilter !== "all"
              ? parseInt(caseFilters.collectorFilter)
              : undefined,
          region: caseFilters.region?.trim() || undefined,
          district: caseFilters.district?.trim() || undefined,
          excludeIds: selectionExceptions.map(id => parseInt(id, 10)).filter(id => !isNaN(id)),
          limit: Math.max(1, pagination.total - selectionExceptions.length),
        };

        const { items } = await caseService.listLightByFilter(filter);

        // Map light items to the subset used for campaign/fetch
        casesToFetch = items.map((it) => ({
          // Coerce to HardCollectionCase with minimal required fields
          id: String(it.id),
          debtorName: it.debtorName || "",
          debtorId: "",
          accountNumber: it.accountNumber || "",
          originalAmount: 0,
          currentBalance: 0,
          daysPastDue: 0,
          lastPaymentDate: "",
          collectionStage: (it.collectionStage as any) || "pre_legal",
          assignedCollector: "",
          priority: (it.priority as any) || "medium",
          status: { id: 0, code: "", description: "", color: "#999999" },
          nextAction: "",
          nextActionDate: "",
          contactAttempts: 0,
          lastContactDate: "",
          notes: "",
          createdDate: "",
          updatedDate: "",
          debtorPhone: it.debtorPhone || "",
        } as HardCollectionCase));
      } else {
        // Use explicitly selected cases from the current page cache
        casesToFetch = cases.filter(c => selectedCases.includes(c.id));
      }
      
      // Filter cases with valid phone numbers
      if (campaignSettings.availableNumbersOnly) {
        casesToFetch = casesToFetch.filter(c => c.debtorPhone && c.debtorPhone.trim());
      }
      
      // Sort by priority (urgent > high > medium > low)
      casesToFetch.sort((a, b) => {
        const priorityOrder: Record<string, number> = { urgent: 4, critical: 4, high: 3, medium: 2, low: 1 };
        return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      });
      
      setFetchedCases(casesToFetch);
      setCampaignSettings(prev => ({ ...prev, fetchNumber: casesToFetch.length }));
      setAvailablePhoneNumbers(casesToFetch.filter(c => c.debtorPhone).length);
      
      toast({
        title: t("message.numbers_fetched_successfully"),
        description: t("message.cases_toasts_fetch_success_description")
          .replace("{total}", String(casesToFetch.length))
          .replace("{valid}", String(casesToFetch.filter(c => c.debtorPhone).length)),
      });
      
      // Auto-create campaign if enabled
      if (campaignSettings.autoCreateCampaign) {
        await handleCreateCampaign();
      }
    } catch (error) {
      toast({
        title: t("message.fetch_failed"),
        description: t("message.failed_to_fetch_contact_numbers_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Create campaign handler
  const handleCreateCampaign = async () => {
    
    if (!validateCampaignSettings()) return;

    setLoading(true);
    try {
      // This payload structure matches the working implementation in DebtorAdvancedSearch
      // and uses the @Expose names from the DTO.
      const payload = {
        ...campaignSettings,
        maxRecordsPerCollector: campaignSettings.maxRecordsPerCollector || 20, // Ensure non-zero
        fetchedResults: fetchedCases.map((c: HardCollectionCase) => {
          // Find the agent by name to get the numeric ID
          let assignedAgent = agents.find(agent => agent.name === c.assignedCollector);
          
          // If no agent found, try to use the first assigned collector from campaign settings
          if (!assignedAgent && campaignSettings.assignedCollectors.length > 0) {
            const firstCollectorName = campaignSettings.assignedCollectors[0];
            assignedAgent = agents.find(agent => agent.name === firstCollectorName);
            console.warn(`No agent found for collector: ${c.assignedCollector}, using first assigned collector: ${firstCollectorName}`);
          }
          
          // If still no agent found, skip this record
          if (!assignedAgent || !assignedAgent.id) {
            console.warn(`No valid agent found for case ${c.id} with collector: ${c.assignedCollector}`);
            return null;
          }
          
          const agentId = parseInt(assignedAgent.id, 10);
          if (isNaN(agentId)) {
            console.warn(`Invalid agent ID for collector: ${assignedAgent.name}, ID: ${assignedAgent.id}`);
            return null;
          }

          return {
            number: c.debtorPhone,
            account: { 
              id: parseInt(c.id, 10), // Ensure account ID is also numeric
              agent: { 
                id: agentId, // Numeric agent ID
                name: assignedAgent.name 
              } 
            }
          };
        }).filter((item): item is NonNullable<typeof item> => item !== null), // Remove null entries with proper typing
        assignedCollectors: agents.filter(agent =>
          campaignSettings.assignedCollectors.includes(agent.name)
        ),
      };

      const response = await apiClient.post(
        API_ENDPOINTS.CAMPAIGN,
        payload,
      );

      if (response.success) {
        toast({
          title: t("message.campaign_created_successfully"),
          description: t("message.cases_toasts_campaign_success_description")
            .replace("{name}", campaignSettings.campaignName)
            .replace("{count}", String(fetchedCases.length)),
        });
        
        // Reset state
        dispatch({ type: "SET_SELECTED_CASES", payload: [] });
        setFetchedCases([]);
        setCampaignSettings(initialCampaignSettings);
        setShowCampaignSettings(false);
        fetchCases(true); // Refresh the cases list
      } else {
        toast({
          title: t("message.campaign_creation_failed"),
          description: response.message || t("message.cases_toasts_campaign_failed_description"),
          variant: "destructive",
        });
        console.error("Campaign creation error:", response);
      }
    } catch (error) {
      const err = error as Error;
      console.error("Campaign creation error:", err);
      toast({
        title: t("message.cases_toasts_campaign_error_title"),
        description: err.message || t("message.an_unexpected_error_occurred"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const validateCampaignSettings = () => {
    
    // Basic validation for campaign settings
    if (!campaignSettings.campaignName.trim()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.please_enter_a_campaign_name"),
        variant: "destructive",
      });
      return false;
    }
    
    if (!allResultsSelected && selectedCases.length === 0 && fetchedCases.length === 0) {
      toast({
        title: t("message.validation_error"),
        description: t("message.select_at_least_one_case"),
        variant: "destructive",
      });
      return false;
    }
    
    if (campaignSettings.assignedCollectors.length === 0) {
      toast({
        title: t("message.validation_error"),
        description: t("message.please_select_at_least_one_collector_for_the_campaign"),
        variant: "destructive",
      });
      return false;
    }
    
    return true;
  };
  

  // Track last loaded parameter key to avoid duplicate API calls
  const lastParamsKeyRef = useRef<string>("");
  const fetchSeqRef = useRef(0);

  const normalizePriorityFilter = (priority?: string) => {
    if (!priority || priority === "all") return undefined;
    if (priority === "critical") return "urgent";
    return priority;
  };

  const buildParams = (): CaseQueryParams => {
    return {
      page: currentPage,
      limit: pageSize,
      search: caseFilters.searchTerm?.trim() || undefined,
      statusId:
        caseFilters.statusFilter !== "all"
          ? parseInt(caseFilters.statusFilter)
          : undefined,
      priority: normalizePriorityFilter(caseFilters.priorityFilter),
      collectionStage:
        caseFilters.stageFilter !== "all"
          ? caseFilters.stageFilter
          : undefined,
      agentId:
        caseFilters.collectorFilter !== "all"
          ? parseInt(caseFilters.collectorFilter)
          : undefined,
      region: caseFilters.region?.trim() || undefined,
      district: caseFilters.district?.trim() || undefined,
    };
  };

  const fetchCases = async (force: boolean = false) => {
    
    const params = buildParams();
    const key = JSON.stringify(params);
    if (!force && lastParamsKeyRef.current === key) {
      console.log("🚫 Skipping duplicate fetch for:", key);
      return; // skip duplicate fetches
    }
    lastParamsKeyRef.current = key;

    const seq = ++fetchSeqRef.current;

    console.log("🔄 Fetching cases with params:", params, "force:", force);
    setError(null);
    setLoading(true);
    try {
      const response = await caseService.getCases(params);

      // Ignore stale responses if a newer request started
      if (seq !== fetchSeqRef.current) return;

      setCases(response.items);
      // Use the meta from the same response for totals to avoid extra calls
      setTotalCasesCount(response?.meta?.total ?? 0);
      setPagination({
        page: response.meta.page,
        total: response.meta.total,
        totalPages: response.meta.totalPages,
      });
      setLastUpdated(new Date());
    } catch (err) {
      // Ignore stale errors if a newer request started
      if (seq !== fetchSeqRef.current) return;
      setError(err instanceof Error ? err.message : t("message.cases_errors_fetch_failed"));
    } finally {
      // Only clear loading for the latest request
      if (seq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  };

  const handleSelectAll = (checked: boolean | "indeterminate") => {
    const isChecked = checked === true;
    const pageIds = cases.map((c) => c.id);

    if (allResultsSelected) {
      // In all-results mode, header toggles page exceptions
      if (isChecked) {
        // remove page from exceptions
        const nextExceptions = selectionExceptions.filter((id) => !pageIds.includes(id));
        dispatch({ type: "SET_SELECTION_EXCEPTIONS", payload: nextExceptions });
      } else {
        // add page to exceptions
        const nextExceptions = Array.from(new Set([...selectionExceptions, ...pageIds]));
        dispatch({ type: "SET_SELECTION_EXCEPTIONS", payload: nextExceptions });
      }
      return;
    }

    // Maintain selection across pages: add/remove only current page ids
    if (isChecked) {
      const union = Array.from(new Set([...selectedCases, ...pageIds]));
      dispatch({ type: "SET_SELECTED_CASES", payload: union });
      dispatch({ type: "SET_SELECT_ALL", payload: true });
    } else {
      const next = selectedCases.filter((id) => !pageIds.includes(id));
      dispatch({ type: "SET_SELECTED_CASES", payload: next });
      dispatch({ type: "SET_SELECT_ALL", payload: false });
    }
  };

  const handleSelectCase = (
    caseId: string,
    checked: boolean | "indeterminate",
  ) => {
    const isChecked = checked === true;
    if (allResultsSelected) {
      if (isChecked) {
        // remove from exceptions
        dispatch({ type: "SET_SELECTION_EXCEPTIONS", payload: selectionExceptions.filter((id) => id !== caseId) });
      } else {
        // add to exceptions
        if (!selectionExceptions.includes(caseId)) {
          dispatch({ type: "SET_SELECTION_EXCEPTIONS", payload: [...selectionExceptions, caseId] });
        }
      }
      return;
    }

    if (isChecked) {
      dispatch({ type: "SET_SELECTED_CASES", payload: [...selectedCases, caseId] });
    } else {
      dispatch({ type: "SET_SELECTED_CASES", payload: selectedCases.filter((id) => id !== caseId) });
    }
  };

  const handleViewCase = (caseItem: any) => {
    dispatch({ type: "SET_SELECTED_CASE", payload: caseItem });
    dispatch({ type: "SET_SHOW_CASE_DETAILS", payload: true });
  };

  const handleMakeCall = (caseItem: HardCollectionCase) => {
    // Open CallingDialog instead of MakeCallDialog
    setSelectedCallCase(caseItem);
    setIsCallingDialogOpen(true);
  };

  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: string;
    callRecord?: CallRecord | null;
  }) => {
    
    try {
      // Show success toast
      toast({
        title: t("message.call_completed"),
        description: t("message.cases_toasts_call_completed_description").replace(
          "{name}",
          selectedCallCase?.debtorName || t("message.debtor")
        ),
        duration: 3000,
      });

      // Close dialog and reset
      setIsCallingDialogOpen(false);
      setSelectedCallCase(null);

      // Refresh cases list to show updated call records
  fetchCases(true);

      console.log("Call completed:", callData);
    } catch (error) {
      console.error("Error completing call:", error);
      toast({
        title: t("message.call_failed"),
        description: t("message.unable_to_complete_call_please_try_again"),
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleViewJobSheet = (caseItem: any) => {
    dispatch({ type: "SET_SELECTED_CASE", payload: caseItem });
    dispatch({ type: "SET_SHOW_JOB_SHEET", payload: true });
  };

  const getStatusBadgeStyle = (status: CaseStatus) => {
    return {
      backgroundColor: status.color || '#000000',
      color: '#ffffff',
      border: 'none',
    };
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "low":
        return "secondary";
      case "medium":
        return "outline";
      case "high":
        return "secondary";
      case "urgent":
      case "critical":
        return "destructive";
      default:
        return "outline";
    }
  };

  // Copy helpers for quick actions
  const copyToClipboard = async (value: string, label: string) => {
    
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      toast({
        title: t("button.call_log_actions_copy_title") || "Copied",
        description: `${label}: ${value}`,
        duration: 2000,
      });
    } catch (err) {
      toast({
        title: t("message.error") || "Error",
        description: t("message.copy_failed") || "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };
  //  // Filter cases based on current filters
  // const filteredCases = cases.filter(caseItem => {
  //   if (caseFilters.searchTerm && !caseItem.debtorName.toLowerCase().includes(caseFilters.searchTerm.toLowerCase())) {
  //     return false;
  //   }
  //   if (caseFilters.statusFilter !== 'all' && caseItem.status !== caseFilters.statusFilter) {
  //     return false;
  //   }
  //   if (caseFilters.priorityFilter !== 'all' && caseItem.priority !== caseFilters.priorityFilter) {
  //     return false;
  //   }
  //   if (caseFilters.stageFilter !== 'all' && caseItem.collectionStage !== caseFilters.stageFilter) {
  //     return false;
  //   }
  //   return true;
  // });

  // Track previous filters to avoid unnecessary fetches
  const prevFiltersRef = useRef<string>("");
  
  useEffect(() => {
    fetchCases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize]);

  // Reset to first page when filters change to ensure consistent search behavior
  useEffect(() => {
    const currentFiltersKey = JSON.stringify({
      search: caseFilters.searchTerm,
      status: caseFilters.statusFilter,
      priority: caseFilters.priorityFilter,
      stage: caseFilters.stageFilter,
      collector: caseFilters.collectorFilter,
      region: caseFilters.region,
      district: caseFilters.district,
    });
    
    // Only process if filters actually changed
    if (prevFiltersRef.current !== currentFiltersKey) {
      prevFiltersRef.current = currentFiltersKey;
      
      // Clear selections when filters change
      dispatch({ type: "CLEAR_SELECTIONS" });
      
      // Reset to first page if not already there, otherwise just fetch
      if (currentPage !== 1) {
        dispatch({ type: "SET_CURRENT_PAGE", payload: 1 });
        // Don't call fetchCases here, let the currentPage useEffect handle it
      } else {
        // We're already on page 1, so fetch directly
        fetchCases(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    caseFilters.searchTerm,
    caseFilters.statusFilter,
    caseFilters.priorityFilter,
    caseFilters.stageFilter,
    caseFilters.collectorFilter,
    caseFilters.region,
    caseFilters.district,
  ]);

  // Determine moduleId for Hard Collection from the fetched caseStatuses when available
  const hardCollectionModuleId = useMemo(() => {
    if (!Array.isArray(caseStatuses) || caseStatuses.length === 0) return undefined;
    const ids = new Set<number>();
    for (const st of caseStatuses as any[]) {
      if (Array.isArray(st.moduleIds) && st.moduleIds.length > 0) {
        st.moduleIds.forEach((id: number) => ids.add(id));
      } else if (Array.isArray(st.modules) && st.modules.length > 0) {
        st.modules.forEach((m: any) => ids.add(m.id));
      }
    }
    // If there's exactly one associated module across these statuses, use it
    return ids.size === 1 ? Array.from(ids)[0] : undefined;
  }, [caseStatuses]);

  // No need to filter cases as they're already filtered from the API
  const filteredCases = cases;

  // Calculate total amount based on selection
  const totalAmount = useMemo(() => {
    if (allResultsSelected) {
      // When all results selected, calculate from current page excluding exceptions
      return filteredCases
        .filter(c => !selectionExceptions.includes(c.id))
        .reduce((sum, c) => sum + c.currentBalance, 0);
    } else if (selectedCases.length > 0) {
      // When specific cases selected, calculate only selected ones
      return filteredCases
        .filter(c => selectedCases.includes(c.id))
        .reduce((sum, c) => sum + c.currentBalance, 0);
    } else {
      // When nothing selected, show total for current page
      return filteredCases.reduce((sum, c) => sum + c.currentBalance, 0);
    }
  }, [filteredCases, selectedCases, allResultsSelected, selectionExceptions]);

  // Calculate selected count for Card 3
  const selectedCount = allResultsSelected
    ? Math.max(0, pagination.total - selectionExceptions.length)
    : selectedCases.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  // console.log("cases", cases);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Total Cases */}
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-l-4 border-l-blue-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">
                  {getProfessionalTranslation("totalCases", language) ||
                    t("message.total_cases_9hg4pl")}
                </p>
                <p className="text-4xl font-bold text-cyan-400 mb-1">
                  {totalCasesCount}
                </p>
                <p className="text-xs text-cyan-400/70 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {t("label.active_portfolio") || "Active portfolio"}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Total Amount */}
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-l-4 border-l-green-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">
                  {getProfessionalTranslation("totalAmount", language) ||
                    t("message.total_amount")}
                </p>
                <p className="text-4xl font-bold text-cyan-400 mb-1">
                  {formatCurrency(totalAmount)}
                </p>
                <p className="text-xs text-cyan-400/70 flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  {t("label.outstanding_balance") || "Outstanding balance"}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Selected Cases */}
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-l-4 border-l-purple-500 border-t-0 border-r-0 border-b-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-cyan-400 mb-2">
                  {t("label.cases_cards_selected_cases") || "Selected Cases"}
                </p>
                <p className="text-4xl font-bold text-cyan-400 mb-1">
                  {selectedCount}
                </p>
                <p className="text-xs text-cyan-400/70 flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  {t("label.ready_for_action") || "Ready for action"}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-3 shadow-sm">
                <CheckCircle className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
            <div>
              <CardTitle className="text-2xl">
              {t("label.collection_cases")}
              </CardTitle>
              <span>{t("label.manage_and_track_all_your_collection_cases")}</span>
            </div>
            {/* {lastUpdated && (
              <p className="text-xs text-muted-foreground">
                {t("label.last_updated")}: {lastUpdated.toLocaleTimeString()}
              </p>
            )} */}
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              {(selectedCases.length > 0 || allResultsSelected) && (
                <>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setShowCampaignSettings(!showCampaignSettings)}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    {showCampaignSettings ? t("button.hide") : t("button.cases_campaign_settings_show")} {t("button.title_column")}
                  </Button>
                  
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={handleFetchNumbers}
                    disabled={loading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    {t("button.cases_actions_fetch_numbers").replace("{count}", String(
                      allResultsSelected
                        ? Math.max(0, pagination.total - selectionExceptions.length)
                        : selectedCases.length
                    ))}
                  </Button>
                  
                  <Button 
                    size="sm"
                    onClick={handleCreateCampaign}
                    disabled={
                      loading || 
                      !campaignSettings.campaignName.trim() || 
                      campaignSettings.assignedCollectors.length === 0 ||
                      (selectedCases.length === 0 && !allResultsSelected)
                    }
                    title={
                      !campaignSettings.campaignName.trim() 
                        ? t("button.campaign_name_placeholder") 
                        : campaignSettings.assignedCollectors.length === 0 
                          ? t("button.select_collector") 
                          : (selectedCases.length === 0 && !allResultsSelected)
                            ? t("button.hard_collection_assignment_select_case")
                            : t("button.create_campaign")
                    }
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    {t("button.create_campaign")}
                  </Button>
                </>
              )}
              <CaseActions
                selectedCases={selectedCases}
                cases={cases}
                allResultsSelected={allResultsSelected}
                selectionExceptions={selectionExceptions}
                totalCount={pagination.total}
              />
              <Button size="sm" onClick={() => setShowAddCasesDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t("button.add")}{" "}
                {getProfessionalTranslation("cases", language)}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Campaign Settings Panel */}
          {showCampaignSettings && (selectedCases.length > 0 || allResultsSelected) && (
            <Card className="bg-gray-50 border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-lg">
                  <Brain className="h-5 w-5" />
                  <span>{t("button.title_column")}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            {t("label.selected_cases")}
                          </p>
                          <p className="text-2xl font-bold text-blue-600">
                            {allResultsSelected
                              ? Math.max(0, pagination.total - selectionExceptions.length)
                              : selectedCases.length}
                          </p>
                        </div>
                        <Users className="h-8 w-8 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            {t("label.available_phone_numbers")}
                          </p>
                          <p className="text-2xl font-bold text-green-600">
                            {availablePhoneNumbers}
                          </p>
                        </div>
                        <Phone className="h-8 w-8 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            {t("label.fetched_records")}
                          </p>
                          <p className="text-2xl font-bold text-orange-600">
                            {fetchedCases.length}
                          </p>
                        </div>
                        <BarChart3 className="h-8 w-8 text-orange-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            {t("label.assigned_collectors")}
                          </p>
                          <p className="text-2xl font-bold text-purple-600">
                            {campaignSettings.assignedCollectors.length}
                          </p>
                        </div>
                        <Users className="h-8 w-8 text-purple-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Campaign Configuration Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Campaign Name */}
                  <div>
                    <Label htmlFor="campaign-name">{t("label.campaign_name")} *</Label>
                    <Input
                      id="campaign-name"
                      value={campaignSettings.campaignName}
                      onChange={(e) => handleCampaignSettingChange('campaignName', e.target.value)}
                      placeholder={t("button.campaign_name_placeholder")}
                    />
                  </div>
                  
                  {/* Campaign Type */}
                  <div>
                    <Label htmlFor="campaign-type">{t("label.campaign_type")}</Label>
                    <Select
                      value={campaignSettings.campaignType}
                      onValueChange={(value) => handleCampaignSettingChange('campaignType', value)}
                    >
                      <SelectTrigger id="campaign-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                          <SelectItem value="predictive_dialer">
                            <div className="flex items-center">
                              <Phone className="h-4 w-4 mr-2"/>
                              {t("label.calls_mobile_predictive_dialer")}
                            </div>
                          </SelectItem>
                          <SelectItem value="ivr_dialer">
                            {t("label.ivr_dialer")}
                          </SelectItem>
                          <SelectItem value="preview_dialer">
                            {t("label.preview_dialer")}
                          </SelectItem>
                          <SelectItem value="ai_dialer">
                            {t("label.ai_dialer")}
                          </SelectItem>
                          <SelectItem value="ivr_template">
                            {t("label.ivr_templates")}
                          </SelectItem>
                        </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Campaign Priority */}
                  <div>
                    <Label htmlFor="campaign-priority">{t("label.priority")}</Label>
                    <Select
                      value={campaignSettings.campaignPriority}
                      onValueChange={(value) => handleCampaignSettingChange('campaignPriority', value)}
                    >
                      <SelectTrigger id="campaign-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">{t("label.high")}</SelectItem>
                        <SelectItem value="medium">{t("label.medium")}</SelectItem>
                        <SelectItem value="low">{t("label.low")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Dial Ratio */}
                  <div>
                    <Label htmlFor="dial-ratio">{t("label.dial_ratio")}</Label>
                    <Input
                      id="dial-ratio"
                      type="number"
                      min="1"
                      max="10"
                      step="0.1"
                      value={campaignSettings.dialRatio}
                      onChange={(e) => handleCampaignSettingChange('dialRatio', parseFloat(e.target.value) || 1)}
                    />
                  </div>
                  
                  {/* Max Concurrent Calls */}
                  <div>
                    <Label htmlFor="max-concurrent">{t("label.max_concurrent_calls")}</Label>
                    <Input
                      id="max-concurrent"
                      type="number"
                      min="1"
                      max="100"
                      value={campaignSettings.maxConcurrentCalls}
                      onChange={(e) => handleCampaignSettingChange('maxConcurrentCalls', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  
                  {/* Schedule Time (Optional) */}
                  {campaignSettings.scheduleCampaign && (
                    <div>
                      <Label htmlFor="schedule-time">{t("label.schedule_time")}</Label>
                      <Input
                        id="schedule-time"
                        type="time"
                        value={campaignSettings.scheduleTime}
                        onChange={(e) => handleCampaignSettingChange('scheduleTime', e.target.value)}
                      />
                    </div>
                  )}
                </div>
                
                {/* Checkboxes */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="available-numbers-only"
                      checked={campaignSettings.availableNumbersOnly}
                      onCheckedChange={(checked) => handleCampaignSettingChange('availableNumbersOnly', !!checked)}
                    />
                    <Label htmlFor="available-numbers-only">{t("label.only_available_numbers")}</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="schedule-campaign"
                      checked={campaignSettings.scheduleCampaign}
                      onCheckedChange={(checked) => handleCampaignSettingChange('scheduleCampaign', !!checked)}
                    />
                    <Label htmlFor="schedule-campaign">{t("label.schedule_campaign")}</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="enable-multi-assign"
                      checked={campaignSettings.enableMultiAssign}
                      onCheckedChange={(checked) => handleCampaignSettingChange('enableMultiAssign', !!checked)}
                    />
                    <Label htmlFor="enable-multi-assign">{t("label.enable_multi_assign")}</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="auto-distribute"
                      checked={campaignSettings.autoDistributeRecords}
                      onCheckedChange={(checked) => handleCampaignSettingChange('autoDistributeRecords', !!checked)}
                    />
                    <Label htmlFor="auto-distribute">{t("label.auto_distribute_records")}</Label>
                  </div>
                </div>
                
                {/* Collector Assignment */}
                {campaignSettings.enableMultiAssign && (
                  <div className="border-t pt-4 space-y-4">
                    <h4 className="text-md font-semibold">{t("label.multi_assignment_configuration")}</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="assignment-strategy">{t("label.assignment_strategy")}</Label>
                        <Select
                          value={campaignSettings.assignmentStrategy}
                          onValueChange={(value) => handleCampaignSettingChange('assignmentStrategy', value)}
                        >
                          <SelectTrigger id="assignment-strategy">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="round_robin">{t("label.round_robin")}</SelectItem>
                            <SelectItem value="load_balanced">{t("label.load_balanced")}</SelectItem>
                            <SelectItem value="priority_based">{t("label.priority_based")}</SelectItem>
                            <SelectItem value="manual">{t("label.manual")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="max-records">{t("label.max_records_per_collector")}</Label>
                        <Input
                          id="max-records"
                          type="number"
                          min="1"
                          value={campaignSettings.maxRecordsPerCollector}
                          onChange={(e) => handleCampaignSettingChange('maxRecordsPerCollector', parseInt(e.target.value) || 20)}
                          placeholder={t("label.20_second")}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>{t("label.assigned_collectors")} *</Label>
                      <div className="mt-2">
                        <MultiSelect
                          options={Array.isArray(agents) ? agents.map(a => a.name) : []}
                          selected={campaignSettings.assignedCollectors}
                          onChange={(selected: string[]) => handleCampaignSettingChange('assignedCollectors', selected)}
                          placeholder={t("label.add_collector")}
                        />
                      </div>
                      {campaignSettings.assignedCollectors.length === 0 && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {agents.length === 0 
                            ? t("label.loading_collectors") 
                            : t("label.no_collectors_selected")
                          }
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <CaseFilters />

          {/* Selection Banner */}
          {(
            allResultsSelected || selectedCases.length > 0
          ) && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 p-3 border rounded-md bg-blue-50 text-blue-900">
              <div className="text-sm">
                {allResultsSelected ? (
                  <span>
                    {(t("button.all") || "All")} {pagination.total} {t("button.items")} {(t("label.selected") || "selected")}.
                  </span>
                ) : (
                  <span>
                    {selectedCases.length} {t("button.items")} {(t("label.selected") || "selected")}.
                    {" "}
                    {selectedCases.length < pagination.total && (
                      <Button
                        variant="link"
                        className="px-1"
                        onClick={() => {
                          dispatch({ type: "SET_ALL_RESULTS_SELECTED", payload: true });
                          dispatch({ type: "SET_SELECTION_EXCEPTIONS", payload: [] });
                        }}
                      >
                        {(t("button.select_all") || "Select all")} {pagination.total} {t("button.items")}?
                      </Button>
                    )}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {allResultsSelected && (
                  <span className="text-xs text-blue-700 self-center">
                    {selectionExceptions.length > 0
                      ? `(${selectionExceptions.length} ${(t("label.excluded") || "excluded")})`
                      : null}
                  </span>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => dispatch({ type: "CLEAR_SELECTIONS" })}
                >
                  {t("button.clear_selection") || "Clear selection"}
                </Button>
              </div>
            </div>
          )}

          {/* Cases Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    {(() => {
                      const pageIds = cases.map(c => c.id);
                      const pageSelectedCount = allResultsSelected
                        ? pageIds.filter(id => !selectionExceptions.includes(id)).length
                        : cases.filter((c) => selectedCases.includes(c.id)).length;
                      const headerState: boolean | "indeterminate" =
                        cases.length > 0 && pageSelectedCount === cases.length
                          ? true
                          : pageSelectedCount > 0
                            ? "indeterminate"
                            : false;
                      return (
                        <Checkbox
                          checked={headerState}
                          onCheckedChange={handleSelectAll}
                        />
                      );
                    })()}
                  </TableHead>
                  <TableHead>{t("message.debtor")}</TableHead>
                  <TableHead>{t("label.account")}</TableHead>
                  <TableHead>{t("label.amount")}</TableHead>
                  <TableHead>{t("label.status")}</TableHead>
                  <TableHead>{t("label.priority")}</TableHead>
                  <TableHead>{t("label.days_past_due")}</TableHead>
                  <TableHead>{t("button.agent")}</TableHead>
                  <TableHead className="w-24">
                    {t("button.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCases.map((caseItem) => (
                  <TableRow key={caseItem.id} className="hover:bg-gray-50">
                    <TableCell>
                      <Checkbox
                        checked={
                          allResultsSelected
                            ? !selectionExceptions.includes(caseItem.id)
                            : selectedCases.includes(caseItem.id)
                        }
                        onCheckedChange={(checked) =>
                          handleSelectCase(caseItem.id, checked)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{caseItem.debtorName}</div>
                        <div className="text-sm text-gray-500">
                          {caseItem.debtorId}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {caseItem.accountNumber}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {formatCurrency(caseItem.currentBalance)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {t("label.hard_collection_dialogs_case_details_original_amount")} {formatCurrency(caseItem.originalAmount)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge style={getStatusBadgeStyle(caseItem.status)}>
                        {caseItem.status.description}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getPriorityBadgeVariant(caseItem.priority)}
                      >
                        {caseItem.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`font-medium ${
                          caseItem.daysPastDue > 90
                            ? "text-red-600"
                            : caseItem.daysPastDue > 30
                              ? "text-yellow-600"
                              : "text-green-600"
                        }`}
                      >
                        {caseItem.daysPastDue} {t("label.days")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {caseItem.assignedCollector}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewCase(caseItem)}
                          title={t("button.hard_collection_view_label") || "View"}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewJobSheet(caseItem)}
                          title={
                            t("button.view_job_sheet") ||
                            t("button.hard_collection_view_label") + " Job Sheet"
                          }
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMakeCall(caseItem)}
                          disabled={!caseItem.debtorPhone}
                          title={t("button.start_call") || "Make Call"}
                        >
                          <Phone className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              title={t("button.common_more") || "More"}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onSelect={() => handleViewCase(caseItem)}>
                              <Eye className="mr-2 h-4 w-4" />
                              {t("button.hard_collection_view_label") || "View"}
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => handleViewJobSheet(caseItem)}>
                              <FileText className="mr-2 h-4 w-4" />
                              {t("button.view_job_sheet") || "Job Sheet"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={!caseItem.debtorPhone}
                              onSelect={() => handleMakeCall(caseItem)}
                            >
                              <Phone className="mr-2 h-4 w-4" />
                              {t("button.start_call") || "Call"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => copyToClipboard(caseItem.accountNumber, t("label.account") || "Account")}
                            >
                              <FileText className="mr-2 h-4 w-4" />
                              {t("button.call_log_actions_copy_button") || "Copy"} {t("label.account") || "Account"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={!caseItem.debtorPhone}
                              onSelect={() => copyToClipboard(caseItem.debtorPhone || "", t("label.phone") || "Phone")}
                            >
                              <Phone className="mr-2 h-4 w-4" />
                              {t("button.call_log_actions_copy_button") || "Copy"} {t("label.phone") || "Phone"}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center py-4 px-2">
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-cyan-400">
                {t("label.showing") || "Showing"} <span className="font-bold">{(pagination.page - 1) * pageSize + 1}</span> {t("label.to_2uz") || "to"} <span className="font-bold">{Math.min(pagination.page * pageSize, pagination.total)}</span> {t("label.of") || "of"} <span className="font-bold">{pagination.total}</span> {t("label.cases_pagination_cases") || "cases"}
              </p>
            </div>
            <div className="flex items-center gap-6">
              {/* Page size selector - Button group style */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-cyan-400/80 uppercase tracking-wide">{t("label.per_page") || "Per page"}</span>
                <div className="flex items-center gap-1 bg-slate-800/50 rounded-lg p-1 border border-cyan-400/20">
                  {[10, 20, 50, 100].map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        setPageSize(size);
                        dispatch({ type: "SET_CURRENT_PAGE", payload: 1 });
                      }}
                      className={`px-3 py-1 text-sm font-medium rounded-md transition-all duration-200 ${
                        pageSize === size
                          ? "bg-cyan-400 text-slate-900"
                          : "text-cyan-400/60 hover:text-cyan-400 hover:bg-slate-700/50"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <CompletePagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                paginate={(page) => dispatch({ type: "SET_CURRENT_PAGE", payload: page })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calling Dialog */}
      {selectedCallCase && (
        <CallingDialog
          isOpen={isCallingDialogOpen}
          onClose={() => {
            setIsCallingDialogOpen(false);
            setSelectedCallCase(null);
          }}
          onCallComplete={handleCallComplete}
          contactName={selectedCallCase.debtorName || t("message.debtor")}
          phoneNumber={selectedCallCase.debtorPhone || t("label.not_available")}
          accountId={selectedCallCase.id}
          contactInfo={{
            email: undefined,
            company: selectedCallCase.accountNumber || "",
          }}
          // Limit dispositions to Hard Collection statuses and include moduleId
          dispositionStatuses={caseStatuses as any}
          moduleId={hardCollectionModuleId}
        />
      )}
      <AddCasesDialog
        isOpen={showAddCasesDialog}
        onClose={() => setShowAddCasesDialog(false)}
        onAdded={() => {
          fetchCases(true);
        }}
      />
    </div>
  );
};

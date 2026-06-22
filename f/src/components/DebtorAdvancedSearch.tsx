import { useToast } from "@/components/ui/use-toast";
import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
// import { usePredictiveSettings } from "../contexts/PredictiveSettingsContext";
import { API_ENDPOINTS } from "@/constants";
import apiClient from "@/lib/api.ts";
import { IvrVoiceTemplate } from "@/types/IVRVoiceTemplate";
import { ApiResponse } from "@/types/api.ts";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  Brain,
  Calendar, Check,
  CheckCircle,
  Clock,
  Database,
  DollarSign,
  Download,
  Edit,
  Eye,
  FileText,
  Filter,
  Grid,
  History,
  List,
  Loader2,
  Mail,
  MessageSquare, Pause,
  Phone,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Target,
  Upload,
  Users,
  X,
} from "lucide-react";
import { DateRange } from "react-day-picker";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import DatePickerWithRange from "./ui/date-picker-with-range";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { MultiSelect } from "./ui/multi-select";
import { CompletePagination } from "./ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Progress } from "./ui/progress";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Separator } from "./ui/separator";
import { Switch } from "./ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Textarea } from "./ui/textarea";
// import {DebtorSearchResult, defaultDebtor} from "@/Interfaces/DebtorInterface.ts";
import CallingDialog from "@/components/CallingDialog.tsx";
// import {Agent} from "@/Interfaces/Agent.interface.ts";
import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import { useApp } from "@/contexts/AppContext.tsx";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { adjustColor, formatCurrency, rgbToHex } from "@/helper.ts";
import type { CaseStatus } from "@/types/hardCollection";
import { StatusCode } from "@/types/system-settings";
import {Campaign} from "@/types/debtCollection.enhanced.ts";
import { InfoModal } from "./InfoToolTip";
interface VoiceLoggerFile {
  id: string;
  name: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  duration?: number;
  fileType: string;
  url?: string;
  file?: File
}
interface PredictiveSettings {
  fetchNumber: number;
  availableNumbersOnly: boolean;
  campaignName: string;
  campaignType: "progressive_dialer" | "preview_dialer" | "ai_dialer";
  autoCreateCampaign: boolean;
  predictiveMode: boolean;
  dialRatio: number;
  maxConcurrentCalls: number;
  scheduleTime: string;
  // Multi-assign settings
  multiAssignEnabled: boolean;
  assignedCollectors: string[];
  assignmentStrategy:
    | "round-robin"
    | "load-balanced"
    | "priority-based"
    | "manual";
  maxRecordsPerCollector: number;

  campaignPriority: "high" | "medium" | "low";
  scheduleCampaign: boolean;
  enableMultiAssign: boolean;
  autoDistributeRecords: boolean;
}

const initialPredictiveSettings: PredictiveSettings = {
  fetchNumber: 0,
  availableNumbersOnly: false,
  campaignName: "",
  campaignType: "progressive_dialer" as "progressive_dialer" | "preview_dialer",
  autoCreateCampaign: false,
  predictiveMode: false,
  dialRatio: 1,
  maxConcurrentCalls: 1,
  scheduleTime: "",
  // Multi-assign settings
  multiAssignEnabled: false,
  assignedCollectors: [],
  assignmentStrategy: "round-robin" as
    | "round-robin"
    | "load-balanced"
    | "priority-based"
    | "manual",
  maxRecordsPerCollector: 0,
  campaignPriority: "medium" as "high" | "medium" | "low",
  scheduleCampaign: false,
  enableMultiAssign: false,
  autoDistributeRecords: false,
};
interface DebtorSearchResult {
  moduleId?: number | null;
  recordNo: string;
  contractNo: string;
  cardNo: string;
  name: string;
  client: string;
  batchNo: string;
  newIC: string;
  oldIC: string;
  statusColor: "red" | "yellow" | "blue" | "white";
  status?: number;
  debtAmount: number;
  daysLate: number; // Changed from priority to daysLate
  paymentDueDate: string; // New field to calculate days late
  lastContactDate: string;
  nextFollowUpDate: string;
  contactPreference: "phone" | "email" | "sms" | "letter";
  address: string;
  phoneNumber: string;
  email: string;
  assignedCollector: string;
  assignedAgents: string[]; // New field for multiple agent assignment
  paymentHistory: number;
  riskScore: number;
  phoneAvailable: boolean;
  emailAvailable: boolean;
  smsAvailable: boolean;
  predictiveScore: number;
  priority: "HIGH" | "MEDIUM" | "LOW" | "high" | "medium" | "low";
  monthlyDebt?: number;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  department: string;
  status: "active" | "inactive" | "busy";
  assignedCases: number;
  maxCases: number;
  skills: string[];
  performance: number;
}

interface DebtorAdvancedSearchProps {
  onViewDebtorDetails: (debtor: DebtorSearchResult) => void;
}

interface FileUploadItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
  uploadedAt?: string;
}

interface BulkUploadResult {
  total: number;
  successful: number;
  failed: number;
  errors: string[];
  newRecords: DebtorSearchResult[];
}

interface EditHistory {
  id: string;
  recordNo: string;
  field: string;
  oldValue: any;
  newValue: any;
  editedBy: string;
  editedAt: string;
  reason?: string;
}

interface ValidationError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

// Helper function to get priority category and color based on days late
const getDaysLateCategory = (daysLate: number) => {
  if (daysLate <= 30) {
    return {
      category: "1-30 days",
      variant: "default" as const,
      color: "text-green-600",
      bgColor: "bg-green-100",
    };
  } else if (daysLate <= 60) {
    return {
      category: "31-60 days",
      variant: "secondary" as const,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    };
  } else {
    return {
      category: "60+ days",
      variant: "destructive" as const,
      color: "text-red-600",
      bgColor: "bg-red-100",
    };
  }
};

const DebtorAdvancedSearch: React.FC<DebtorAdvancedSearchProps> = ({
  onViewDebtorDetails,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const { statuses, statusObj, statusColorObj, permissions } = useAuth();
  const [filters, setFilters] = useState({
    client: [] as string[],
    batchNo: "",
    companyNo: "",
    status: [] as string[],
    collector: [] as string[],
    account: "",
    name: "",
    ic: "",
    pinfl: "",
    contractNo: "",
    city: "",
    postcode: "",
    state: "",
    serviceNo: "",
    cycle: "",
    cardNo: "",
    accountType: "",
    campaigns: [],
    isCampaign: false,
    mia: "",
    sStatus: "",
    aStatus: "",
    colRequest: "",
    // New filter options
    debtAmountMin: "",
    debtAmountMax: "",
    daysLateMin: "",
    daysLateMax: "",
    contactPreference: "",
    assignedCollector: "",
    riskScoreMin: "",
    riskScoreMax: "",
    paymentHistoryMin: "",
    paymentHistoryMax: "",
    campaignRange: '',
  });
const [script, setScript] = useState<string>("");
  const [bulkSearchType, setBulkSearchType] = useState<string | null>(null);
  const [bulkSearchValues, setBulkSearchValues] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [dateFilterType, setDateFilterType] = useState<string | null>(null);
  const [additionalFlags, setAdditionalFlags] = useState({
    noPayment: false,
    noFieldVisit: false,
    noFollowUp: false,
    criticalLateOnly: false,
    overdueOnly: false,
    recentContactOnly: false,
  });
  const [searchResults, setSearchResults] = useState<DebtorSearchResult[]>([]);
  const [selectedResults, setSelectedResults] = useState<DebtorSearchResult[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);
  const [fetchedResults, setFetchedResults] = useState<DebtorSearchResult[]>(
    [],
  );
  const [debtor, setDebtor] = useState<DebtorSearchResult>({
    address: "",
    assignedAgents: [],
    assignedCollector: "",
    batchNo: "",
    cardNo: "",
    client: "",
    contactPreference: "phone",
    contractNo: "",
    daysLate: 0,
    debtAmount: 0,
    email: "",
    emailAvailable: false,
    lastContactDate: "",
    name: "",
    newIC: "",
    nextFollowUpDate: "",
    oldIC: "",
    paymentDueDate: "",
    paymentHistory: 0,
    phoneAvailable: false,
    phoneNumber: "",
    predictiveScore: 0,
    recordNo: "",
    riskScore: 0,
    smsAvailable: false,
    statusColor: "red",
    priority: "LOW",
  });

  // New state for enhanced options
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [sortBy, setSortBy] = useState<string>("recordNo");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [groupBy, setGroupBy] = useState<string | null>(null);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    "recordNo",
    "contractNo",
    "name",
    "client",
    "debtAmount",
    "daysLate",
    "status",
    "actions",
  ]);
  const [quickFilterPreset, setQuickFilterPreset] = useState<string | null>(
    null,
  );
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [showPredictiveSettings, setShowPredictiveSettings] = useState(true);
  // Clients are provided centrally via AppContext
  const [predictiveSettings, setPredictiveSettings] = useState({
    fetchNumber: 0,
    campaignName: "",
    campaignType: "predictive_dialer",
    campaignPriority: "medium" as const,
    dialRatio: 1,
    maxConcurrentCalls: 10,
    scheduleTime: "",
    availableNumbersOnly: true,
    predictiveMode: true,
    autoCreateCampaign: false,
    scheduleCampaign: false,
    enableMultiAssign: true,
    assignmentStrategy: "round_robin",
    maxRecordsPerCollector: 20,
    assignedCollectors: [] as string[],
    autoDistributeRecords: true,
    voiceFileId: null,
    ivrTemplateId: ""
  });

  // File Upload States
  const [uploadFiles, setUploadFiles] = useState<FileUploadItem[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState<BulkUploadResult | null>(
    null,
  );
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Editing States
  const [editingRecord, setEditingRecord] = useState<DebtorSearchResult | null>(
    null,
  );
  const [editHistory, setEditHistory] = useState<EditHistory[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    [],
  );
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [editReason, setEditReason] = useState("");

  // Document Generation States
  const [showDocumentDialog, setShowDocumentDialog] = useState(false);
  const [documentTemplate, setDocumentTemplate] = useState("");
  const [generatingDocument, setGeneratingDocument] = useState(false);

  const [statusOptions, setStatusOptions] = useState<StatusCode[]>([]);

  const [availablePhoneNumbers, setAvailablePhoneNumbers] = useState(0);
  const [availableEmails, setAvailableEmails] = useState(0);
  // Case statuses for hard-collection case creation
  const [caseStatuses, setCaseStatuses] = useState<CaseStatus[]>([]);
  const [voiceFiles, setVoiceFiles] = useState<VoiceLoggerFile[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

const fetchScript = async () => {
  try {
    const page = 1;
    const limit = 1;
    const search = "";

    const response = await apiClient.get<ApiResponse<any>>(
      `${API_ENDPOINTS.SCRIPTS}?page=${page}&limit=${limit}&search=${search}`
    );

    const scriptData = response.data?.data?.[0];

    if (!scriptData) {
      setScript("No script available");
      return;
    }
    console.log("DEBTOR",debtor);
    // Replace keywords dynamically
    let content = scriptData.content || "";

    content = content
      .replace(/{{contactName}}/gi, debtor.name || "")
      .replace(/{{phoneNumber}}/gi, debtor.phoneNumber || "")
      .replace(/{{accountId}}/gi, debtor.recordNo || "")
      .replace(/{{contactInfo}}/gi, debtor.email || "");
    setScript(content);
  } catch (error) {
    console.error("Failed to fetch script:", error);
    setScript("Failed to load script");
  }
};

useEffect(() => {

  fetchScript();

}, [debtor]);
  useEffect(() => {
    setStatusOptions(statuses);
  }, [statuses]);
  const { clients, agents } = useApp();

  // Fetch case statuses (scoped to Hard Collection) for mapping to statusId on create
  useEffect(() => {
    const fetchCaseStatuses = async () => {
      try {
        const res: ApiResponse = await apiClient.get(API_ENDPOINTS.CASE_STATUSES);
        if (res.success && Array.isArray(res.data)) {
          setCaseStatuses(res.data as CaseStatus[]);
        } else {
          setCaseStatuses([]);
        }
      } catch (e) {
        setCaseStatuses([]);
      }
    };
    fetchCaseStatuses();
    searchCampaigns();
  }, []);

  // Resolve a default case status id (prefer codes: new -> active -> open)
  const getDefaultCaseStatusId = React.useCallback((): number | undefined => {
    const preferred = ["new", "active", "open"];
    const haystack: Array<{ id: number; code?: string }> = Array.isArray(caseStatuses)
      ? (caseStatuses as any)
      : [];
    for (const code of preferred) {
      const found = haystack.find(
        (s) => (s.code || "").toLowerCase() === code,
      );
      if (found?.id != null) return Number(found.id);
    }
    // fallback: first id
    const firstWithId = haystack.find((s) => s.id != null);
    return firstWithId ? Number(firstWithId.id) : undefined;
  }, [caseStatuses]);

  useEffect(() => {
    if (searchResults.length > 0) {
      setAvailablePhoneNumbers(getAvailablePhoneNumbers(searchResults));
      setAvailableEmails(getAvailableEmails(searchResults));
    } else {
      setAvailablePhoneNumbers(0);
      setAvailableEmails(0);
    }
  }, [searchResults]);

  const getAvailablePhoneNumbers = (debtors: DebtorSearchResult[]): number => {
    return debtors.filter(
      (debtor) =>
        debtor.phoneAvailable === true &&
        debtor.phoneNumber !== null &&
        debtor.phoneNumber !== "",
    ).length;
  };

  const getAvailableEmails = (debtors: DebtorSearchResult[]): number => {
    return debtors.filter(
      (debtor) => debtor.email !== null && debtor.email !== "",
    ).length;
  };

  const fetchVoiceFiles = async () => {
    if(voiceFiles.length > 0 ) return;
    const response: ApiResponse = await apiClient.get(API_ENDPOINTS.IVR_FILE);
    if (response.success) {
      setVoiceFiles(response.data);
    }
  };
  const searchCampaigns = React.useCallback(async (query: string = '') => {
    try {
      let endpoint = `${API_ENDPOINTS.CAMPAIGN}?page=1&limit=10`;
      if(query.trim() != ''){
        endpoint += `&search=${encodeURIComponent(query)}`;
      }
      const response: ApiResponse = await apiClient.get(endpoint);
      if (response.success && Array.isArray(response.data)) {
        setCampaigns(response.data);
        return response.data;
      }else if (response.success && Array.isArray(response.data.data)) {
        setCampaigns(response.data.data);
        return response.data.data;
      }
    } catch {
      // Keep it silent for search
    }
    return [];
  }, []);
  const handleFilterChange = (field: string, value: string | boolean | string[]) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleFlagChange = (field: string, checked: boolean) => {
    setAdditionalFlags((prev) => ({ ...prev, [field]: checked }));
  };

  const handlePredictiveSettingChange = (field: string, value: any) => {
    setPredictiveSettings((prev) => ({ ...prev, [field]: value }));
    if(field === 'campaignType' && value === 'ivr_dialer'){
      setPredictiveSettings((prev) => ({ ...prev, scheduleCampaign: true, enableMultiAssign: true, predictiveMode: false }));
      fetchVoiceFiles();
    }else{
      setPredictiveSettings((prev) => ({ ...prev, scheduleCampaign: false, enableMultiAssign: true, predictiveMode: true }));
    }
  };
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const handlePlayAudio = async (file: VoiceLoggerFile) => {
    if (playingAudio === file.id) {
      // Stop current audio
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      setPlayingAudio(null);
      setCurrentAudio(null);
    } else {
      // Stop any currently playing audio
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      const fileResponse = await fetch(`${API_ENDPOINTS.IVR_FILE}/stream/${file.id}`, {
        method: 'GET',
      });
      // console.log(fileResponse)
      if (!fileResponse.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await fileResponse.blob();

      // console.log('blob:', blob);

      const url = window.URL.createObjectURL(blob);
      // console.log(file.url)
      // Play new audio
      if (url) {
        const audio = new Audio(url);
        audio.addEventListener('ended', () => {
          setPlayingAudio(null);
          setCurrentAudio(null);
        });
        audio.play();
        setPlayingAudio(file.id);
        setCurrentAudio(audio);
      }
    }
  };
  const handleFetchNumbers = async () => {
    
    setLoading(true);
    try {
      let record: number = 0;
      // Filter results based on predictive settings
      if(Number(filters.campaignRange) > 0){
        record = Number(filters.campaignRange);
      }else{
        let filteredResults: DebtorSearchResult[] = selectedResults;

        // Sort by predictive score
        filteredResults.sort((a, b) => b.predictiveScore - a.predictiveScore);

        // Limit to fetch number
        // const fetchedData = filteredResults.slice(0, predictiveSettings.fetchNumber);
        setFetchedResults(filteredResults);
        record = filteredResults.length;
        // Auto-distribute if multi-assign is enabled and auto-distribute is on
        if (
            predictiveSettings.enableMultiAssign &&
            predictiveSettings.autoDistributeRecords &&
            predictiveSettings.assignedCollectors.length > 0
        ) {
          const assignedRecords = distributeRecords(filteredResults);
          toast({
            title: t("message.auto_distribution_completed"),
            description: `Automatically distributed ${assignedRecords.length} records to ${predictiveSettings.assignedCollectors.length} collectors.`,
          });
        }
      }
      handlePredictiveSettingChange("fetchNumber", record);

      toast({
        title: t("message.numbers_fetched_successfully"),
        description: `Found ${record} numbers.`,
      });



      // Auto-create campaign if enabled
      if (predictiveSettings.autoCreateCampaign) {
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
  const [ivrVoiceTemplates, setIvrVoiceTemplates] = useState<IvrVoiceTemplate[]>([]);


  const fetchIvrTemplates = async () => {
  try {
    const res = await apiClient.get(
      API_ENDPOINTS.IVR_VOICE_TEMPLATE
    ) as ApiResponse<IvrVoiceTemplate[]>;

    if (res.success && res.data) {
      setIvrVoiceTemplates(res.data);
    }
  } catch (error) {
    console.error('Error fetching IVR templates:', error);
  }
};

useEffect(() => {
  if (predictiveSettings.campaignType === 'ivr_template') {
    fetchIvrTemplates();
  }
}, [predictiveSettings.campaignType]);


  const handleCreateCampaign = async () => {
    
    if (!predictiveSettings.campaignName.trim()) {
      toast({
        title: t("message.validation_error"),
        description: t("message.please_enter_a_campaign_name"),
        variant: "destructive",
      });
      return;
    }
    if (predictiveSettings.campaignType === 'ivr_dialer') {
      if(!predictiveSettings.scheduleTime){
        toast({
          title: t("message.validation_error"),
          description: t("message.please_schedule_you_campaign"),
          variant: "destructive",
        });
        return;
      }
      if(!predictiveSettings.voiceFileId){
        toast({
          title: t("message.validation_error"),
          description: t("message.please_select_voice_file"),
          variant: "destructive",
        });
        return;
      }

    }
    if (selectedResults.length === 0 && Number(filters.campaignRange) === 0) {
      toast({
        title: t("message.no_records_selected"),
        description:
          t("message.please_select_at_least_one_debtor_record_for_the_campaign"),
        variant: "destructive",
      });
      return;
    }
    if (predictiveSettings.assignedCollectors.length === 0) {
      toast({
        title: t("message.no_collector_selected"),
        description: t("message.please_select_at_least_one_collector_for_the_campaign"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const {client} = filters;
      // Simulate API call to create campaign
      let result = distributeRecords(fetchedResults);
      const payload: Record<string, any> = { ...predictiveSettings };

      payload.fetchedResults = result.map((item: Record<any, any>) => {
        const { id, name } = item.agent;
        return {
          number: item.phoneNumber,
          account: { id: item.recordNo, agent: { id, name } },
        };
      });
      payload.assignedCollectors = agents.filter((agent) =>
        payload.assignedCollectors.includes(agent.name),
      );
      if(Number(filters.campaignRange) > 0){
        payload.accountStatus = filters.status
            .map(s => statuses.find(status => status.code === s)?.id)
            .filter(id => id !== undefined);
        payload.campaignRange = Number(filters.campaignRange);
        payload.client = client;
        if (dateFilterType !== "" && dateRange?.from && dateRange?.to) {
          payload.dateFilterType = dateFilterType;
          payload.from = dateRange.from.toISOString().split("T")[0];
          payload.to = dateRange.to.toISOString().split("T")[0];
        }
      }
        payload.isCampaign = filters.isCampaign;
        payload.campaigns = filters.campaigns;
      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.CAMPAIGN,
        payload,
      );

      if (!response.success) {
        toast({
          title: t("message.campaign_creation_failed"),
          description:
            response.error || "Failed to create campaign. Please try again.",
          variant: "destructive",
        });
        return;
      }
      // await new Promise(resolve => setTimeout(resolve, 2000));

      toast({
        title: t("message.campaign_created_successfully"),
        description: `Campaign "${predictiveSettings.campaignName}" created with ${selectedResults.length} records.`,
      });

      // setCampaignActive(true);
      setSelectedResults([]);
      setFetchedResults([]);
      handleFilterChange('campaignRange','');
      // setPredictiveSettings(initialPredictiveSettings);
      handleSearch(1);
    } catch (error) {
      console.log(error);
      toast({
        title: t("message.campaign_creation_failed"),
        description: t("message.failed_to_create_campaign_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartCampaign = async () => {
    
    if (!predictiveSettings.campaignName.trim()) {
      toast({
        title: t("message.no_campaign_selected"),
        description: t("message.please_create_or_select_a_campaign_first"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Simulate campaign start
      await new Promise((resolve) => setTimeout(resolve, 1500));

      toast({
        title: t("message.campaign_started"),
        description: `Campaign "${predictiveSettings.campaignName}" has been started successfully.`,
      });
    } catch (error) {
      toast({
        title: t("message.campaign_start_failed"),
        description: t("message.failed_to_start_campaign_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteBulkAssignment = async () => {
    
    if (selectedResults.length === 0) {
      toast({
        title: t("message.no_records_selected"),
        description: t("message.please_select_records_to_assign"),
        variant: "destructive",
      });
      return;
    }

    if (predictiveSettings.assignedCollectors.length === 0) {
      toast({
        title: t("message.no_collectors_selected"),
        description: t("message.please_select_at_least_one_collector_for_assignment"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Simulate bulk assignment
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast({
        title: t("message.bulk_assignment_completed"),
        description: `Successfully assigned ${selectedResults.length} records to ${predictiveSettings.assignedCollectors.length} collectors.`,
      });

      setSelectedResults([]);
    } catch (error) {
      toast({
        title: t("message.assignment_failed"),
        description: t("message.failed_to_assign_records_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const distributeRecords = (debtors: DebtorSearchResult[]) => {
    const { assignedCollectors, assignmentStrategy, maxRecordsPerCollector } =
      predictiveSettings;
    let assignedRecords: DebtorSearchResult[] = [];
    const records: Record<any, any> = debtors;
    switch (assignmentStrategy) {
      case "round_robin":
        // records.forEach((record, index) => {
        //   const collectorIndex = index % assignedCollectors.length;
        //   const assignedCollector = assignedCollectors[collectorIndex];
        //   assignedRecords.push({ record, assignedTo: assignedCollector.id });
        // });
        assignedRecords = records.map(
          (
            record: { agent: Agent; assignedCollector: string },
            index: number,
          ) => {
            const collectorIndex = index % assignedCollectors.length;
            const assignedCollector = assignedCollectors[collectorIndex];
            console.log(assignedCollector);
            record.agent = agents.find(
              (agent) => agent.name === assignedCollector,
            ) as Agent;
            record.assignedCollector = record.agent.id;
            return record;
          },
        );
        break;

      case "load-balanced":
        const recordsPerCollector = Math.ceil(
          records.length / assignedCollectors.length,
        );
        // records.forEach((record, index) => {
        //   const collectorIndex = Math.floor(index / recordsPerCollector);
        //   const assignedCollector = assignedCollectors[Math.min(collectorIndex, assignedCollectors.length - 1)];
        //   assignedRecords.push({ record, assignedTo: assignedCollector.id });
        // });
        assignedRecords = records.map(
          (
            record: { agent: Agent; assignedCollector: string },
            index: number,
          ) => {
            const collectorIndex = Math.floor(index / recordsPerCollector);
            const assignedCollector =
              assignedCollectors[
                Math.min(collectorIndex, assignedCollectors.length - 1)
              ];
            record.agent = agents.find(
              (agent) => agent.name === assignedCollector,
            ) as Agent;
            record.assignedCollector = record.agent.id;
            return record;
          },
        );
        break;

      case "priority-based":
        // Sort by priority and predictive score
        const sortedRecords: Record<any, any> = [...debtors].sort((a, b) => {
          const priorityWeight = {
            high: 3,
            medium: 2,
            low: 1,
            HIGH: 3,
            MEDIUM: 2,
            LOW: 1,
          };
          const aPriority =
            priorityWeight[a.priority] * 100 + a.predictiveScore;
          const bPriority =
            priorityWeight[b.priority] * 100 + b.predictiveScore;
          return bPriority - aPriority;
        });

        // sortedRecords.forEach((record, index) => {
        //   const collectorIndex = index % assignedCollectors.length;
        //   const assignedCollector = assignedCollectors[collectorIndex];
        //   assignedRecords.push({ record, assignedTo: assignedCollector.id });
        // });
        assignedRecords = sortedRecords.map(
          (
            record: { agent: Agent; assignedCollector: string },
            index: number,
          ) => {
            const collectorIndex = index % assignedCollectors.length;
            const assignedCollector = assignedCollectors[collectorIndex];
            record.agent = agents.find(
              (agent) => agent.name === assignedCollector,
            ) as Agent;
            record.assignedCollector = record.agent.id;
            return record;
          },
        );
        break;

      case "manual":
        // For manual assignment, just assign to first collector for now
        // records.forEach(record => {
        //   assignedRecords.push({ record, assignedTo: assignedCollectors[0]?.id });
        // });
        assignedRecords = records.map(
          (record: { agent: Agent; assignedCollector: string }, index: any) => {
            record.agent = agents.find(
              (agent) => agent.name === assignedCollectors[0] || null,
            ) as Agent;
            record.assignedCollector = record.agent?.id;
            return record;
          },
        );
        break;
    }

    // Apply max records per collector limit
    if (maxRecordsPerCollector > 0) {
      const collectorCounts: { [key: string]: number } = {};
      return debtors.filter(({ assignedCollector }) => {
        collectorCounts[assignedCollector] =
          (collectorCounts[assignedCollector] || 0) + 1;
        return collectorCounts[assignedCollector] <= maxRecordsPerCollector;
      });
    }

    return assignedRecords;
  };

  // File Upload Handlers
  const handleFileSelect = (files: FileList) => {
    
    const newFiles: FileUploadItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate file type
      const allowedTypes = [
        "text/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/json",
        "text/plain",
      ];

      if (!allowedTypes.includes(file.type)) {
        toast({
          title: t("message.invalid_file_type"),
          description: `${file.name} is not a supported file type. Please use CSV, Excel, JSON, or TXT files.`,
          variant: "destructive",
        });
        continue;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: t("message.file_too_large"),
          description: `${file.name} is larger than 10MB. Please use a smaller file.`,
          variant: "destructive",
        });
        continue;
      }

      newFiles.push({
        id: `${Date.now()}-${i}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        status: "pending",
        progress: 0,
      });
    }

    setUploadFiles((prev) => [...prev, ...newFiles]);

    if (newFiles.length > 0) {
      toast({
        title: t("message.files_added"),
        description: `${newFiles.length} file(s) ready for upload.`,
      });
    }
  };

  const handleBulkUpload = async () => {
    
    if (uploadFiles.length === 0) {
      toast({
        title: t("message.no_files_selected"),
        description: t("message.please_select_files_to_upload"),
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const results: BulkUploadResult = {
      total: uploadFiles.length,
      successful: 0,
      failed: 0,
      errors: [],
      newRecords: [],
    };

    try {
      for (let i = 0; i < uploadFiles.length; i++) {
        const fileItem = uploadFiles[i];

        // Update file status to uploading
        setUploadFiles((prev) =>
          prev.map((f) =>
            f.id === fileItem.id
              ? { ...f, status: "uploading", progress: 0 }
              : f,
          ),
        );

        try {
          // Simulate file processing with progress
          for (let progress = 0; progress <= 100; progress += 10) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            setUploadFiles((prev) =>
              prev.map((f) => (f.id === fileItem.id ? { ...f, progress } : f)),
            );
          }

          // Simulate parsing CSV/Excel data
          const mockNewRecords = generateMockRecordsFromFile(fileItem.file);

          // Update file status to success
          setUploadFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id
                ? {
                    ...f,
                    status: "success",
                    progress: 100,
                    uploadedAt: new Date().toISOString(),
                  }
                : f,
            ),
          );

          results.successful++;
          results.newRecords.push(...mockNewRecords);
        } catch (error: any) {
          // Update file status to error
          setUploadFiles((prev) =>
            prev.map((f) =>
              f.id === fileItem.id
                ? {
                    ...f,
                    status: "error",
                    progress: 0,
                    error: error.message || "Upload failed",
                  }
                : f,
            ),
          );

          results.failed++;
          results.errors.push(
            `${fileItem.name}: ${error.message || "Upload failed"}`,
          );
        }

        // Update overall progress
        setUploadProgress(((i + 1) / uploadFiles.length) * 100);
      }

      setUploadResults(results);

      if (results.successful > 0) {
        // Add new records to search results
        setSearchResults((prev) => [...prev, ...results.newRecords]);

        toast({
          title: t("message.upload_completed"),
          description: `Successfully processed ${results.successful} file(s) and added ${results.newRecords.length} new records.`,
        });
      }

      if (results.failed > 0) {
        toast({
          title: t("message.some_files_failed"),
          description: `${results.failed} file(s) failed to process. Check the upload dialog for details.`,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: t("message.message_upload_failed"),
        description:
          error.message || "Failed to process files. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const generateMockRecordsFromFile = (file: File): DebtorSearchResult[] => {
    
    // Simulate generating records from file content
    const recordCount = Math.floor(Math.random() * 5) + 1; // 1-5 records per file
    const newRecords: DebtorSearchResult[] = [];

    for (let i = 0; i < recordCount; i++) {
      const recordNo = `${Date.now()}-${i}`;
      newRecords.push({
        recordNo,
        contractNo: `CON${recordNo}`,
        cardNo: `C${recordNo}`,
        name: `Imported User ${i + 1}`,
        client: "Imported Client",
        batchNo: `BATCH${Date.now()}`,
        newIC: `NIC${recordNo}`,
        oldIC: `OIC${recordNo}`,
        statusColor: "blue" as const,
        debtAmount: Math.floor(Math.random() * 50000) + 1000,
        daysLate: Math.floor(Math.random() * 120) + 1, // Random days late between 1-120
        paymentDueDate: new Date(
          Date.now() -
            (Math.floor(Math.random() * 120) + 1) * 24 * 60 * 60 * 1000,
        )
          .toISOString()
          .split("T")[0],
        lastContactDate: new Date().toISOString().split("T")[0],
        nextFollowUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        contactPreference: "phone" as const,
        address: "Imported Address",
        phoneNumber: `+998${Math.floor(Math.random() * 1000000000)}`,
        email: `imported${i}@example.com`,
        assignedCollector: "Auto Assigned",
        assignedAgents: [],
        paymentHistory: Math.floor(Math.random() * 10),
        riskScore: Math.floor(Math.random() * 100),
        phoneAvailable: true,
        emailAvailable: true,
        smsAvailable: true,
        predictiveScore: Math.floor(Math.random() * 100),
        priority: "LOW",
      });
    }

    return newRecords;
  };

  const removeUploadFile = (fileId: string) => {
    setUploadFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const clearUploadFiles = () => {
    setUploadFiles([]);
    setUploadResults(null);
    setUploadProgress(0);
  };

  // Editing Handlers
  const handleEditDebtor = (debtor: DebtorSearchResult) => {
    console.log(debtor);
    setEditingRecord({ ...debtor });
    setValidationErrors([]);
    setEditReason("");
    setShowEditDialog(true);
  };

  const validateDebtorData = (
    debtor: DebtorSearchResult,
  ): ValidationError[] => {
    const errors: ValidationError[] = [];

    // Required field validations
    if (!debtor.name.trim()) {
      errors.push({
        field: "name",
        message: "Name is required",
        severity: "error",
      });
    }

    if (!debtor.contractNo.trim()) {
      errors.push({
        field: "contractNo",
        message: "Contract number is required",
        severity: "error",
      });
    }

    if (debtor.debtAmount <= 0) {
      errors.push({
        field: "debtAmount",
        message: "Debt amount must be greater than 0",
        severity: "error",
      });
    }

    // Format validations
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (debtor.email && !emailRegex.test(debtor.email)) {
      errors.push({
        field: "email",
        message: "Invalid email format",
        severity: "error",
      });
    }

    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    if (debtor.phoneNumber && !phoneRegex.test(debtor.phoneNumber)) {
      errors.push({
        field: "phoneNumber",
        message: "Invalid phone number format",
        severity: "error",
      });
    }

    // Business rule validations
    if (debtor.debtAmount > 1000000) {
      errors.push({
        field: "debtAmount",
        message: "Debt amount exceeds maximum limit",
        severity: "warning",
      });
    }

    if (debtor.riskScore > 100 || debtor.riskScore < 0) {
      errors.push({
        field: "riskScore",
        message: "Risk score must be between 0 and 100",
        severity: "error",
      });
    }

    return errors;
  };

  const handleSaveEdit = async () => {
    
    if (!editingRecord) return;

    const errors = validateDebtorData(editingRecord);
    const criticalErrors = errors.filter((e) => e.severity === "error");

    if (criticalErrors.length > 0) {
      setValidationErrors(errors);
      toast({
        title: t("message.validation_failed"),
        description: `Please fix ${criticalErrors.length} error(s) before saving.`,
        variant: "destructive",
      });
      return;
    }

    if (!editReason.trim()) {
      toast({
        title: t("message.edit_reason_required"),
        description: t("message.please_provide_a_reason_for_this_edit"),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Find original record for comparison
      const originalRecord = searchResults.find(
        (r) => r.recordNo === editingRecord.recordNo,
      );
      if (!originalRecord) throw new Error("Original record not found");

      // Create edit history entries for changed fields
      const newHistoryEntries: EditHistory[] = [];
      Object.keys(editingRecord).forEach((key) => {
        const field = key as keyof DebtorSearchResult;
        if (originalRecord[field] !== editingRecord[field]) {
          newHistoryEntries.push({
            id: `${Date.now()}-${key}`,
            recordNo: editingRecord.recordNo,
            field: key,
            oldValue: originalRecord[field],
            newValue: editingRecord[field],
            editedBy: "Current User", // In real app, get from auth context
            editedAt: new Date().toISOString(),
            reason: editReason,
          });
        }
      });

      // Simulate API call
      const payload = {
        contractNo: editingRecord.contractNo,
        cardNo: editingRecord.cardNo,
        name: editingRecord.name,
        client: editingRecord.client,
        // batchNo: Number(editingRecord.batchNo),
        debtAmount: editingRecord.debtAmount,
        daysLate: editingRecord.daysLate,
        priority: editingRecord.priority,
        paymentDueDate: editingRecord.paymentDueDate,
        contactPreference: editingRecord.contactPreference,
        address: editingRecord.address,
        phoneNumber: editingRecord.phoneNumber,
        email: editingRecord.email,
        // assignedCollector: "",
        // assignedAgents: [],
        paymentHistory: editingRecord.paymentHistory,
        riskScore: editingRecord.riskScore,
      };

      const response: ApiResponse = await apiClient.patch(
        `${API_ENDPOINTS.ACCOUNT}/${editingRecord.recordNo}`,
        payload,
      );
      if (!response.success) {
        toast({
          title: t("message.update_failed"),
          description:
            response.message || "Failed to update record. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Update search results
      setSearchResults((prev) =>
        prev.map((r) =>
          r.recordNo === editingRecord.recordNo ? response.data : r,
        ),
      );

      // Add to edit history
      setEditHistory((prev) => [...prev, ...newHistoryEntries]);

      toast({
        title: t("message.record_updated"),
        description: `Successfully updated ${newHistoryEntries.length} field(s) for ${editingRecord.name}.`,
      });

      setShowEditDialog(false);
      setEditingRecord(null);
      setEditReason("");
      setValidationErrors([]);
    } catch (error: any) {
      toast({
        title: t("message.update_failed"),
        description:
          error.message || "Failed to update record. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewHistory = (debtor: DebtorSearchResult) => {
    setEditingRecord(debtor);
    setShowHistoryDialog(true);
  };

  const getRecordHistory = (recordNo: string): EditHistory[] => {
    return editHistory
      .filter((h) => h.recordNo === recordNo)
      .sort(
        (a, b) =>
          new Date(b.editedAt).getTime() - new Date(a.editedAt).getTime(),
      );
  };

  // Document Generation Handlers
  const handleGenerateDocument = async (
    template: string,
    selectedRecords: DebtorSearchResult[],
  ) => {
    
    if (selectedRecords.length === 0) {
      toast({
        title: t("message.no_records_selected"),
        description: t("message.please_select_records_to_generate_documents_for"),
        variant: "destructive",
      });
      return;
    }

    setGeneratingDocument(true);
    try {
      // Simulate document generation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // const recordsData = searchResults.filter(r => selectedRecords.includes(r.recordNo));

      toast({
        title: t("message.documents_generated"),
        // description: `Successfully generated ${template} documents for ${recordsData.length} record(s).`,
      });

      setShowDocumentDialog(false);
      setDocumentTemplate("");
    } catch (error: any) {
      toast({
        title: t("message.generation_failed"),
        description:
          error.message || "Failed to generate documents. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingDocument(false);
    }
  };

  const handleSearch = async (pageNo: number, limit: number | null = null) => {
    
    setLoading(true);
    setError(null);
    try {
      const {
        batchNo,
        client,
        contractNo: contractNumber,
        status,
        name,
        ic,
        pinfl,
        daysLateMin,
        daysLateMax,
        campaigns:campaignIds,
      } = filters;
      // Simulate API call to fetch filtered data
      // await new Promise((resolve) => setTimeout(resolve, 1000));
      if (limit !== null) {
        setItemsPerPage(limit);
      } else {
        limit = itemsPerPage;
      }
      const payload: any = {
        batchNo,
        contractNumber,
        name,
        customerId: ic,
        pinfl: pinfl,
        daysLateMin,
        daysLateMax,
        campaignIds,
        status: [
          ...new Set(
            status
              .map((code) => statusOptions.find((s) => s.code === code))
              .filter(Boolean)
              .map((s) => s?.id || 0),
          ),
        ],
        client,
        page: pageNo,
        limit,
        collectors: [
          ...new Set(
            filters.collector
              .map((name) => agents.find((s) => s.name === name))
              .filter(Boolean)
              .map((c) => c?.id || 0),
          ),
        ],
      };
      if (bulkSearchType !== "" && bulkSearchValues !== "") {
        payload.bulkSearchType = bulkSearchType;
        payload.bulkSearchValues = bulkSearchValues;
      }
      if (dateFilterType !== "" && dateRange?.from && dateRange?.to) {
        payload.dateFilterType = dateFilterType;
        payload.from = dateRange.from.toISOString().split("T")[0];
        payload.to = dateRange.to.toISOString().split("T")[0];
      }
      payload.isCampaign = filters.isCampaign;
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.ACCOUNT}/all/account`,
        payload,
      );
      if (response.success) {
        const apiData = response.data.data;
        // Hide any entries that have been soft-removed (module_id != null)
        const visible = Array.isArray(apiData)
          ? apiData.filter((item: any) => item?.moduleId == null)
          : [];
        setSearchResults(visible);
        setTotalPages(response.data.totalPages);
        setCurrentPage(pageNo);
        if (pageNo === 1) {
          toast({
            title: t("message.search_completed"),
            description: `Found ${response.data.total} results`,
          });
        }
      } else {
        setError(t("message.failed_to_fetch_search_results"));
        toast({
          title: t("message.search_error"),
          description: t("message.failed_to_fetch_search_results_please_try_again"),
          variant: "destructive",
        });
      }
    } catch (err) {
      setError(t("message.failed_to_fetch_search_results"));
      toast({
        title: t("message.search_error"),
        description: t("message.failed_to_fetch_search_results_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  const handleReset = () => {
    setFilters({
      client: [],
      batchNo: "",
      companyNo: "",
      status: [],
      collector: [],
      account: "",
      name: "",
      ic: "",
      pinfl: "",
      contractNo: "",
      city: "",
      postcode: "",
      state: "",
      serviceNo: "",
      cycle: "",
      cardNo: "",
      accountType: "",
      campaigns: [],
      isCampaign: false,
      mia: "",
      sStatus: "",
      aStatus: "",
      colRequest: "",
      debtAmountMin: "",
      debtAmountMax: "",
      daysLateMin: "",
      daysLateMax: "",
      contactPreference: "",
      assignedCollector: "",
      riskScoreMin: "",
      riskScoreMax: "",
      paymentHistoryMin: "",
      paymentHistoryMax: "",
      campaignRange: '',
    });
    setBulkSearchType(null);
    setBulkSearchValues("");
    setDateRange(undefined);
    setDateFilterType(null);
    setAdditionalFlags({
      noPayment: false,
      noFieldVisit: false,
      noFollowUp: false,
      criticalLateOnly: false,
      overdueOnly: false,
      recentContactOnly: false,
    });
    setSearchResults([]);
    // setSelectedResults([]);
    setQuickFilterPreset(null);
  };

  const handleSelectResult = (debtor: DebtorSearchResult, checked: boolean) => {
    setSelectedResults((prev) => {
      if (checked) {
        if (
          !prev.some(
            (item) => String(item.recordNo) === String(debtor.recordNo),
          )
        ) {
          return [...prev, debtor];
        }
        return prev;
      } else {
        return prev.filter(
          (item) => String(item.recordNo) !== String(debtor.recordNo),
        );
      }
    });
  };
  const handleSelectAllResults = (isSelected: boolean) => {
    const pageIds = new Set(searchResults.map((r) => String(r.recordNo)));

    if (isSelected) {
      setSelectedResults((prev) => {
        const existingIds = new Set(prev.map((p) => String(p.recordNo)));
        const newOnes = searchResults.filter(
          (r) => !existingIds.has(String(r.recordNo)),
        );
        return [...prev, ...newOnes];
      });
    } else {
      setSelectedResults((prev) =>
        prev.filter((p) => !pageIds.has(String(p.recordNo))),
      );
    }
  };

  const getStatusColorClass = (color: DebtorSearchResult["statusColor"]) => {
    switch (color) {
      case "red":
        return "bg-red-100 text-red-800";
      case "yellow":
        return "bg-yellow-100 text-yellow-800";
      case "blue":
        return "bg-blue-100 text-blue-800";
      case "white":
        return "bg-gray-100 text-gray-800";
      default:
        return "";
    }
  };
  function getReadableColorScheme(hex: string, lightenPercent: number = 70) {
    // Convert HEX to RGB
    let num = parseInt(hex.replace("#", ""), 16);
    let R = (num >> 16) & 255;
    let G = (num >> 8) & 255;
    let B = num & 255;

    // Lighten color for background
    const bg = adjustColor(R, G, B, lightenPercent);
    const bgHex = rgbToHex(bg);

    // Calculate brightness for deciding text color
    const brightness = (bg[0] * 299 + bg[1] * 587 + bg[2] * 114) / 1000;
    const textColor = brightness > 160 ? "#000000" : "#FFFFFF";

    return { background: bgHex, color: textColor };
  }

  const currentItems = searchResults;
  const paginate = (pageNumber: number) => {
    handleSearch(pageNumber);
  };
  // Quick filter presets
  const applyQuickFilter = (preset: string) => {
    setQuickFilterPreset(preset);
    switch (preset) {
      case "critical-late":
        setFilters((prev) => ({ ...prev, daysLateMin: "60" })); // 60+ days late
        setAdditionalFlags((prev) => ({ ...prev, criticalLateOnly: true }));
        break;
      case "overdue":
        setAdditionalFlags((prev) => ({ ...prev, overdueOnly: true }));
        break;
      case "recent-contact":
        setAdditionalFlags((prev) => ({ ...prev, recentContactOnly: true }));
        break;
      case "high-debt":
        setFilters((prev) => ({ ...prev, debtAmountMin: "10000" }));
        break;
      case "no-contact":
        setAdditionalFlags((prev) => ({ ...prev, noFollowUp: true }));
        break;
      default:
        break;
    }
  };

  // Column visibility toggle
  const toggleColumnVisibility = (column: string) => {
    setVisibleColumns((prev) =>
      prev.includes(column)
        ? prev.filter((col) => col !== column)
        : [...prev, column],
    );
  };

  // Bulk actions
  const handleBulkAction = async (action: string) => {
    
    if (selectedResults.length === 0) {
      toast({
        title: t("message.no_selection"),
        description:
          t("message.please_select_at_least_one_debtor_to_perform_bulk_actions"),
        variant: "destructive",
      });
      return;
    }

    try {
      if (action === "hardCollection") {
        // Create cases for all selected debtors
        const successfulCreations = [];
        const failedCreations = [];

        for (const debtor of selectedResults) {
          try {
            // Validate account id is numeric
            const accountIdNum = parseInt(String(debtor.recordNo), 10);
            if (Number.isNaN(accountIdNum)) {
              failedCreations.push(debtor.recordNo);
              continue;
            }

            // Prefer a valid statusId for case creation
            const statusId = getDefaultCaseStatusId();

            const casePayload = {
              accountId: accountIdNum,
              agentId: user?.id ? parseInt(String(user.id), 10) : undefined,
              // originalAmount: parseFloat(account.totalDebt || "0"),
              // currentBalance: parseFloat(account.overdueDebt || "0"),
              // daysPastDue: parseInt(account.daysOverdue || "0"),
              originalAmount: Number(debtor.debtAmount) || 0,
              currentBalance: Number(debtor.monthlyDebt || debtor.debtAmount) || 0,
              daysPastDue: Number(debtor.daysLate) || 0,
              lastPaymentDate: new Date(),
              notes: "Added from bulk selection",
              priority: "high",
              statusId,
              nextAction: "Review hard collection case",
              nextActionDate: new Date(),
            };

            const response: ApiResponse = await apiClient.post(
              API_ENDPOINTS.CASES,
              casePayload,
            );
            if (response.success) {
              successfulCreations.push(debtor.recordNo);
              // Optimistically update local view status if possible
              if (statusId) {
                setSearchResults((prev) =>
                  prev
                    .map((item) =>
                      String(item.recordNo) === String(debtor.recordNo)
                        ? { ...item, status: statusId, moduleId: 2 }
                        : item,
                    )
                    // Also hide it immediately since moduleId is now set
                    .filter((item) => item.moduleId == null),
                );
              }
            } else {
              failedCreations.push(debtor.recordNo);
            }
          } catch (error) {
            failedCreations.push(debtor.recordNo);
          }
        }

        if (successfulCreations.length > 0) {
          toast({
            title: t("message.cases_created"),
            description: `Successfully created ${successfulCreations.length} cases${failedCreations.length > 0 ? ". " + failedCreations.length + " failed." : ""}`,
            variant:
              successfulCreations.length === selectedResults.length
                ? "default"
                : "destructive",
          });
        } else {
          toast({
            title: t("message.creation_failed"),
            description: t("message.failed_to_create_any_cases_please_try_again"),
            variant: "destructive",
          });
        }
      } else {
        // Handle other bulk actions
        await new Promise((resolve) => setTimeout(resolve, 1500));
        toast({
          title: t("message.bulk_action_completed"),
          description: `Successfully performed ${action} on ${selectedResults.length} selected debtors.`,
        });
      }

      // Clear selection after successful action
      setSelectedResults([]);
    } catch (error) {
      toast({
        title: t("message.bulk_action_failed"),
        description: `Failed to perform ${action} on selected debtors. Please try again.`,
        variant: "destructive",
      });
    }
  };

  // Export functionality
  const handleExport = async (format: string) => {
    
    try {
      // Simulate export process
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Simulate potential error (uncomment to test error handling)
      // if (Math.random() > 0.8) throw new Error('Export failed');

      toast({
        title: t("message.export_completed"),
        description: `Successfully exported ${searchResults.length} results in ${format.toUpperCase()} format.`,
      });
    } catch (error) {
      toast({
        title: t("message.export_failed"),
        description: `Failed to export results in ${format.toUpperCase()} format. Please try again.`,
        variant: "destructive",
      });
    }
  };
  const handlePhoneCall = (account: DebtorSearchResult) => {
    setDebtor(account);
    setIsCallingDialogOpen(true);
  };
  // Handle call completion with remark
  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: CallRecord["disposition"];
  }) => {
    if (callData.disposition != "other") {
      const status: StatusCode | undefined = statuses.find(
        (s) => s.code === callData.disposition,
      );
      if (status) {
        setSearchResults((prev) =>
          prev.map((item) => {
            if (item.recordNo === debtor.recordNo) {
              return { ...item, status: status?.id };
            }
            return item;
          }),
        );
      }
    }
    setIsCallingDialogOpen(false);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Filter Criteria Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {t("label.debtor_advanced_search_title")}
          </CardTitle>
          <CardDescription>
            {t("label.debtor_advanced_search_description")}
          </CardDescription>
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {/* Quick Filter Presets */}
          <div className="space-y-2">
            <Label>{t("label.quick_filters")}</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                  variant={
                    filters.isCampaign ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => {
                    handleFilterChange("isCampaign", !filters.isCampaign)
                    setSearchResults([]);
                  }}
              >
                <Check className="h-4 w-4 mr-1"/>
                {t("button.all")}
              </Button>
              <Button
                  variant={
                    quickFilterPreset === "critical-late" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => applyQuickFilter("critical-late")}
              >
                <AlertTriangle className="h-4 w-4 mr-1"/>
                {t("button.critical_late_60_days")}
              </Button>
              <Button
                  variant={
                    quickFilterPreset === "overdue" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => applyQuickFilter("overdue")}
              >
                <Calendar className="h-4 w-4 mr-1"/>
                {t("button.hard_collection_filters_date_overdue")}
              </Button>
              <Button
                  variant={
                    quickFilterPreset === "recent-contact" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => applyQuickFilter("recent-contact")}
              >
                <Phone className="h-4 w-4 mr-1"/>
                {t("button.recent_contact")}
              </Button>
              <Button
                  variant={
                    quickFilterPreset === "high-debt" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => applyQuickFilter("high-debt")}
              >
                <DollarSign className="h-4 w-4 mr-1"/>
                {t("button.high_debt")}
              </Button>
              <Button
                  variant={
                    quickFilterPreset === "no-contact" ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => applyQuickFilter("no-contact")}
              >
                <Users className="h-4 w-4 mr-1"/>
                {t("button.no_contact")}
              </Button>
            </div>
          </div>
          <Separator/>
          {/* Advanced Options Toggle */}
          <div className="flex items-center justify-between">
            <Label className="text-base font-medium">{t("label.search_filters")}</Label>
            <div className="flex items-center space-x-2">
              <Label htmlFor="advanced-toggle" className="text-sm">
                {t("label.show_advanced_options")}
              </Label>
              <Switch
                  id="advanced-toggle"
                  checked={showAdvancedOptions}
                  onCheckedChange={setShowAdvancedOptions}
              />
            </div>
          </div>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">{t("label.basic_filters")}</TabsTrigger>
              <TabsTrigger value="financial">{t("label.financial_filters")}</TabsTrigger>
              <TabsTrigger value="contact">{t("label.contact_and_priority")}</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="client">
                    {t("label.client")}
                  </Label>
                  <MultiSelect
                      options={[...new Set(clients.map((c) => c.clientName))]}
                      selected={filters.client}
                      onChange={(selected) =>
                          handleFilterChange("client", selected)
                      }
                      placeholder={t("label.client")}
                      showSelectAll={true}
                      searchPlaceholder="Search clients..."
                  />
                </div>
                <div>
                  <Label htmlFor="status">{t("label.status")}</Label>
                  <MultiSelect
                      options={[...new Set(statusOptions.map((s) => s.code))]}
                      selected={filters.status}
                      onChange={(selected) =>
                          handleFilterChange("status", selected)
                      }
                      placeholder={t("label.placeholder_select_status")}
                      showSelectAll={true}
                      searchPlaceholder="Search status..."
                  />
                </div>
                <div>
                  <Label htmlFor="collector">{t("label.collector")}</Label>
                  <MultiSelect
                      options={[...new Set(agents.map((a) => a.name))]}
                      selected={filters.collector}
                      onChange={(selected) =>
                          handleFilterChange("collector", selected)
                      }
                      placeholder={t("label.select_collectors")}
                      showSelectAll={true}
                      searchPlaceholder="Search collectors..."
                  />
                </div>
                <div>
                  <Label htmlFor="client">
                    {t("label.campaign")}
                  </Label>
                  <MultiSelect
                      options={campaigns}
                      selected={filters.campaigns}
                      onChange={(selected) =>
                          handleFilterChange("campaigns", selected)
                      }
                      placeholder={t("label.campaign")}
                      showSelectAll={true}
                      searchPlaceholder="Search campaigns..."
                      searchMode="both"
                      onSearch={searchCampaigns}
                      searchDebounceMs={300}
                      minSearchLength={2}
                  />
                </div>
                <div>
                  <Label htmlFor="name">
                    {t("label.name")}
                  </Label>
                  <Input
                      id="name"
                      placeholder={t("label.name")}
                      value={filters.name}
                      onChange={(e) => handleFilterChange("name", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="ic">{t("label.id")}</Label>
                  <Input
                      id="ic"
                      placeholder={t("label.enter_id")}
                      value={filters.ic}
                      onChange={(e) => handleFilterChange("ic", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="pinfl">{t("label.pinfl")}</Label>
                  <Input
                      id="pinfl"
                      placeholder={t("label.enter_pinfl")}
                      value={filters.pinfl}
                      onChange={(e) =>
                          handleFilterChange("pinfl", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="contractNo">{t("label.contract_no")}</Label>
                  <Input
                      id="contractNo"
                      placeholder={t("label.enter_contract_number")}
                      value={filters.contractNo}
                      onChange={(e) =>
                          handleFilterChange("contractNo", e.target.value)
                      }
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="financial" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="debtAmountMin">{t("label.minimum_debt_amount")}</Label>
                  <Input
                      id="debtAmountMin"
                      type="number"
                      placeholder={t("label.0")}
                      value={filters.debtAmountMin}
                      onChange={(e) =>
                          handleFilterChange("debtAmountMin", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="debtAmountMax">{t("label.maximum_debt_amount")}</Label>
                  <Input
                      id="debtAmountMax"
                      type="number"
                      placeholder={t("label.999999")}
                      value={filters.debtAmountMax}
                      onChange={(e) =>
                          handleFilterChange("debtAmountMax", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="riskScoreMin">{t("label.minimum_risk_score")}</Label>
                  <Input
                      id="riskScoreMin"
                      type="number"
                      placeholder={t("label.0")}
                      value={filters.riskScoreMin}
                      onChange={(e) =>
                          handleFilterChange("riskScoreMin", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="riskScoreMax">{t("label.maximum_risk_score")}</Label>
                  <Input
                      id="riskScoreMax"
                      type="number"
                      placeholder={t("label.100")}
                      value={filters.riskScoreMax}
                      onChange={(e) =>
                          handleFilterChange("riskScoreMax", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="paymentHistoryMin">{t("label.min_payment_history")}</Label>
                  <Input
                      id="paymentHistoryMin"
                      type="number"
                      placeholder={t("label.0")}
                      value={filters.paymentHistoryMin}
                      onChange={(e) =>
                          handleFilterChange("paymentHistoryMin", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="paymentHistoryMax">{t("label.max_payment_history")}</Label>
                  <Input
                      id="paymentHistoryMax"
                      type="number"
                      placeholder={t("label.50")}
                      value={filters.paymentHistoryMax}
                      onChange={(e) =>
                          handleFilterChange("paymentHistoryMax", e.target.value)
                      }
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="daysLateMin">{t("label.min_days_late")}</Label>
                  <Input
                      id="daysLateMin"
                      type="number"
                      placeholder={t("label.0")}
                      value={filters.daysLateMin}
                      onChange={(e) =>
                          handleFilterChange("daysLateMin", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="daysLateMax">{t("label.max_days_late")}</Label>
                  <Input
                      id="daysLateMax"
                      type="number"
                      placeholder={t("label.365")}
                      value={filters.daysLateMax}
                      onChange={(e) =>
                          handleFilterChange("daysLateMax", e.target.value)
                      }
                  />
                </div>
                <div>
                  <Label htmlFor="contactPreference">{t("label.contact_preference")}</Label>
                  <Select
                      onValueChange={(value) =>
                          handleFilterChange("contactPreference", value)
                      }
                      value={filters.contactPreference}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_preference")}/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phone">{t("label.phone")}</SelectItem>
                      <SelectItem value="email">{t("label.email")}</SelectItem>
                      <SelectItem value="sms">{t("button.sms")}</SelectItem>
                      <SelectItem value="letter">{t("label.letter")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="assignedCollector">{t("label.assigned_collector")}</Label>
                  <Select
                      onValueChange={(value) =>
                          handleFilterChange("assignedCollector", value)
                      }
                      value={filters.assignedCollector}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_collector")}/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Collector A">{t("label.collector_a")}</SelectItem>
                      <SelectItem value="Collector B">{t("label.collector_b")}</SelectItem>
                      <SelectItem value="Collector C">{t("label.collector_c")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <Separator/>
          {/* Bulk Search */}
          <div className="space-y-2">
            <Label>{t("label.bulk_search")}</Label>
            <div className="flex items-center gap-4">
              <Select
                  onValueChange={setBulkSearchType}
                  value={bulkSearchType || ""}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue
                      placeholder={t("label.select_type_placeholder",
                      )}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="contractNo">{t("label.contract_no")}</SelectItem>
                  <SelectItem value="cardNo">
                    {t("label.debtor_advanced_search_card_no")}
                  </SelectItem>
                  <SelectItem value="newIC">
                    {t("label.debtor_advanced_search_new_ic")}
                  </SelectItem>
                  <SelectItem value="oldIC">
                    {t("label.debtor_advanced_search_old_ic")}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Textarea
                  placeholder={t("label.bulk_search_placeholder",
                  )}
                  value={bulkSearchValues}
                  onChange={(e) => setBulkSearchValues(e.target.value)}
                  rows={3}
                  className="flex-1"
              />
            </div>
          </div>
          <Separator/>
          {/* Date Range Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="dateFilterType">
                {t("label.date_range_filter")}
              </Label>
              <Select
                  onValueChange={setDateFilterType}
                  value={dateFilterType || ""}
              >
                <SelectTrigger>
                  <SelectValue
                      placeholder={t("label.select_date_type_placeholder",
                      )}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="followUpDate">
                    {t("label.follow_up_date")}
                  </SelectItem>
                  <SelectItem value="paymentDate">
                    {t("label.payment_date")}
                  </SelectItem>
                  <SelectItem value="expiryDate">
                    {t("label.expiry_date")}
                  </SelectItem>
                  <SelectItem value="assignDate">
                    {t("label.assign_date")}
                  </SelectItem>
                  <SelectItem value="chargeOffDate">
                    {t("label.charge_off_date")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t("label.select_date_range")}</Label>
              <DatePickerWithRange date={dateRange} setDate={setDateRange}/>
            </div>
            <div>
              <Label htmlFor="campaign-range">
                {t("label.campaign_range")}
              </Label>
              <Input
                  value={filters.campaignRange}
                  onChange={(e) => handleFilterChange('campaignRange',e.target.value)}
                  id='campaign-range'
                  type={t("label.number")}
                  placeholder={t("label.campaign_range_placeholder")}/>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                  id="noPayment"
                  checked={additionalFlags.noPayment}
                  onCheckedChange={(checked: boolean) =>
                      handleFlagChange("noPayment", checked)
                  }
              />
              <Label htmlFor="noPayment">
                {t("label.no_payment")}
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                  id="noFieldVisit"
                  checked={additionalFlags.noFieldVisit}
                  onCheckedChange={(checked: boolean) =>
                      handleFlagChange("noFieldVisit", checked)
                  }
              />
              <Label htmlFor="noFieldVisit">
                {t("label.no_field_visit")}
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                  id="noFollowUp"
                  checked={additionalFlags.noFollowUp}
                  onCheckedChange={(checked: boolean) =>
                      handleFlagChange("noFollowUp", checked)
                  }
              />
              <Label htmlFor="noFollowUp">
                {t("label.no_follow_up")}
              </Label>
            </div>
            {showAdvancedOptions && (
                <>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="criticalLateOnly"
                        checked={additionalFlags.criticalLateOnly}
                        onCheckedChange={(checked: boolean) =>
                            handleFlagChange("criticalLateOnly", checked)
                        }
                    />
                    <Label htmlFor="criticalLateOnly">
                      {t("label.critical_late_only_60_days")}
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="overdueOnly"
                        checked={additionalFlags.overdueOnly}
                        onCheckedChange={(checked: boolean) =>
                            handleFlagChange("overdueOnly", checked)
                        }
                    />
                    <Label htmlFor="overdueOnly">{t("label.overdue_only")}</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="recentContactOnly"
                        checked={additionalFlags.recentContactOnly}
                        onCheckedChange={(checked: boolean) =>
                            handleFlagChange("recentContactOnly", checked)
                        }
                    />
                    <Label htmlFor="recentContactOnly">{t("label.recent_contact_only")}</Label>
                  </div>
                </>
            )}
          </div>
          {/* Buttons */}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2"/>{" "}
              {t("button.reset_field")}
            </Button>
            <Button onClick={() => handleSearch(1)} disabled={loading}>
              {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin"/>{" "}
                    {t("button.common_searching")}
                  </>
              ) : (
                  <>
                    <Search className="h-4 w-4 mr-2"/> {t("button.search")}
                  </>
              )}
            </Button>
            <Button variant="secondary">
              <Calendar className="h-4 w-4 mr-2"/>{" "}
              {t("button.today_follow_up")}
            </Button>
            <Button variant="secondary">
              <Calendar className="h-4 w-4 mr-2"/>{" "}
              {t("button.check_today_remark")}
            </Button>{" "}
            <Button variant="secondary">
              <DollarSign className="h-4 w-4 mr-2"/>{" "}
              {t("button.this_month_ptp")}
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="secondary">
                  <Download className="h-4 w-4 mr-2"/> {t("button.export")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48">
                <div className="space-y-2">
                  <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => handleExport("csv")}
                  >
                    <Download className="h-4 w-4 mr-2"/> {t("button.export_csv")}
                  </Button>
                  <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => handleExport("excel")}
                  >
                    <Download className="h-4 w-4 mr-2"/> {t("button.export_excel")}
                  </Button>
                  <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => handleExport("pdf")}
                  >
                    <Download className="h-4 w-4 mr-2"/> {t("button.export_pdf")}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <Upload className="h-4 w-4 mr-2"/> {t("button.import_data")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center space-x-2">
                    <Upload className="h-5 w-5"/>
                    <span>{t("label.bulk_data_import")}</span>
                  </DialogTitle>
                  <DialogDescription>
                    {t("label.upload_csv_excel_or_json_files_to_import_debtor_data_support")}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                  {/* File Selection Area */}
                  <div>
                    <Label>{t("label.select_files")}</Label>
                    <div
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.add(
                              "border-blue-400",
                              "bg-blue-50",
                          );
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove(
                              "border-blue-400",
                              "bg-blue-50",
                          );
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove(
                              "border-blue-400",
                              "bg-blue-50",
                          );
                          const files = e.dataTransfer.files;
                          if (files.length > 0) {
                            handleFileSelect(files);
                          }
                        }}
                    >
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2"/>
                      <p className="text-sm text-gray-600">
                        <span className="text-blue-600 hover:text-blue-500 font-medium">
                          {t("label.click_to_select_files")}
                        </span>{" "}
                        {t("label.or_drag_and_drop_files_here")}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {t("label.maximum_file_size_10mb_per_file")}
                      </p>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".csv,.xlsx,.xls,.json,.txt"
                        onChange={(e) => {
                          if (e.target.files) {
                            handleFileSelect(e.target.files);
                          }
                        }}
                        className="hidden"
                    />
                  </div>

                  {/* File List */}
                  {uploadFiles.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label>{t("label.files_to_upload")}{uploadFiles.length})</Label>
                          <Button
                              variant="ghost"
                              size="sm"
                              onClick={clearUploadFiles}
                          >
                            <X className="h-4 w-4 mr-1"/>
                            {t("button.clear_all")}
                          </Button>
                        </div>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {uploadFiles.map((file) => (
                              <div
                                  key={file.id}
                                  className="flex items-center space-x-3 p-3 border rounded-lg"
                              >
                                <div className="flex-shrink-0">
                                  {file.status === "pending" && (
                                      <FileText className="h-4 w-4 text-gray-500"/>
                                  )}
                                  {file.status === "uploading" && (
                                      <RefreshCw className="h-4 w-4 text-blue-500 animate-spin"/>
                                  )}
                                  {file.status === "success" && (
                                      <CheckCircle className="h-4 w-4 text-green-500"/>
                                  )}
                                  {file.status === "error" && (
                                      <AlertCircle className="h-4 w-4 text-red-500"/>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {file.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {(file.size / 1024 / 1024).toFixed(2)} {t("label.mb")}
                                  </p>
                                  {file.status === "uploading" && (
                                      <Progress
                                          value={file.progress}
                                          className="mt-1"
                                      />
                                  )}
                                  {file.error && (
                                      <p className="text-xs text-red-500 mt-1">
                                        {file.error}
                                      </p>
                                  )}
                                </div>

                                <div className="flex items-center space-x-2">
                                  <Badge
                                      variant={
                                        file.status === "pending"
                                            ? "secondary"
                                            : file.status === "uploading"
                                                ? "default"
                                                : file.status === "success"
                                                    ? "default"
                                                    : "destructive"
                                      }
                                  >
                                    {file.status === "success"
                                        ? "Success"
                                        : file.status === "error"
                                            ? "Failed"
                                            : file.status === "uploading"
                                                ? "Uploading"
                                                : "Pending"}
                                  </Badge>
                                  {file.status === "pending" && (
                                      <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => removeUploadFile(file.id)}
                                      >
                                        <X className="h-3 w-3"/>
                                      </Button>
                                  )}
                                </div>
                              </div>
                          ))}
                        </div>
                      </div>
                  )}

                  {/* Upload Progress */}
                  {isUploading && (
                      <div>
                        <Label>{t("label.overall_progress")}</Label>
                        <Progress value={uploadProgress} className="mt-2"/>
                        <p className="text-sm text-gray-600 mt-1">
                          {t("label.processing_files")} {Math.round(uploadProgress)}{t("label.complete")}
                        </p>
                      </div>
                  )}

                  {/* Upload Results */}
                  {uploadResults && (
                      <div className="space-y-2">
                        <Label>{t("label.upload_results")}</Label>
                        <div className="grid grid-cols-3 gap-4">
                          <Card>
                            <CardContent className="p-4 text-center">
                              <CheckCircle className="h-6 w-6 text-green-500 mx-auto mb-2"/>
                              <p className="text-2xl font-bold text-green-600">
                                {uploadResults.successful}
                              </p>
                              <p className="text-sm text-gray-600">{t("label.successful")}</p>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardContent className="p-4 text-center">
                              <AlertCircle className="h-6 w-6 text-red-500 mx-auto mb-2"/>
                              <p className="text-2xl font-bold text-red-600">
                                {uploadResults.failed}
                              </p>
                              <p className="text-sm text-gray-600">{t("message.dashboard_status_failed")}</p>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardContent className="p-4 text-center">
                              <Database className="h-6 w-6 text-blue-500 mx-auto mb-2"/>
                              <p className="text-2xl font-bold text-blue-600">
                                {uploadResults.newRecords.length}
                              </p>
                              <p className="text-sm text-gray-600">{t("label.new_records")}</p>
                            </CardContent>
                          </Card>
                        </div>
                        {uploadResults.errors.length > 0 && (
                            <div className="mt-4">
                              <Label className="text-red-600">{t("label.errors")}</Label>
                              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-2">
                                {uploadResults.errors.map((error, index) => (
                                    <p key={index} className="text-sm text-red-700">
                                      {error}
                                    </p>
                                ))}
                              </div>
                            </div>
                        )}
                      </div>
                  )}
                </div>

                <DialogFooter>
                  <Button
                      variant="outline"
                      onClick={() => setShowUploadDialog(false)}
                  >
                    {t("button.close")}
                  </Button>
                  <Button
                      onClick={handleBulkUpload}
                      disabled={uploadFiles.length === 0 || isUploading}
                  >
                    {isUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin"/>
                          {t("button.processing")}
                        </>
                    ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2"/>
                          {t("button.start_upload")}
                        </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Account View (Results Page) */}
      {loading && <p>{t("label.loading_search_results")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && searchResults.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">
                    {t("label.search_results")}
                  </CardTitle>
                  <CardDescription>
                    {t("label.search_results_description")}
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  {/* View Mode Toggle */}
                  <div className="flex items-center space-x-1 border rounded-md p-1">
                    <Button
                        variant={viewMode === "table" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("table")}
                    >
                      <List className="h-4 w-4"/>
                    </Button>
                    <Button
                        variant={viewMode === "grid" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setViewMode("grid")}
                    >
                      <Grid className="h-4 w-4"/>
                    </Button>
                  </div>

                  {/* Sort Options */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder={t("label.sort_by")}/>
                    </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recordNo">{t("label.record_no")}</SelectItem>
                    <SelectItem value="name">{t("label.name")}</SelectItem>
                    <SelectItem value="debtAmount">{t("button.debt_amount")}</SelectItem>
                    <SelectItem value="daysLate">{t("label.days_late")}</SelectItem>
                    <SelectItem value="riskScore">{t("label.risk_score")}</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                  }
                >
                  <ArrowUpDown className="h-4 w-4" />
                </Button>

                {/* Column Visibility */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4 mr-2" />
                      {t("button.columns")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        {t("label.show_hide_columns")}
                      </Label>
                      {[
                        "recordNo",
                        "contractNo",
                        "name",
                        "client",
                        "debtAmount",
                        "daysLate",
                        "status",
                        "actions",
                      ].map((column) => (
                        <div
                          key={column}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={column}
                            checked={visibleColumns.includes(column)}
                            onCheckedChange={() =>
                              toggleColumnVisibility(column)
                            }
                          />
                          <Label
                            htmlFor={column}
                            className="text-sm capitalize"
                          >
                            {column.replace(/([A-Z])/g, " $1").trim()}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                {" "}
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={
                          searchResults.length > 0 &&
                          searchResults.every((result) =>
                            selectedResults.some(
                              (sel) => sel.recordNo === result.recordNo,
                            ),
                          )
                        }
                        onCheckedChange={(checked: boolean) =>
                          handleSelectAllResults(checked)
                        }
                      />
                    </TableHead>
                    {visibleColumns.includes("recordNo") && (
                      <TableHead>
                        {t("label.debtor_advanced_search_record_no")}
                      </TableHead>
                    )}
                    {visibleColumns.includes("contractNo") && (
                      <TableHead>{t("label.contract_no")}</TableHead>
                    )}
                    {visibleColumns.includes("name") && (
                      <TableHead>{t("label.name")}</TableHead>
                    )}
                    {visibleColumns.includes("client") && (
                      <TableHead>
                        {t("label.client")}
                      </TableHead>
                    )}
                    {visibleColumns.includes("debtAmount") && (
                      <TableHead>{t("button.debt_amount")}</TableHead>
                    )}
                    {visibleColumns.includes("daysLate") && (
                      <TableHead>{t("label.days_late")}</TableHead>
                    )}
                    {visibleColumns.includes("status") && (
                      <TableHead>{t("label.status")}</TableHead>
                    )}
                    {visibleColumns.includes("actions") && (
                      <TableHead>
                        {t("button.actions")}
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>{" "}
                <TableBody>
                  {currentItems.map((debtor) => (
                    <TableRow
                      key={debtor.recordNo}
                      style={getReadableColorScheme(
                        statusColorObj[
                          debtor?.status as keyof typeof statusColorObj
                        ] ?? "#000",
                      )}
                    >
                      <TableCell>
                        <Checkbox
                          checked={
                            !!selectedResults.find(
                              (s) => s.recordNo === debtor.recordNo,
                            )
                          }
                          onCheckedChange={(checked: boolean) =>
                            handleSelectResult(debtor, checked)
                          }
                        />
                      </TableCell>
                      {visibleColumns.includes("recordNo") && (
                        <TableCell>{debtor.recordNo}</TableCell>
                      )}
                      {visibleColumns.includes("contractNo") && (
                        <TableCell>{debtor.contractNo}</TableCell>
                      )}
                      {visibleColumns.includes("name") && (
                        <TableCell>{debtor.name}</TableCell>
                      )}
                      {visibleColumns.includes("client") && (
                        <TableCell>{debtor.client}</TableCell>
                      )}
                      {visibleColumns.includes("debtAmount") && (
                        <TableCell>
                          {formatCurrency(debtor.debtAmount)}
                        </TableCell>
                      )}
                      {visibleColumns.includes("daysLate") && (
                        <TableCell>
                          <Badge
                            variant={
                              getDaysLateCategory(debtor.daysLate).variant
                            }
                          >
                            {getDaysLateCategory(debtor.daysLate).category}
                          </Badge>
                        </TableCell>
                      )}
                      {visibleColumns.includes("status") && (
                        <TableCell>
                          <Badge
                            style={{
                              background:
                                statusColorObj[
                                  debtor?.status as keyof typeof statusColorObj
                                ] ?? "#000",
                            }}
                          >
                            {statusObj[
                              debtor?.status as keyof typeof statusObj
                            ] ?? ""}
                          </Badge>
                        </TableCell>
                      )}
                      {visibleColumns.includes("actions") && (
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button
                              variant="outline"
                              className="bg-[#0ABAB5]"
                              size="sm"
                              onClick={() => onViewDebtorDetails(debtor)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {permissions.includes("edit_account") && (
                              <Button
                                variant="outline"
                                className="bg-[#0ABAB5]"
                                size="sm"
                                onClick={() => handleEditDebtor(debtor)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                                className="bg-[#0ABAB5]"
                                size="sm"
                                onClick={() => handleViewHistory(debtor)}
                            >
                              <History className="h-4 w-4" />
                            </Button>
                            {permissions.includes("make_calls") && (
                              <Button variant="outline"  className="bg-[#0ABAB5]" size="sm">
                                <Phone
                                  className="h-4 w-4"
                                  onClick={() => handlePhoneCall(debtor)}
                                />
                              </Button>
                            )}
                            <Button variant="outline"  className="bg-[#0ABAB5]" size="sm">
                              <Mail className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>{" "}
            {/* Bulk Actions Bar */}
            {selectedResults.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-800">
                    {selectedResults.length} {t("label.item_s_selected")}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkAction("assign")}
                    >
                      <Users className="h-4 w-4 mr-1" />
                      {t("button.assign_collector")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkAction("daysLate")}
                    >
                      <Clock className="h-4 w-4 mr-1" />
                      {t("button.update_days_late")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkAction("export")}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      {t("button.export_selected")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleBulkAction("hardCollection")}
                    >
                      <Target className="h-4 w-4 mr-1" />
                      {t("button.add_to_hard_collection")}
                    </Button>
                    <Dialog
                      open={showDocumentDialog}
                      onOpenChange={setShowDocumentDialog}
                    >
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4 mr-1" />
                          {t("button.generate_documents")}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{t("button.generate_documents")}</DialogTitle>
                          <DialogDescription>
                            {t("label.generate_legal_documents_for")}{" "}
                            {selectedResults.length} {t("label.selected_record_s")}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>{t("label.document_template")}</Label>
                            <Select
                              value={documentTemplate}
                              onValueChange={setDocumentTemplate}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t("label.select_a_template")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="demand_letter">
                                  {t("label.demand_letter")}
                                </SelectItem>
                                <SelectItem value="payment_notice">
                                  {t("label.payment_notice")}
                                </SelectItem>
                                <SelectItem value="legal_notice">
                                  {t("label.legal_notice")}
                                </SelectItem>
                                <SelectItem value="settlement_agreement">
                                  {t("label.settlement_agreement")}
                                </SelectItem>
                                <SelectItem value="court_filing">
                                  {t("label.court_filing")}
                                </SelectItem>
                                <SelectItem value="payment_plan">
                                  {t("label.payment_plan")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setShowDocumentDialog(false)}
                          >
                            {t("button.cancel")}
                          </Button>
                          <Button
                            onClick={() =>
                              handleGenerateDocument(
                                documentTemplate,
                                selectedResults,
                              )
                            }
                            disabled={!documentTemplate || generatingDocument}
                          >
                            {generatingDocument ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                {t("button.generating")}
                              </>
                            ) : (
                              <>
                                <FileText className="h-4 w-4 mr-2" />
                                {t("button.generate")}
                              </>
                            )}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedResults([])}
                    >
                      {t("button.clear_selection")}
                    </Button>
                  </div>
                </div>
              </div>
            )}
            {/* Bottom bar buttons and pagination */}
            <div className="flex justify-between items-center mt-4">
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  {t("button.clear_all")}
                </Button>
                <Button variant="outline" size="sm">
                  {t("button.clear_layout")}
                </Button>
                <Button variant="outline" size="sm">
                  {t("button.export_list")}
                </Button>
                <Button variant="outline" size="sm">
                  {t("button.expand_all_groups")}
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-1" />
                      {t("button.group_by")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        {t("label.group_results_by")}
                      </Label>
                      <RadioGroup
                        value={groupBy || ""}
                        onValueChange={setGroupBy}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="" id="no-group" />
                          <Label htmlFor="no-group">{t("label.no_grouping")}</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="client" id="group-client" />
                          <Label htmlFor="group-client">{t("label.client")}</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem
                            value="daysLate"
                            id="group-daysLate"
                          />
                          <Label htmlFor="group-daysLate">
                            {t("label.days_late_range")}
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem
                            value="collector"
                            id="group-collector"
                          />
                          <Label htmlFor="group-collector">{t("label.collector")}</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex items-center space-x-4">
                <Select
                  value={String(itemsPerPage)}
                  onValueChange={(value) => {
                    setItemsPerPage(Number(value));
                    handleSearch(1, Number(value));
                  }}
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue placeholder={t("label.placeholder_items_per_page")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <CompletePagination
                  currentPage={currentPage}
                  paginate={paginate}
                  totalPages={totalPages}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Predictive Settings Section */}
      { searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5" />
                  <span>{t("button.calls_quick_predictive_settings")}</span>
                </CardTitle>
                <CardDescription>
                  {t("label.configure_predictive_dialer_settings_and_campaign_automation")}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setShowPredictiveSettings(!showPredictiveSettings)
                  }
                >
                  <Settings className="h-4 w-4 mr-1" />
                  {showPredictiveSettings ? "Hide Settings" : "Show Settings"}
                </Button>
                <span className="text-sm text-muted-foreground">
                  {t("label.no_active_campaign")}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Statistics Cards */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("label.available_phone_numbers")}
                      </p>
                      <p className="text-2xl font-bold text-green-600">
                        {availablePhoneNumbers}
                        {/* {Math.floor(Math.random() * 50) + 10} */}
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
                        {t("label.available_email_addresses")}
                      </p>
                      <p className="text-2xl font-bold text-blue-600">
                        {availableEmails}
                      </p>
                    </div>
                    <Mail className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("label.available_sms_numbers")}
                      </p>
                      <p className="text-2xl font-bold text-purple-600">
                        {availablePhoneNumbers}
                        {/* {Math.floor(Math.random() * 40) + 15} */}
                      </p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-purple-500" />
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
                        {fetchedResults.length}
                      </p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-3 mb-6">
              <Button
                variant="outline"
                onClick={() =>
                  setShowPredictiveSettings(!showPredictiveSettings)
                }
              >
                <Settings className="h-4 w-4 mr-2" />
                {showPredictiveSettings ? "Hide" : "Show"} {t("button.calls_quick_predictive_settings")}
              </Button>

              <Button onClick={handleFetchNumbers} disabled={loading}>
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                {t("button.fetch_numbers")}
              </Button>

              <Button
                onClick={handleCreateCampaign}
                disabled={loading || (selectedResults.length === 0 && Number(filters.campaignRange) === 0)}
              >
                <Plus className="h-4 w-4 mr-2" />
                {t("button.create_campaign")}
              </Button>

              <Button
                onClick={handleStartCampaign}
                disabled={loading || !predictiveSettings.campaignName}
                variant="default"
              >
                <Play className="h-4 w-4 mr-2" />
                {t("button.start_campaign")}
              </Button>
            </div>

            {/* Predictive Settings Form */}
            {showPredictiveSettings && (
              <div className="space-y-6 border-t pt-6">
                {/* Checkboxes */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="available-numbers-only"
                        checked={predictiveSettings.availableNumbersOnly}
                        onCheckedChange={(checked) =>
                            handlePredictiveSettingChange(
                                "availableNumbersOnly",
                                checked,
                            )
                        }
                    />
                    <Label htmlFor="available-numbers-only">
                      {t("label.available_numbers_only")}
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="predictive-mode"
                        checked={predictiveSettings.predictiveMode}
                        onCheckedChange={(checked) =>
                            handlePredictiveSettingChange("predictiveMode", checked)
                        }
                    />
                    <Label htmlFor="predictive-mode">{t("label.predictive_mode")}</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="enable-multi-assign"
                        checked={predictiveSettings.enableMultiAssign}
                        onCheckedChange={(checked) =>
                            handlePredictiveSettingChange(
                                "enableMultiAssign",
                                checked,
                            )
                        }
                    />
                    <Label htmlFor="enable-multi-assign">
                      {t("label.enable_multi_assign")}
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="auto-create-campaign"
                        checked={predictiveSettings.autoCreateCampaign}
                        onCheckedChange={(checked) =>
                            handlePredictiveSettingChange(
                                "autoCreateCampaign",
                                checked,
                            )
                        }
                    />
                    <Label htmlFor="auto-create-campaign">
                      {t("label.auto_create_campaign")}
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="schedule-campaign"
                        checked={predictiveSettings.scheduleCampaign}
                        onCheckedChange={(checked) =>
                            handlePredictiveSettingChange(
                                "scheduleCampaign",
                                checked,
                            )
                        }
                    />
                    <Label htmlFor="schedule-campaign">{t("label.schedule_campaign")}</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                        id="auto-distribute-records"
                        checked={predictiveSettings.autoDistributeRecords}
                        onCheckedChange={(checked) =>
                            handlePredictiveSettingChange(
                                "autoDistributeRecords",
                                checked,
                            )
                        }
                    />
                    <Label htmlFor="auto-distribute-records">
                      {t("label.auto_distribute_records_after_fetching")}
                    </Label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="fetch-number">{t("label.fetch_number")}</Label>
                      <Input
                        id="fetch-number"
                        type="number"
                        value={predictiveSettings.fetchNumber}
                        onChange={(e) =>
                          handlePredictiveSettingChange(
                            "fetchNumber",
                            parseInt(e.target.value) || 0,
                          )
                        }
                        placeholder={t("label.0")}
                      />
                    </div>

                    <div>
                    <div className="flex items-center">
  <Label htmlFor="campaign-name">
    {t("label.campaign_name")}
  </Label>

  {script && (
    <InfoModal
      content={
        <div className="p-4 max-h-96 overflow-y-auto">
          <p className="text-gray-700 whitespace-pre-line">
            {script}
          </p>
        </div>
      }
    />
  )}
</div>
                      <Input
                        id="campaign-name"
                        value={predictiveSettings.campaignName}
                        onChange={(e) =>
                          handlePredictiveSettingChange(
                            "campaignName",
                            e.target.value,
                          )
                        }
                        placeholder={t("label.enter_campaign_full_name")}
                      />
                    </div>

                    <div>
                      <Label htmlFor="campaign-priority">
                        {t("label.campaign_priority")}
                      </Label>
                      <Select
                        value={predictiveSettings.campaignPriority}
                        onValueChange={(value) =>
                          handlePredictiveSettingChange(
                            "campaignPriority",
                            value,
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("label.hard_collection_dialogs_case_details_placeholders_priority")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">{t("label.low")}</SelectItem>
                          <SelectItem value="medium">{t("label.medium")}</SelectItem>
                          <SelectItem value="high">{t("label.high")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="schedule-time">{t("label.schedule_time")}</Label>
                      <Input
                        id="schedule-time"
                        type="datetime-local"
                        value={predictiveSettings.scheduleTime}
                        onChange={(e) =>
                          handlePredictiveSettingChange(
                            "scheduleTime",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="campaign-type">{t("label.campaign_type")}</Label>
                      <Select
                          value={predictiveSettings.campaignType}
                          onValueChange={(value) =>
                              handlePredictiveSettingChange("campaignType", value)
                          }
                      >
                        <SelectTrigger>
                          <SelectValue/>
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
                    { predictiveSettings.campaignType === 'ivr_dialer' && (
                        <div>
                          <Label htmlFor="voice-file">{t("label.voice_file")}</Label>
                          <Select
                              value={predictiveSettings.voiceFileId || ''}
                              onValueChange={(value) =>
                                  handlePredictiveSettingChange("voiceFileId", value)
                              }
                          >
                            <SelectTrigger>
                              <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                              {voiceFiles.map(file => (
                                  <SelectItem value={file.id}>
                                    <div className="flex items-center">
                                      <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={(e) => {
                                            console.log(e)
                                            e.stopPropagation();
                                            handlePlayAudio(file)
                                          }}
                                          className="h-8 w-8 p-0 z-[100]"
                                      >
                                        {playingAudio === file.id ? (
                                            <Pause className="h-4 w-4"/>
                                        ) : (
                                            <Play className="h-4 w-4"/>
                                        )}
                                      </Button>
                                      {file.name}
                                    </div>
                                  </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                    )}
                    {predictiveSettings.campaignType === 'ivr_template' && (
  <div>
    <Label htmlFor="ivr-template">{t("label.ivr_voice_template")}</Label>

    <Select
      value={predictiveSettings.ivrTemplateId || ''}
      onValueChange={(value) =>
        handlePredictiveSettingChange('ivrTemplateId', value)
      }
    >
      <SelectTrigger>
        <SelectValue placeholder={t("label.select_ivr_template")} />
      </SelectTrigger>

      <SelectContent>
        {ivrVoiceTemplates.map((template) => (
          <SelectItem key={template.id} value={template.id.toString()}>
            <div className="flex items-center gap-2">
              <span>{template.name}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
)}

                    <div>
                      <Label htmlFor="dial-ratio">{t("label.dial_ratio")}</Label>
                      <Input
                          id="dial-ratio"
                          type="number"
                          step="0.1"
                          min="1"
                          max="5"
                          value={predictiveSettings.dialRatio}
                          onChange={(e) =>
                              handlePredictiveSettingChange(
                                  "dialRatio",
                                  parseFloat(e.target.value) || 1,
                              )
                          }
                      />
                    </div>

                    <div>
                      <Label htmlFor="max-concurrent">
                        {t("label.max_concurrent_calls")}
                      </Label>
                      <Input
                          id="max-concurrent"
                          type="number"
                          min="1"
                          max="50"
                          value={predictiveSettings.maxConcurrentCalls}
                          onChange={(e) =>
                              handlePredictiveSettingChange(
                                  "maxConcurrentCalls",
                                  parseInt(e.target.value) || 10,
                              )
                          }
                      />
                    </div>
                  </div>
                </div>


                {/* Multi-Assignment Configuration */}
                {predictiveSettings.enableMultiAssign && (
                    <div className="border-t pt-4">
                      <h4 className="text-lg font-semibold mb-4">
                        {t("label.multi_assignment_configuration")}
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="assignment-strategy">
                            {t("label.assignment_strategy")}
                          </Label>
                          <Select
                              value={predictiveSettings.assignmentStrategy}
                              onValueChange={(value) =>
                                  handlePredictiveSettingChange(
                                      "assignmentStrategy",
                                      value,
                                  )
                              }
                          >
                            <SelectTrigger>
                              <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="round_robin">
                                {t("label.round_robin")}
                            </SelectItem>
                            <SelectItem value="load_balanced">
                              {t("label.load_balanced")}
                            </SelectItem>
                            <SelectItem value="skill_based">
                              {t("label.skill_based")}
                            </SelectItem>
                            <SelectItem value="priority_based">
                              {t("label.priority_based")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* <div>
                        <Label htmlFor="max-records-per-collector">
                          {t("label.max_records_per_collector")}
                        </Label>
                        <Input
                          id="max-records-per-collector"
                          type="number"
                          min="1"
                          max="100"
                          value={predictiveSettings.maxRecordsPerCollector}
                          onChange={(e) =>
                            handlePredictiveSettingChange(
                              "maxRecordsPerCollector",
                              parseInt(e.target.value) || 20,
                            )
                          }
                        />
                      </div> */}
                      {!['predictive_dialer', 'ivr_dialer', 'ivr_template'].includes(
  predictiveSettings.campaignType
) && (
  <div>
    <Label htmlFor="max-records-per-collector">
      {t("label.max_records_per_collector")}
    </Label>

    <Input
      id="max-records-per-collector"
      type="number"
      min="1"
      max="100"
      value={predictiveSettings.maxRecordsPerCollector}
      onChange={(e) =>
        handlePredictiveSettingChange(
          "maxRecordsPerCollector",
          parseInt(e.target.value) || 20,
        )
      }
    />
  </div>
)}

                    </div>

                    <div className="mt-4">
                      <Label>{t("label.assigned_collectors")}</Label>
                      <div className="mt-2">
                        <MultiSelect
                          options={[...new Set(agents.map((a) => a.name))]}
                          selected={predictiveSettings.assignedCollectors}
                          onChange={(selected) =>
                            handlePredictiveSettingChange(
                              "assignedCollectors",
                              selected,
                            )
                          }
                          placeholder={t("label.add_collector")}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {t("label.no_collectors_selected_use_dropdown_below_to_add_collectors")}
                      </p>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <Button
                    onClick={handleExecuteBulkAssignment}
                    disabled={loading || selectedResults.length === 0}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    {t("button.execute_bulk_assignment")}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit Debtor Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Edit className="h-5 w-5" />
              <span>{t("label.edit_debtor_record")}</span>
            </DialogTitle>
            <DialogDescription>
              {t("label.make_changes_to_the_debtor_information_all_changes_will_be_l")}
            </DialogDescription>
          </DialogHeader>

          {editingRecord && (
            <div className="space-y-6">
              {/* Validation Errors */}
              {validationErrors.length > 0 && (
                <div className="space-y-2">
                  {validationErrors.map((error, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border ${
                        error.severity === "error"
                          ? "bg-red-50 border-red-200 text-red-700"
                          : "bg-yellow-50 border-yellow-200 text-yellow-700"
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        {error.severity === "error" ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <AlertTriangle className="h-4 w-4" />
                        )}
                        <span className="font-medium">{error.field}:</span>
                        <span>{error.message}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">{t("label.basic_information")}</TabsTrigger>
                  <TabsTrigger value="financial">{t("label.financial_details")}</TabsTrigger>
                  <TabsTrigger value="contact">{t("label.contact_information")}</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-name">{t("label.name")}</Label>
                      <Input
                        id="edit-name"
                        value={editingRecord.name}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, name: e.target.value } : null,
                          )
                        }
                        className={
                          validationErrors.some((e) => e.field === "name")
                            ? "border-red-500"
                            : ""
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-contract">{t("label.contract_number")}</Label>
                      <Input
                        id="edit-contract"
                        value={editingRecord.contractNo}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? { ...prev, contractNo: e.target.value }
                              : null,
                          )
                        }
                        className={
                          validationErrors.some((e) => e.field === "contractNo")
                            ? "border-red-500"
                            : ""
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-card">{t("label.card_number")}</Label>
                      <Input
                        id="edit-card"
                        value={editingRecord.cardNo}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, cardNo: e.target.value } : null,
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-client">{t("label.client")}</Label>
                      <Select
                        value={editingRecord.client}
                        onValueChange={(value) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, client: value } : null,
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem
                              key={client.id}
                              value={client.clientName}
                            >
                              {client.clientName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/*<div>*/}
                    {/*  <Label htmlFor="edit-batch">Batch Number</Label>*/}
                    {/*  <Input*/}
                    {/*    id="edit-batch"*/}
                    {/*    type="number"*/}
                    {/*    value={editingRecord.batchNo}*/}
                    {/*    onChange={(e) =>*/}
                    {/*      setEditingRecord((prev) =>*/}
                    {/*        prev ? { ...prev, batchNo: e.target.value } : null,*/}
                    {/*      )*/}
                    {/*    }*/}
                    {/*  />*/}
                    {/*</div>*/}
                    <div>
                      <Label htmlFor="edit-daysLate">{t("label.days_late")}</Label>
                      <Input
                        id="edit-daysLate"
                        type="number"
                        min="0"
                        value={editingRecord.daysLate}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  daysLate: parseInt(e.target.value) || 0,
                                }
                              : null,
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-paymentDueDate">
                        {t("label.payment_due_date")}
                      </Label>
                      <Input
                        id="edit-paymentDueDate"
                        type="date"
                        value={
                          editingRecord.paymentDueDate
                            ? new Date(editingRecord.paymentDueDate)
                                .toISOString()
                                .split("T")[0]
                            : new Date().toISOString().split("T")[0]
                        }
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? { ...prev, paymentDueDate: e.target.value }
                              : null,
                          )
                        }
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="financial" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-debt">{t("label.debt_amount_juhkcv")}</Label>
                      <Input
                        id="edit-debt"
                        type="number"
                        min="0"
                        step="0.01"
                        value={editingRecord.debtAmount}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  debtAmount: parseFloat(e.target.value) || 0,
                                }
                              : null,
                          )
                        }
                        className={
                          validationErrors.some((e) => e.field === "debtAmount")
                            ? "border-red-500"
                            : ""
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-risk">{t("label.risk_score_0_100")}</Label>
                      <Input
                        id="edit-risk"
                        type="number"
                        min="0"
                        max="100"
                        value={editingRecord.riskScore}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  riskScore: parseInt(e.target.value) || 0,
                                }
                              : null,
                          )
                        }
                        className={
                          validationErrors.some((e) => e.field === "riskScore")
                            ? "border-red-500"
                            : ""
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-payment-history">
                        {t("button.payment_history")}
                      </Label>
                      <Input
                        id="edit-payment-history"
                        type="number"
                        min="0"
                        value={editingRecord.paymentHistory}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  paymentHistory: parseInt(e.target.value) || 0,
                                }
                              : null,
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-collector">{t("label.assigned_collector")}</Label>
                      <Select
                        value={editingRecord.assignedCollector}
                        onValueChange={(value) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, assignedCollector: value } : null,
                          )
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {agents.map((collector) => (
                            <SelectItem
                              key={collector.id}
                              value={collector.name}
                            >
                              {collector.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="contact" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-phone">{t("label.phone_number")}</Label>
                      <Input
                        id="edit-phone"
                        value={editingRecord.phoneNumber}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev
                              ? { ...prev, phoneNumber: e.target.value }
                              : null,
                          )
                        }
                        className={
                          validationErrors.some(
                            (e) => e.field === "phoneNumber",
                          )
                            ? "border-red-500"
                            : ""
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-email">{t("label.email")}</Label>
                      <Input
                        id="edit-email"
                        type="email"
                        value={editingRecord.email}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, email: e.target.value } : null,
                          )
                        }
                        className={
                          validationErrors.some((e) => e.field === "email")
                            ? "border-red-500"
                            : ""
                        }
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="edit-address">{t("label.address")}</Label>
                      <Textarea
                        id="edit-address"
                        value={editingRecord.address}
                        onChange={(e) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, address: e.target.value } : null,
                          )
                        }
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-contact-preference">
                        {t("label.contact_preference")}
                      </Label>
                      <Select
                        value={editingRecord.contactPreference}
                        onValueChange={(
                          value: "phone" | "email" | "sms" | "letter",
                        ) =>
                          setEditingRecord((prev) =>
                            prev ? { ...prev, contactPreference: value } : null,
                          )
                        } 
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="phone">{t("label.phone")}</SelectItem>
                          <SelectItem value="email">{t("label.email")}</SelectItem>
                          <SelectItem value="sms">{t("button.sms")}</SelectItem>
                          <SelectItem value="letter">{t("label.letter")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Edit Reason */}
              <div>
                <Label htmlFor="edit-reason">{t("label.reason_for_edit")}</Label>
                <Textarea
                  id="edit-reason"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder={t("message.please_provide_a_reason_for_this_edit")}
                  rows={3}
                  className={!editReason.trim() ? "border-red-500" : ""}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              {t("button.cancel")}
            </Button>
            <Button onClick={handleSaveEdit} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("button.saving")}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {t("button.save_changes")}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit History Dialog */}
      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <History className="h-5 w-5" />
              <span>{t("label.edit_history")}</span>
            </DialogTitle>
            <DialogDescription>
              {editingRecord &&
                `View all changes made to ${editingRecord.name}'s record`}
            </DialogDescription>
          </DialogHeader>

          {editingRecord && (
            <div className="space-y-4">
              {getRecordHistory(editingRecord.recordNo).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("label.no_edit_history_found_for_this_record")}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {getRecordHistory(editingRecord.recordNo).map(
                    (historyItem) => (
                      <Card key={historyItem.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <Badge variant="outline">
                                  {historyItem.field}
                                </Badge>
                                <span className="text-sm text-gray-500">
                                  {new Date(
                                    historyItem.editedAt,
                                  ).toLocaleString()}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <Label className="text-red-600">
                                    {t("label.old_value")}
                                  </Label>
                                  <p className="text-red-700 bg-red-50 p-2 rounded mt-1">
                                    {String(historyItem.oldValue)}
                                  </p>
                                </div>
                                <div>
                                  <Label className="text-green-600">
                                    {t("label.new_value")}
                                  </Label>
                                  <p className="text-green-700 bg-green-50 p-2 rounded mt-1">
                                    {String(historyItem.newValue)}
                                  </p>
                                </div>
                              </div>
                              {historyItem.reason && (
                                <div className="mt-3">
                                  <Label>{t("label.reason_pmi1ey")}</Label>
                                  <p className="text-gray-700 bg-gray-50 p-2 rounded mt-1">
                                    {historyItem.reason}
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="text-right text-sm text-gray-500">
                              <p>{t("label.edited_by")}</p>
                              <p className="font-medium">
                                {historyItem.editedBy}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ),
                  )}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowHistoryDialog(false)}>{t("button.close")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Calling Dialog */}
      <CallingDialog
        isOpen={isCallingDialogOpen}
        onClose={() => setIsCallingDialogOpen(false)}
        contactName={debtor.name}
        phoneNumber={debtor.phoneNumber}
        accountId={debtor.recordNo}
        contactInfo={{
          email: debtor.email,
          company: debtor?.client || "",
        }}
        onCallComplete={handleCallComplete}
      />
    </div>
  );
};

export default DebtorAdvancedSearch;

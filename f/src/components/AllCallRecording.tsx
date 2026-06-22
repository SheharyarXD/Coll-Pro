import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { FileAudio, Loader2, Save, Star, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { DateRange } from "react-day-picker";

// Import optimized components
import CallRecordingFilters from "./CallRecording/CallRecordingFilters";
import CallRecordingStats from "./CallRecording/CallRecordingStats";
import CallRecordingTable from "./CallRecording/CallRecordingTable";

// Import data
import {
  DebtorSearchResult,
  defaultDebtor,
} from "@/Interfaces/DebtorInterface";
import { CompletePagination } from "@/components/ui/pagination.tsx";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api.ts";
import { formatDuration } from "@/lib/utils.ts";
import { ApiResponse } from "@/types/api.ts";
import * as XLSX from "xlsx";
import AccountDetailsModal from "./AccountDetailsModal";
export interface CallRecording {
  account: any;
  priority: string;
  id: string;
  phoneNumber: string;
  callType: "inbound" | "outbound" | "internal" | string;
  startTime: string;
  endTime: string;
  duration: number;
  agent: string;
  callerName: string;
  status:
    | "completed"
    | "failed"
    | "missed"
    | "abandoned"
    | "transferred"
    | string;
  disposition?: string;
  remark?: string;
  campaignId?: string;
  // Add grading properties
  qualityScore?: number;
  isStarred?: boolean;
  grading?: CallGrade;
}

// Add CallGrade interface
interface CallGrade {
  criteria: {
    greetingsAndFarewells: number; // 20%
    ethicsAndListening: number; // 15%
    callStatus: number; // 15%
    debtNotification: number; // 15%
    argument: number; // 15%
    demands: number; // 10%
    resultsAndPaymentMethods: number; // 10%
  };
  totalScore: number;
  result: string;
  remark: string;
  gradedBy?: string;
  gradedAt?: string;
}
const AllCallRecording: React.FC = () => {
  const { clients } = useApp();
  const { user, statuses } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const { agents: users } = useApp();
  const [departments, setDepartments] = useState<any[]>([]);
  // State management
  const [data, setData] = useState<CallRecording[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalRecord, setTotalRecord] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const paginate = (page: number) => {
    setCurrentPage(page);
    fetchData(page)
  }
  // Filter states
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedAgent, setSelectedAgent] = useState<string>("All Agents");
  const [selectedStatus, setSelectedStatus] = useState<string>("All Statuses");
  const [selectedCallType, setSelectedCallType] = useState<string>("All Types");
  const [selectedDepartment, setSelectedDepartment] =
    useState<string>("All Departments");
  const [selectedLocation, setSelectedLocation] =
    useState<string>("All Locations");
  const [selectedCountry, setSelectedCountry] =
    useState<string>("All Countries");
  const [selectedLanguage, setSelectedLanguage] =
    useState<string>("All Languages");
  const [selectedQuality, setSelectedQuality] = useState<string>("All Quality");
  const [selectedPriority, setSelectedPriority] =
    useState<string>("All Priorities");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // UI states
  const [sortField, setSortField] = useState<string>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedRecordings, setSelectedRecordings] = useState<string[]>([]);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  const [showAdvancedFilters, setShowAdvancedFilters] =
    useState<boolean>(false);
  const [compactView, setCompactView] = useState<boolean>(true);
  const [showStarredOnly, setShowStarredOnly] = useState<boolean>(false);
  const [showArchivedOnly, setShowArchivedOnly] = useState<boolean>(false);
  const [showTranscriptionsOnly, setShowTranscriptionsOnly] =
    useState<boolean>(false);
  const [detailModelOpen, setDetailModelOpen] = useState<boolean>(false);
  const [account, setAccount] = useState<DebtorSearchResult>(defaultDebtor);

  // Grading states
  const [showGradeModal, setShowGradeModal] = useState<boolean>(false);


  // Client filter state
  const [selectedClient, setSelectedClient] = useState<string>("All Clients");


  const [selectedCallForGrading, setSelectedCallForGrading] =
    useState<CallRecording | null>(null);
  // Fetch users and departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const deptResponse: ApiResponse<any[]> = await apiClient.get(
          API_ENDPOINTS.DEPARTMENTS
        );
        if (deptResponse.success && deptResponse.data) {
          setDepartments(deptResponse.data);
        } else {
          console.warn("No departments found or API returned an error.");
        }
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };
    fetchDepartments();
  }, []);
  const [currentGrade, setCurrentGrade] = useState<CallGrade>({
    criteria: {
      greetingsAndFarewells: 0,
      ethicsAndListening: 0,
      callStatus: 0,
      debtNotification: 0,
      argument: 0,
      demands: 0,
      resultsAndPaymentMethods: 0,
    },
    totalScore: 0,
    result: "",
    remark: "",
  });
  const [actionLoading, setActionLoading] = useState<{
    [key: string]: boolean;
  }>({});

  // Statistics state
  const [statistics, setStatistics] = useState({
    totalRecordings: 0,
    totalDuration: "00:00:00",
    averageDuration: "00:00:00",
    recordingsToday: 0,
    recordingsThisWeek: 0,
    recordingsThisMonth: 0,
    callTypeDistribution: {} as { [key: string]: number },
    statusDistribution: {} as { [key: string]: number },
  });

  


  const fetchData = async (page:number = 1, exportData: Boolean = false) => {
    
    try {
      setLoading(true);
      let params: Record<any, any> = {
        limit: exportData? 1000: 20,
        page: page,
      };
      if(selectedAgent !== 'All Agents'){
        params.agentId = selectedAgent;
      }
      if(selectedStatus !== 'All Statuses'){
        params.disposition = selectedStatus;
      }
      if(searchTerm.trim() !== ''){
        params.search = searchTerm;
      }
      if(selectedClient !== 'All Clients'){
        params.clientId = selectedClient;
      }
      if (dateRange?.from && dateRange?.to) {
        const fromDate = new Date(dateRange?.from);
        const toDate = new Date(dateRange.to);
        fromDate.setDate(toDate.getDate() + 1);
        toDate.setDate(toDate.getDate() + 1);

        params.from = fromDate.toISOString().split('T')[0];
        params.to = toDate.toISOString().split('T')[0];
      }
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.CALL_RECORD}/by-page`,params);
      if (!response.success) {
        toast({
          title: t("message.something_wrong"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }
      if(exportData){
        // Return raw data for export - will be enriched in exportExcel function
        return response.data;
      }

      setData(response.data.data);
      // console.log(response.data.data);
      setTotalPages(response.data.meta.totalPages);
      setTotalRecord(response.data.meta.total);
      // console.log(response)
      // Calculate statistics
      const stats = calculateStatistics(response.data.data);
      console.log("stats", stats);
      setStatistics({...stats, totalRecordings: response.data.meta.total});
      return [];
    } catch (err) {
      console.log(err)
      setError(t("message.failed_to_fetch_call_recordings_data"));
      toast({
        title: t("message.campaigns_toast_error"),
        description: t("message.failed_to_load_call_recordings_please_try_again"),
        variant: "destructive",
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    fetchData();
    const interval = setInterval(fetchData, 60000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Extract unique values from data for dropdowns (clients come from useApp)
  const uniqueValues = useMemo(() => {
    const agents = new Set<string>();
    const statuses = new Set<string>();
    const callTypes = new Set<string>(["inbound", "outbound"]);
    const priorities = new Set<string>();
    const locations = new Set<string>();
    const countries = new Set<string>();
    const languages = new Set<string>();

    data.forEach((recording) => {
      // if (recording.agent) agents.add(recording.agent);
      // if (recording.status) statuses.add(recording.status);
      // if (recording.callType) callTypes.add(recording.callType);
      if (recording.priority) priorities.add(recording.priority);
      if (recording.account?.location) locations.add(recording.account.location);
      if (recording.account?.country) countries.add(recording.account.country);
      if (recording.account?.language) languages.add(recording.account.language);
    });

    return {
      agents: Array.from(agents).sort(),
      statuses: Array.from(statuses).sort(),
      callTypes: Array.from(callTypes).sort(),
      priorities: Array.from(priorities).sort(),
      locations: Array.from(locations).sort(),
      countries: Array.from(countries).sort(),
      languages: Array.from(languages).sort(),
    };
  }, [data]);

  // Client list for filters comes from global clients list
  const clientOptions = useMemo(
    () =>
      (clients || []).map((c) => ({
        id: c.id,
        name: c.clientName,
      })),
    [clients],
  );

  // Statistics calculation
  const calculateStatistics = (recordings: any[]) => {
    
    const totalRecordings = recordings.length;

    // sum numeric duration (in seconds)
    const totalDurationSec = recordings.reduce(
      (acc, rec) => acc + (rec.duration || 0),
      0
    );
    const averageDurationSec =
      totalRecordings > 0 ? totalDurationSec / totalRecordings : 0;

    const today = new Date().toISOString().split("T")[0];
    const recordingsToday = recordings.filter((r) =>
      r.startTime?.startsWith(today)
    ).length;

    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay()); // start of week (Sunday)

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const recordingsThisWeek = recordings.filter(
      (r) => new Date(r.startTime) >= weekStart
    ).length;
    const recordingsThisMonth = recordings.filter(
      (r) => new Date(r.startTime) >= monthStart
    ).length;

    // distributions
    const callTypeDistribution = recordings.reduce((acc, rec) => {
      acc[rec.callType] = (acc[rec.callType] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    const statusDistribution = recordings.reduce((acc, rec) => {
      acc[rec.status] = (acc[rec.status] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return {
      totalRecordings,
      totalDuration: formatDuration(totalDurationSec),
      averageDuration: formatDuration(averageDurationSec),
      recordingsToday,
      recordingsThisWeek,
      recordingsThisMonth,
      callTypeDistribution,
      statusDistribution,
    };
  };

  // Grading functions
  const handleOpenGradeModal = (recording: CallRecording) => {
    setSelectedCallForGrading(recording);
    setShowGradeModal(true);
    // Load existing grade or reset
    setCurrentGrade(
      recording.grading || {
        criteria: {
          greetingsAndFarewells: 0,
          ethicsAndListening: 0,
          callStatus: 0,
          debtNotification: 0,
          argument: 0,
          demands: 0,
          resultsAndPaymentMethods: 0,
        },
        totalScore: 0,
        result: "",
        remark: "",
      }
    );
  };

  const handleGradeCriteriaChange = (
    criterion: keyof CallGrade["criteria"],
    value: number
  ) => {
    setCurrentGrade((prev) => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        [criterion]: value,
      },
    }));
  };

  const calculateTotalScore = () => {
    const { criteria } = currentGrade;
    const weights = {
      greetingsAndFarewells: 0.2,
      ethicsAndListening: 0.15,
      callStatus: 0.15,
      debtNotification: 0.15,
      argument: 0.15,
      demands: 0.1,
      resultsAndPaymentMethods: 0.1,
    };

    const total =
      criteria.greetingsAndFarewells * weights.greetingsAndFarewells +
      criteria.ethicsAndListening * weights.ethicsAndListening +
      criteria.callStatus * weights.callStatus +
      criteria.debtNotification * weights.debtNotification +
      criteria.argument * weights.argument +
      criteria.demands * weights.demands +
      criteria.resultsAndPaymentMethods * weights.resultsAndPaymentMethods;

    return Math.round(total * 100 * 100) / 100;
  };

const handleSaveGrade = async () => {
  if (!selectedCallForGrading) {
    toast({
      title: t("message.no_call_selected"),
      description: t("message.select_call_before_saving"),
      variant: "destructive",
    });
    return;
  }

  const totalScore = calculateTotalScore();
  setActionLoading((prev) => ({ ...prev, grade: true }));

  try {
    // Save grading first
    const response = await apiClient.post(API_ENDPOINTS.CALL_GRADING, {
      callRecordId: selectedCallForGrading.id,
      criteria: currentGrade.criteria,
      totalScore,
      result: currentGrade.result,
      remark: currentGrade.remark,
      gradedById: user?.id,
    });
const currentUser=users.find(u=>u.name==selectedCallForGrading.agent);
    // Send notification
    try {
      const notificationBody: any = {
        title: `Call Quality Grading ${selectedCallForGrading.callerName}`,
        content: `Collector: ${selectedCallForGrading.agent}
Debtor: ${selectedCallForGrading.callerName}
Date: ${new Date().toISOString().split("T")[0]}
Time: ${new Date().toTimeString().split(" ")[0]}
Duration: ${selectedCallForGrading.duration || "N/A"}
Total Score: ${totalScore} 
Remark: ${currentGrade.remark || "N/A"}
 [PLAY:${selectedCallForGrading.id}|${selectedCallForGrading.campaignId}|${selectedCallForGrading.phoneNumber}]`,
        type: selectedCallForGrading.callType?.toLowerCase() === "outbound" ? "outbound" : "inbound",
        sender: user?.name || "system",
        recipient: selectedCallForGrading?.agent || "system",
        status: "unread",
        category: "Call Grading",
        caller: selectedCallForGrading.callerName,
        userIds: [currentUser?.id],
       
      };

      const notifRes = await apiClient.post(API_ENDPOINTS.CREATE_NOTIFICATIONS, notificationBody);
      console.log("📩 Notification created:", notifRes);
    } catch (notifError) {
      console.error("⚠️ Failed to create notification:", notifError);
    }

    // Update local state
    const updatedGrade = {
      ...currentGrade,
      totalScore,
      gradedBy: user?.name || "Current User",
      gradedAt: new Date().toISOString(),
    };

    setData((prev) =>
      prev.map((record) =>
        record.id === selectedCallForGrading.id
          ? { ...record, grading: updatedGrade, qualityScore: totalScore }
          : record
      )
    );

    toast({
      title: t("message.grade_saved"),
      description: `${t("message.total_score_label")}: ${totalScore}%`,
    });

    setShowGradeModal(false);
  } catch (error) {
    toast({
      title: t("message.campaigns_toast_error"),
      description: t("message.failed_to_save_grade"),
      variant: "destructive",
    });
  } finally {
    setActionLoading((prev) => ({ ...prev, grade: false }));
  }
};


  async function exportExcel() {
    
    let exportData: CallRecording[] = [];
    let page = 1;
    let totalPage = 1;
    // Fetch all pages SEQUENTIALLY (safe for APIs) and enrich with client data
    do{
      const pageData = await fetchData(page, true);
      exportData = [...exportData,...pageData.data] ;
      if(page == 1){
        totalPage  = pageData.meta.totalPages;
      }
      ++page;
    }while (page <= totalPage);


    // Convert logs to plain objects (NO Action Column)
    const formatted = exportData.map(log => ({
      Date: log.startTime,
      callerName: log.callerName,
      phoneNumber: log.phoneNumber,
      agent: log.agent,
      duration: log.duration,
      callType: log.callType,
      status: log.status,
      disposition: log.disposition,
      remark: log.remark,
      clientName: log.account?.client || "N/A",
      clientId: log.account?.clientId || null,
    }));

    // Create sheet
    const sheet = XLSX.utils.json_to_sheet(formatted);

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Call Records");

    // Export
    XLSX.writeFile(wb, "All Call "+new Date().toISOString().split("T")[0]+".xlsx");
  }
  // Filtered and sorted data
  const filteredAndSortedData = useMemo(() => {
    let filtered = data.filter((recording) => {
      // Search filter
      // const matchesSearch =
      //   !searchTerm ||
      //   recording.callerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      //   recording.agent?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      //   recording.phoneNumber?.includes(searchTerm);

      // // Agent filter
      // const matchesAgent =
      //   selectedAgent === "All Agents" || recording.agent === selectedAgent;
      //
      // // Status filter
      // const matchesStatus =
      //   selectedStatus === "All Statuses" ||
      //   recording.disposition === selectedStatus;

      // Call type filter
      const matchesCallType =
        selectedCallType === "All Types" ||
        recording.callType === selectedCallType;

      // Priority filter
      const matchesPriority =
        selectedPriority === "All Priorities" ||
        recording.priority === selectedPriority;

      // Quality filter (using qualityScore)
      const matchesQuality =
        selectedQuality === "All Quality" ||
        (selectedQuality === "excellent" && (recording.qualityScore ?? 0) >= 80) ||
        (selectedQuality === "good" && (recording.qualityScore ?? 0) >= 60 && (recording.qualityScore ?? 0) < 80) ||
        (selectedQuality === "fair" && (recording.qualityScore ?? 0) >= 40 && (recording.qualityScore ?? 0) < 60) ||
        (selectedQuality === "poor" && (recording.qualityScore ?? 0) < 40);

      // Starred filter
      const matchesStarred =
        !showStarredOnly || recording.isStarred === true;

      // // Date range filter
      // const matchesDateRange = !dateRange?.from || (() => {
      //   const recordingDate = new Date(recording.startTime);
      //   const fromDate = dateRange.from ? new Date(dateRange.from) : null;
      //   const toDate = dateRange.to ? new Date(dateRange.to) : null;
      //
      //   if (fromDate && toDate) {
      //     // Set time to start/end of day for proper comparison
      //     fromDate.setHours(0, 0, 0, 0);
      //     toDate.setHours(23, 59, 59, 999);
      //     recordingDate.setHours(0, 0, 0, 0);
      //     return recordingDate >= fromDate && recordingDate <= toDate;
      //   } else if (fromDate) {
      //     fromDate.setHours(0, 0, 0, 0);
      //     recordingDate.setHours(0, 0, 0, 0);
      //     return recordingDate >= fromDate;
      //   }
      //   return true;
      // })();

      // Department filter (check if agent's department matches)
      const matchesDepartment =
        selectedDepartment === "All Departments" ||
        (() => {
          // Try to find user by agent name and check their department
          const user = users.find((u) => u.name === recording.agent);
          if (user && (user as any).department) {
            const userDept = typeof (user as any).department === 'string' 
              ? (user as any).department 
              : (user as any).department?.name || (user as any).department?.id;
            return userDept === selectedDepartment;
          }
          return false;
        })();

      // Location filter (from account.location)
      const matchesLocation =
        selectedLocation === "All Locations" ||
        (recording.account?.location === selectedLocation);

      // Country filter (if available in account)
      const matchesCountry =
        selectedCountry === "All Countries" ||
        (recording.account?.country === selectedCountry);

      // Language filter (if available in account or can be inferred)
      const matchesLanguage =
        selectedLanguage === "All Languages" ||
        (recording.account?.language === selectedLanguage);

      // Archived filter (if available)
      const matchesArchived =
        !showArchivedOnly || (recording as any).isArchived === true;

      // Transcriptions filter (if available)
      const matchesTranscriptions =
        !showTranscriptionsOnly || 
        (recording.grading !== undefined && recording.grading !== null) ||
        (recording.remark && recording.remark.trim().length > 0);

      return (
        // matchesSearch &&
        // matchesAgent &&
        // matchesStatus &&
        matchesCallType &&
        matchesPriority &&
        matchesQuality &&
        matchesStarred &&
        // matchesDateRange &&
        matchesDepartment &&
        matchesLocation &&
        matchesCountry &&
        matchesLanguage &&
        matchesArchived &&
        matchesTranscriptions
      );
    });

    // Sort data
    filtered.sort((a, b) => {
      let aValue: any = a[sortField as keyof CallRecording];
      let bValue: any = b[sortField as keyof CallRecording];

      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [
    data,
    searchTerm,
    selectedAgent,
    selectedStatus,
    selectedCallType,
    selectedDepartment,
    selectedLocation,
    selectedCountry,
    selectedLanguage,
    selectedQuality,
    selectedPriority,
    showStarredOnly,
    showArchivedOnly,
    showTranscriptionsOnly,
    dateRange,
    users,
    sortField,
    sortDirection,
  ]);

  // Event handlers
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleClearFilters = () => {
    
    setSearchTerm("");
    setSelectedAgent("All Agents");
    setSelectedStatus("All Statuses");
    setSelectedClient("All Clients");
    setSelectedCallType("All Types");
    setSelectedDepartment("All Departments");
    setSelectedLocation("All Locations");
    setSelectedCountry("All Countries");
    setSelectedLanguage("All Languages");
    setSelectedQuality("All Quality");
    setSelectedPriority("All Priorities");
    setDateRange(undefined);
    setShowStarredOnly(false);
    setShowArchivedOnly(false);
    setShowTranscriptionsOnly(false);
  };


  const handleView = (account: DebtorSearchResult) => {
    console.log("account", account);
    setAccount(account);
    setDetailModelOpen(true);
  };

  const handleToggleStar = (id: string) => {
    // setData(prev => prev.map(item =>
    //     item.id === id ? { ...item, isStarred: !item.isStarred } : item
    // ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">{t("label.loading")}</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <div className="text-red-500 mb-4">{error}</div>
            <Button onClick={() => fetchData(1)}>{t("button.label_try_again")}</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-1">
      {/* Statistics */}
      <CallRecordingStats statistics={statistics} />

      {/* Filters */}
      <CallRecordingFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedAgent={selectedAgent}
        setSelectedAgent={setSelectedAgent}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        selectedClient={selectedClient}
        setSelectedClient={setSelectedClient}
        selectedCallType={selectedCallType}
        setSelectedCallType={setSelectedCallType}
        selectedDepartment={selectedDepartment}
        setSelectedDepartment={setSelectedDepartment}
        selectedLocation={selectedLocation}
        setSelectedLocation={setSelectedLocation}
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
        selectedLanguage={selectedLanguage}
        setSelectedLanguage={setSelectedLanguage}
        selectedQuality={selectedQuality}
        setSelectedQuality={setSelectedQuality}
        selectedPriority={selectedPriority}
        setSelectedPriority={setSelectedPriority}
        dateRange={dateRange}
        setDateRange={setDateRange}
        autoRefresh={autoRefresh}
        setAutoRefresh={setAutoRefresh}
        showAdvancedFilters={showAdvancedFilters}
        setShowAdvancedFilters={setShowAdvancedFilters}
        showStarredOnly={showStarredOnly}
        setShowStarredOnly={setShowStarredOnly}
        showArchivedOnly={showArchivedOnly}
        setShowArchivedOnly={setShowArchivedOnly}
        showTranscriptionsOnly={showTranscriptionsOnly}
        setShowTranscriptionsOnly={setShowTranscriptionsOnly}
        onClearFilters={handleClearFilters}
        onRefresh={() => fetchData()}
        agents={uniqueValues.agents}
        statuses={statuses}
        callTypes={uniqueValues.callTypes}
        priorities={uniqueValues.priorities}
        locations={uniqueValues.locations}
        countries={uniqueValues.countries}
        languages={uniqueValues.languages}
        clients={clientOptions}
        departments={departments}
        users={users}
        onExport={exportExcel}
      />

      {/* View Options */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="compact-view"
                  checked={compactView}
                  onCheckedChange={setCompactView}
                />
                <Label htmlFor="compact-view">{t("label.compact_view")}</Label>
              </div>
              <div className="text-sm text-muted-foreground">
                {t("label.showing")} {filteredAndSortedData.length} {t("label.of")} {totalRecord}{" "}
                {t("label.recordings")}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              {selectedRecordings.length} {t("label.selected")}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <CallRecordingTable
        data={filteredAndSortedData}
        selectedRecordings={selectedRecordings}
        setSelectedRecordings={setSelectedRecordings}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        onView={handleView}
        onToggleStar={handleToggleStar}
        onGrade={handleOpenGradeModal}
        compactView={compactView}
        actionLoading={actionLoading}
      />
      <div className="rounded-md border bg-card  hover:bg-card ">
      <CompletePagination currentPage={currentPage} totalPages={totalPages} paginate={paginate} />
      </div>
      {/* Account Details Modal */}
      {
        detailModelOpen &&
          <AccountDetailsModal
              isOpen={detailModelOpen}
              onClose={() => setDetailModelOpen(false)}
              customer={account}
              totalDebtAmount={account?.totalAmount || 0}
              riskInfo={{ level: "Medium", color: "warning" }}
          />
      }


      {/* Grade Call Modal */}
      {showGradeModal && selectedCallForGrading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[95vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Star className="h-6 w-6" />
                    {t("button.grade_call")}
                  </h2>
                  <p className="text-muted-foreground mt-1">
                    {t("label.call_id")}: {selectedCallForGrading.id} • {t("label.caller")}:{" "}
                    {selectedCallForGrading.callerName} • {t("button.agent")}:{" "}
                    {selectedCallForGrading.agent}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowGradeModal(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      {t("label.call_quality_grading")}
                    </CardTitle>
                    <CardDescription>
                      {t("label.grading_description")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* All 7 grading criteria go here */}
                    {/* Criterion 1: Greetings and Farewells, Identification, Information (20%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria1")}
                        </Label>
                        <Badge variant="secondary">20%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria.greetingsAndFarewells ===
                                value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange(
                                  "greetingsAndFarewells",
                                  value
                                )
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(
                            currentGrade.criteria.greetingsAndFarewells * 20
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    </div>

                    {/* Criterion 2: Ethics of the community. Listen attentively (15%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria2")}
                        </Label>
                        <Badge variant="secondary">15%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria.ethicsAndListening ===
                                value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange(
                                  "ethicsAndListening",
                                  value
                                )
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(
                            currentGrade.criteria.ethicsAndListening * 15
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    </div>

                    {/* Criterion 3: Call status (15%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria3")}
                        </Label>
                        <Badge variant="secondary">15%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria.callStatus === value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange("callStatus", value)
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(currentGrade.criteria.callStatus * 15).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Criterion 4: The client has been notified of the date and amount of the debt (15%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria4")}
                        </Label>
                        <Badge variant="secondary">15%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria.debtNotification === value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange(
                                  "debtNotification",
                                  value
                                )
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(
                            currentGrade.criteria.debtNotification * 15
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    </div>

                    {/* Criterion 5: Argument (15%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria5")}
                        </Label>
                        <Badge variant="secondary">15%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria.argument === value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange("argument", value)
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(currentGrade.criteria.argument * 15).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Criterion 6: They put forward demands (10%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria6")}
                        </Label>
                        <Badge variant="secondary">10%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria.demands === value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange("demands", value)
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(currentGrade.criteria.demands * 10).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Criterion 7: We summed up the results/clarified the payment methods (10%) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-semibold">
                          {t("label.criteria7")}
                        </Label>
                        <Badge variant="secondary">10%</Badge>
                      </div>
                      <div className="flex gap-4 items-center">
                        <Label className="w-24">{t("label.call_recording_score")}</Label>
                        <div className="flex gap-2">
                          {[1, 0.5, 0].map((value) => (
                            <Button
                              key={value}
                              variant={
                                currentGrade.criteria
                                  .resultsAndPaymentMethods === value
                                  ? "default"
                                  : "outline"
                              }
                              onClick={() =>
                                handleGradeCriteriaChange(
                                  "resultsAndPaymentMethods",
                                  value
                                )
                              }
                              className="w-16"
                            >
                              {value}
                            </Button>
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground ml-auto">
                          {t("label.call_recording_weighted")}:{" "}
                          {(
                            currentGrade.criteria.resultsAndPaymentMethods * 10
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    </div>

                    {/* Total Score Display */}
                    <div className="border-t pt-4 mt-6">
                      <div className="flex items-center justify-between mb-4">
                        <Label className="text-lg font-bold">
                          {t("label.total_score")}
                        </Label>
                        <div className="text-3xl font-bold text-primary">
                          {calculateTotalScore().toFixed(2)}%
                        </div>
                      </div>
                    </div>

                    {/* Result Field */}
                    <div className="space-y-2">
                      <Label
                        htmlFor="result"
                        className="text-base font-semibold"
                      >
                        {t("label.result")}
                      </Label>
                      <Input
                        id="result"
                        placeholder={t("label.result_placeholder")}
                        value={currentGrade.result}
                        onChange={(e) =>
                          setCurrentGrade((prev) => ({
                            ...prev,
                            result: e.target.value,
                          }))
                        }
                      />
                    </div>

                    {/* Remark Field */}
                    <div className="space-y-2">
                      <Label
                        htmlFor="remark"
                        className="text-base font-semibold"
                      >
                        {t("label.remark")}
                      </Label>
                      <Textarea
                        id="remark"
                        placeholder={t("label.remark_placeholder")}
                        value={currentGrade.remark}
                        onChange={(e) =>
                          setCurrentGrade((prev) => ({
                            ...prev,
                            remark: e.target.value,
                          }))
                        }
                        rows={4}
                      />
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setCurrentGrade({
                            criteria: {
                              greetingsAndFarewells: 0,
                              ethicsAndListening: 0,
                              callStatus: 0,
                              debtNotification: 0,
                              argument: 0,
                              demands: 0,
                              resultsAndPaymentMethods: 0,
                            },
                            totalScore: 0,
                            result: "",
                            remark: "",
                          });
                        }}
                      >
                        {t("button.reset")}
                      </Button>
                      <Button
                        onClick={handleSaveGrade}
                        disabled={actionLoading.grade}
                      >
                        {actionLoading.grade ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        {t("button.save_grade")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredAndSortedData.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileAudio className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">{t("label.no_recordings")}</h3>
              <p className="text-muted-foreground mb-4">
                {t("label.no_recordings_description")}
              </p>
              <Button variant="outline" onClick={handleClearFilters}>
                {t("button.clear_all_filters")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AllCallRecording;
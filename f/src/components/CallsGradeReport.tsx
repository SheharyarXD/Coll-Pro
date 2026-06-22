import React, { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useLanguage } from "../contexts/LanguageContext";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Phone,
  Search,
  Download,
  RefreshCw,
  Calendar,
  TrendingUp,
  TrendingDown,
  Award,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  BarChart3,
  Users,
  Star,
  GraduationCap,
  Eye,
  FileText,
  Clock,
  Target,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  PlayCircle,
  MessageSquare,
  Edit,
  Save,
  X,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api.ts";

// Interfaces
interface CallGradeData {
  id: string;
  callId: string;
  collectorName: string;
  collectorId: string;
  date: string;
  time: string;
  duration: string;
  debtorName: string;
  debtorPhone: string;
  debtAmount: number;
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
  grade: "A" | "B" | "C" | "D" | "F";
  result: string;
  remark: string;
  gradedBy: string;
  gradedAt: string;
  callOutcome:
    | "Promise to Pay"
    | "Partial Payment"
    | "No Answer"
    | "Refused"
    | "Callback Requested";
  recordingUrl?: string;
  campaignId: string;
}

interface CollectorStats {
  collectorId: string;
  collectorName: string;
  totalCalls: number;
  gradedCalls: number;
  averageScore: number;
  grade: string;
  trend: "up" | "down" | "stable";
  trendPercentage: number;
  criteriaAverages: {
    greetingsAndFarewells: number;
    ethicsAndListening: number;
    callStatus: number;
    debtNotification: number;
    argument: number;
    demands: number;
    resultsAndPaymentMethods: number;
  };
  weakestCriteria: string;
  strongestCriteria: string;
}

interface CriteriaDefinition {
  key: keyof CallGradeData["criteria"];
  name: string;
  weight: number;
  description: string;
}

// Criteria definitions with weights
const CRITERIA_DEFINITIONS: CriteriaDefinition[] = [
  {
    key: "greetingsAndFarewells",
    name: "Greetings and Farewells, Identification, Information",
    weight: 20,
    description:
      "Proper introduction, identification, and professional closing",
  },
  {
    key: "ethicsAndListening",
    name: "Ethics of the community. Listen attentively",
    weight: 15,
    description: "Respectful communication and active listening skills",
  },
  {
    key: "callStatus",
    name: "Call status",
    weight: 15,
    description: "Clear understanding and documentation of call outcome",
  },
  {
    key: "debtNotification",
    name: "The client has been notified of the date and amount of the debt",
    weight: 15,
    description: "Clear communication of debt details and payment deadlines",
  },
  {
    key: "argument",
    name: "Argument",
    weight: 15,
    description: "Effective persuasion and handling of objections",
  },
  {
    key: "demands",
    name: "They put forward demands",
    weight: 10,
    description: "Clear articulation of payment requirements",
  },
  {
    key: "resultsAndPaymentMethods",
    name: "We summed up the results/clarified the payment methods",
    weight: 10,
    description: "Summary of call and explanation of payment options",
  },
];

export const CallsGradeReport: React.FC = () => {
  const { t } = useLanguage();
  const { playAudioFile, pauseAudio, playState, playingId } = useAudioPlayer();

  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCollector, setSelectedCollector] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedOutcome, setSelectedOutcome] = useState("all");
  const [dateRange, setDateRange] = useState("today");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "details" | "collectors" | "analytics" | "monthly"
  >("overview");
  const [selectedCallForDetails, setSelectedCallForDetails] =
    useState<CallGradeData | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  ); // YYYY-MM format
  const [sortBy, setSortBy] = useState<"date" | "score" | "collector">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedGrade, setEditedGrade] = useState<CallGradeData | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Replace mock data with state
  const [callGrades, setCallGrades] = useState<CallGradeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);

  //   const [audio] = useState(new Audio(selectedCallForDetails?.recordingUrl));
  // const handlePlay = () => {
  //   audio.play();
  //   setIsPlaying(true);

  //   audio.onended = () => setIsPlaying(false);
  // };

  // const handlePause = () => {
  //   audio.pause();
  //   setIsPlaying(false);
  // };

  // Transform backend data to frontend format
  const transformGradingData = (grading: any): CallGradeData | null => {
    
    if (!grading || !grading.callRecord) return null;

    const callRecord = grading.callRecord;
    const account = callRecord.account || {};
    const agent = callRecord.agent || {};

    // Calculate grade from totalScore
    const getGrade = (score: number): "A" | "B" | "C" | "D" | "F" => {
      if (score >= 90) return "A";
      if (score >= 80) return "B";
      if (score >= 70) return "C";
      if (score >= 60) return "D";
      return "F";
    };

    // Map disposition to callOutcome
    const mapDispositionToOutcome = (
      disposition: string
    ):
      | "Promise to Pay"
      | "Partial Payment"
      | "No Answer"
      | "Refused"
      | "Callback Requested" => {
      const lower = (disposition || "").toLowerCase();
      if (lower.includes("promise") || lower.includes("pay"))
        return "Promise to Pay";
      if (lower.includes("partial")) return "Partial Payment";
      if (lower.includes("callback") || lower.includes("call back"))
        return "Callback Requested";
      if (lower.includes("refused") || lower.includes("refuse"))
        return "Refused";
      return "No Answer";
    };

    // Format duration
    const formatDuration = (seconds: number): string => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0"
      )}:${String(secs).padStart(2, "0")}`;
    };

    // Format date and time
    const startTime = callRecord.startTime
      ? new Date(callRecord.startTime)
      : new Date();
    const date = startTime.toISOString().split("T")[0];
    const time = startTime.toTimeString().split(" ")[0];
    console.log(callRecord);

    return {
      id: `grade-${grading.id}`,
      callId: `call-${callRecord.id}`,
      collectorName: agent.fullName || agent.username || "Unknown",
      collectorId: `col-${agent.id || "unknown"}`,
      date,
      time,
      duration: formatDuration(callRecord.duration || 0),
      debtorName: account.fullName || account.name || "Unknown",
      debtorPhone: account.phone1 || account.phoneNumber || "",
      debtAmount: account.totalDebt || account.debtAmount || 0,
      criteria: grading.criteria || {
        greetingsAndFarewells: 0,
        ethicsAndListening: 0,
        callStatus: 0,
        debtNotification: 0,
        argument: 0,
        demands: 0,
        resultsAndPaymentMethods: 0,
      },
      totalScore: grading.totalScore || 0,
      grade: getGrade(grading.totalScore || 0),
      result: grading.result || "",
      remark: grading.remark || "",
      gradedBy:
        grading.gradedBy?.name || grading.gradedBy?.username || "Unknown",
      gradedAt: grading.gradedAt
        ? new Date(grading.gradedAt).toISOString()
        : new Date().toISOString(),
      callOutcome: mapDispositionToOutcome(callRecord.disposition || ""),
      recordingUrl: grading.recordingUrl || undefined,
      campaignId: callRecord.campaignId,
    };
  };

  // Fetch call gradings from API
  const fetchCallGradings = async () => {
    
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<any[]> = await apiClient.get(
        API_ENDPOINTS.CALL_GRADING
      );

      if (response.success && response.data) {
        const transformedData = response.data
          .map(transformGradingData)
          .filter((item): item is CallGradeData => item !== null);
        console.log(response.data);
        setCallGrades(transformedData);
      } else {
        setError(response.error || "Failed to fetch call gradings");
        toast({
          title: t("message.error"),
          description: response.error || "Failed to fetch call gradings",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      const errorMessage =
        err?.message || "An error occurred while fetching call gradings";
      setError(errorMessage);
      toast({
        title: t("message.error"),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchCallGradings();
  }, []);

  // Helper functions - MUST be defined before useMemo hooks that use them
  const getGradeFromScore = (score: number): string => {
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
  };

  const getGradeColor = (grade: string): string => {
    switch (grade) {
      case "A":
        return "bg-green-100 text-green-800 border-green-300";
      case "B":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "C":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "D":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "F":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getOutcomeColor = (outcome: string): string => {
    switch (outcome) {
      case "Promise to Pay":
        return "bg-green-100 text-green-800";
      case "Partial Payment":
        return "bg-blue-100 text-blue-800";
      case "Callback Requested":
        return "bg-yellow-100 text-yellow-800";
      case "Refused":
        return "bg-red-100 text-red-800";
      case "No Answer":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatCurrency = (amount: number): string => {
    
    return new Intl.NumberFormat("uz-UZ", {
      style: "currency",
      currency: "UZS",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate collector statistics with memoization
  const collectorStats = useMemo((): CollectorStats[] => {
    const collectorMap = new Map<string, CallGradeData[]>();

    callGrades.forEach((grade) => {
      if (!collectorMap.has(grade.collectorId)) {
        collectorMap.set(grade.collectorId, []);
      }
      collectorMap.get(grade.collectorId)!.push(grade);
    });

    return Array.from(collectorMap.entries()).map(([collectorId, grades]) => {
      const totalScore = grades.reduce((sum, g) => sum + g.totalScore, 0);
      const averageScore = totalScore / grades.length;

      const criteriaAverages = {
        greetingsAndFarewells:
          grades.reduce((sum, g) => sum + g.criteria.greetingsAndFarewells, 0) /
          grades.length,
        ethicsAndListening:
          grades.reduce((sum, g) => sum + g.criteria.ethicsAndListening, 0) /
          grades.length,
        callStatus:
          grades.reduce((sum, g) => sum + g.criteria.callStatus, 0) /
          grades.length,
        debtNotification:
          grades.reduce((sum, g) => sum + g.criteria.debtNotification, 0) /
          grades.length,
        argument:
          grades.reduce((sum, g) => sum + g.criteria.argument, 0) /
          grades.length,
        demands:
          grades.reduce((sum, g) => sum + g.criteria.demands, 0) /
          grades.length,
        resultsAndPaymentMethods:
          grades.reduce(
            (sum, g) => sum + g.criteria.resultsAndPaymentMethods,
            0
          ) / grades.length,
      };

      // Find weakest and strongest criteria
      const criteriaEntries = Object.entries(criteriaAverages);
      const weakest = criteriaEntries.reduce((min, curr) =>
        curr[1] < min[1] ? curr : min
      );
      const strongest = criteriaEntries.reduce((max, curr) =>
        curr[1] > max[1] ? curr : max
      );

      const weakestCriteria =
        CRITERIA_DEFINITIONS.find((c) => c.key === weakest[0])?.name || "";
      const strongestCriteria =
        CRITERIA_DEFINITIONS.find((c) => c.key === strongest[0])?.name || "";

      // Calculate trend (mock - in real app, compare with previous period)
      const trendPercentage = Math.random() * 10 - 2; // -2% to +8%
      const trend =
        trendPercentage > 1 ? "up" : trendPercentage < -1 ? "down" : "stable";

      return {
        collectorId,
        collectorName: grades[0].collectorName,
        totalCalls: Math.floor(Math.random() * 30) + 40, // Mock total calls
        gradedCalls: grades.length,
        averageScore,
        grade: getGradeFromScore(averageScore),
        trend,
        trendPercentage,
        criteriaAverages,
        weakestCriteria,
        strongestCriteria,
      };
    });
  }, [callGrades]);

  const handleRefresh = async () => {
    
    setIsLoading(true);
    await fetchCallGradings();
    setIsLoading(false);
    toast({
      title: t("message.data_refreshed"),
      description: t("message.call_grades_have_been_updated_successfully"),
    });
  };

  const handleExport = () => {
    
    toast({
      title: t("message.export_started"),
      description: t("message.your_report_is_being_prepared_for_download"),
    });
    // Implement actual export logic here
  };

  const handleViewCallDetails = (call: CallGradeData) => {
    setSelectedCallForDetails(call);
    console.log("call details",call);
    setEditedGrade(call);
    setIsEditMode(false);
    setIsDialogOpen(true);
  };

  const handleEditMode = () => {
    
    // Only allow supervisors, managers, directors, and auditors to edit
    const canEdit =
      user?.role &&
      ["supervisor", "manager", "director", "auditor"].includes(user.role);
    if (!canEdit) {
      toast({
        title: t("message.access_denied"),
        description: t("message.you_don_t_have_permission_to_edit_call_grades"),
        variant: "destructive",
      });
      return;
    }
    setIsEditMode(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setIsEditMode(false);
    setSelectedCallForDetails(null);
    setEditedGrade(null);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditedGrade(selectedCallForDetails);
  };

  const handleCriteriaChange = (
    criteriaKey: keyof CallGradeData["criteria"],
    value: number
  ) => {
    if (!editedGrade) return;

    const updatedCriteria = {
      ...editedGrade.criteria,
      [criteriaKey]: value,
    };

    // Calculate new total score
    let totalScore = 0;
    CRITERIA_DEFINITIONS.forEach((criteria) => {
      totalScore += updatedCriteria[criteria.key] * criteria.weight;
    });

    const newGrade = getGradeFromScore(totalScore) as
      | "A"
      | "B"
      | "C"
      | "D"
      | "F";

    setEditedGrade({
      ...editedGrade,
      criteria: updatedCriteria,
      totalScore,
      grade: newGrade,
    });
  };

  const handleRemarkChange = (value: string) => {
    if (!editedGrade) return;
    setEditedGrade({
      ...editedGrade,
      remark: value,
    });
  };

  const handleResultChange = (value: string) => {
    if (!editedGrade) return;
    setEditedGrade({
      ...editedGrade,
      result: value,
    });
  };

  const handleSaveGrade = async () => {
    
    if (!editedGrade) return;

    try {
      // Extract call record ID from callId (format: "call-123")
      const callRecordId = parseInt(editedGrade.callId.replace("call-", ""));

      const updateData = {
        callRecordId,
        criteria: editedGrade.criteria,
        totalScore: editedGrade.totalScore,
        result: editedGrade.result,
        remark: editedGrade.remark,
      };

      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.CALL_GRADING,
        updateData
      );

      if (response.success) {
        toast({
          title: t("message.grade_updated"),
          description: `Call grade for ${editedGrade.callId} has been successfully updated.`,
        });

        setIsEditMode(false);
        setSelectedCallForDetails(editedGrade);

        // Refresh the data
        await fetchCallGradings();
      } else {
        toast({
          title: t("message.error"),
          description: response.error || "Failed to update call grade",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: t("message.error"),
        description:
          err?.message || "An error occurred while updating the grade",
        variant: "destructive",
      });
    }
  };

  // Filter and sort data
  const filteredAndSortedGrades = useMemo(() => {
    let filtered = callGrades.filter((grade) => {
      const matchesSearch =
        grade.collectorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        grade.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        grade.debtorPhone.includes(searchTerm);

      const matchesCollector =
        selectedCollector === "all" || grade.collectorId === selectedCollector;
      const matchesGrade =
        selectedGrade === "all" || grade.grade === selectedGrade;
      const matchesOutcome =
        selectedOutcome === "all" || grade.callOutcome === selectedOutcome;

      return (
        matchesSearch && matchesCollector && matchesGrade && matchesOutcome
      );
    });

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "date":
          comparison =
            new Date(a.date + " " + a.time).getTime() -
            new Date(b.date + " " + b.time).getTime();
          break;
        case "score":
          comparison = a.totalScore - b.totalScore;
          break;
        case "collector":
          comparison = a.collectorName.localeCompare(b.collectorName);
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [
    callGrades,
    searchTerm,
    selectedCollector,
    selectedGrade,
    selectedOutcome,
    sortBy,
    sortOrder,
  ]);

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    const totalGradedCalls = callGrades.length;
    const averageScore =
      totalGradedCalls > 0
        ? callGrades.reduce((sum, g) => sum + g.totalScore, 0) /
          totalGradedCalls
        : 0;

    const gradeDistribution = {
      A: callGrades.filter((g) => g.grade === "A").length,
      B: callGrades.filter((g) => g.grade === "B").length,
      C: callGrades.filter((g) => g.grade === "C").length,
      D: callGrades.filter((g) => g.grade === "D").length,
      F: callGrades.filter((g) => g.grade === "F").length,
    };

    const outcomeDistribution = {
      "Promise to Pay": callGrades.filter(
        (g) => g.callOutcome === "Promise to Pay"
      ).length,
      "Partial Payment": callGrades.filter(
        (g) => g.callOutcome === "Partial Payment"
      ).length,
      "Callback Requested": callGrades.filter(
        (g) => g.callOutcome === "Callback Requested"
      ).length,
      Refused: callGrades.filter((g) => g.callOutcome === "Refused").length,
      "No Answer": callGrades.filter((g) => g.callOutcome === "No Answer")
        .length,
    };

    const passRate =
      totalGradedCalls > 0
        ? ((gradeDistribution.A + gradeDistribution.B + gradeDistribution.C) /
            totalGradedCalls) *
          100
        : 0;
    const excellenceRate =
      totalGradedCalls > 0 ? (gradeDistribution.A / totalGradedCalls) * 100 : 0;

    return {
      totalGradedCalls,
      averageScore,
      gradeDistribution,
      outcomeDistribution,
      passRate,
      excellenceRate,
    };
  }, [callGrades]);

  // Calculate criteria averages
  const criteriaAverages = useMemo(() => {
    return CRITERIA_DEFINITIONS.map((criteria) => {
      const avgValue =
        callGrades.length > 0
          ? callGrades.reduce((sum, g) => sum + g.criteria[criteria.key], 0) /
            callGrades.length
          : 0;
      const weightedScore = avgValue * criteria.weight;
      return {
        ...criteria,
        avgValue,
        percentage: avgValue * 100,
        weightedScore,
      };
    });
  }, [callGrades]);

  // Calculate monthly statistics for all collectors
  const monthlyCollectorStats = useMemo(() => {
    // Filter calls by selected month
    const monthlyGrades = callGrades.filter((grade) => {
      const gradeMonth = grade.date.slice(0, 7); // Extract YYYY-MM
      return gradeMonth === selectedMonth;
    });

    // Group by collector
    const collectorMap = new Map<string, CallGradeData[]>();
    monthlyGrades.forEach((grade) => {
      if (!collectorMap.has(grade.collectorId)) {
        collectorMap.set(grade.collectorId, []);
      }
      collectorMap.get(grade.collectorId)!.push(grade);
    });

    // Calculate stats for each collector
    return Array.from(collectorMap.entries())
      .map(([collectorId, grades]) => {
        const totalScore = grades.reduce((sum, g) => sum + g.totalScore, 0);
        const averageScore = totalScore / grades.length;

        const gradeDistribution = {
          A: grades.filter((g) => g.grade === "A").length,
          B: grades.filter((g) => g.grade === "B").length,
          C: grades.filter((g) => g.grade === "C").length,
          D: grades.filter((g) => g.grade === "D").length,
          F: grades.filter((g) => g.grade === "F").length,
        };

        const successfulOutcomes = grades.filter(
          (g) =>
            g.callOutcome === "Promise to Pay" ||
            g.callOutcome === "Partial Payment"
        ).length;
        const successRate = (successfulOutcomes / grades.length) * 100;

        return {
          collectorId,
          collectorName: grades[0].collectorName,
          totalCalls: grades.length,
          averageScore,
          grade: getGradeFromScore(averageScore),
          gradeDistribution,
          successRate,
          excellenceRate: (gradeDistribution.A / grades.length) * 100,
          passRate:
            ((gradeDistribution.A + gradeDistribution.B + gradeDistribution.C) /
              grades.length) *
            100,
        };
      })
      .sort((a, b) => b.averageScore - a.averageScore); // Sort by average score descending
  }, [callGrades, selectedMonth]);

  // Generate list of available months from the data
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    callGrades.forEach((grade) => {
      months.add(grade.date.slice(0, 7));
    });
    return Array.from(months).sort().reverse(); // Most recent first
  }, [callGrades]);

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-600" />
          <p className="text-gray-600">{t("label.loading_call_grades")}</p>
        </div>
      </div>
    );
  }

  // Show error state if no data
  if (error && callGrades.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card>
          <CardContent className="p-6">
            <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-4" />
            <p className="text-gray-600 text-center mb-4">{error}</p>
            <Button onClick={fetchCallGradings}>{t("button.retry")}</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <Card className="border-t-4 border-t-purple-600">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <GraduationCap className="h-8 w-8 text-purple-600" />
                </div>
                {t("label.calls_grade_report")}
              </CardTitle>
              <CardDescription className="mt-2 text-gray-600">
                {t("label.comprehensive_call_quality_assessment_and_performance_gradin")}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/reports")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("button.back_to_reports")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                />
                {t("button.refresh")}
              </Button>
              <Button variant="default" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                {t("button.export_report")}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">
                  {t("label.total_graded_calls")}
                </p>
                <p className="text-3xl font-bold text-purple-900 mt-1">
                  {overallStats.totalGradedCalls}
                </p>
                <p className="text-xs text-purple-600 mt-2">
                  {filteredAndSortedGrades.length} {t("label.filtered")}
                </p>
              </div>
              <div className="p-3 bg-purple-200 rounded-full">
                <Phone className="h-8 w-8 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">
                  {t("label.average_score")}
                </p>
                <p className="text-3xl font-bold text-green-900 mt-1">
                  {overallStats.averageScore.toFixed(1)}%
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <Badge
                    className={getGradeColor(
                      getGradeFromScore(overallStats.averageScore)
                    )}
                  >
                    {t("button.grade")} {getGradeFromScore(overallStats.averageScore)}
                  </Badge>
                </div>
              </div>
              <div className="p-3 bg-green-200 rounded-full">
                <Award className="h-8 w-8 text-green-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  {t("label.excellence_rate")}
                </p>
                <p className="text-3xl font-bold text-blue-900 mt-1">
                  {overallStats.excellenceRate.toFixed(1)}%
                </p>
                <p className="text-xs text-blue-600 mt-2">
                  {overallStats.gradeDistribution.A} {t("label.grade_a_calls")}
                </p>
              </div>
              <div className="p-3 bg-blue-200 rounded-full">
                <Star className="h-8 w-8 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700">{t("label.pass_rate")}</p>
                <p className="text-3xl font-bold text-orange-900 mt-1">
                  {overallStats.passRate.toFixed(1)}%
                </p>
                <p className="text-xs text-orange-600 mt-2">{t("label.grades_a_b_c")}</p>
              </div>
              <div className="p-3 bg-orange-200 rounded-full">
                <Target className="h-8 w-8 text-orange-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t("label.search_collector_or_debtor")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={selectedCollector}
              onValueChange={setSelectedCollector}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.all_collectors")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_collectors")}</SelectItem>
                {collectorStats.map((stat) => (
                  <SelectItem key={stat.collectorId} value={stat.collectorId}>
                    {stat.collectorName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedGrade} onValueChange={setSelectedGrade}>
              <SelectTrigger>
                <SelectValue placeholder={t("label.all_grades")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_grades")}</SelectItem>
                <SelectItem value="A">{t("label.grade_a_90_100")}</SelectItem>
                <SelectItem value="B">{t("label.grade_b_80_89")}</SelectItem>
                <SelectItem value="C">{t("label.grade_c_70_79")}</SelectItem>
                <SelectItem value="D">{t("label.grade_d_60_69")}</SelectItem>
                <SelectItem value="F">{t("label.grade_f_andlt_60")}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedOutcome} onValueChange={setSelectedOutcome}>
              <SelectTrigger>
                <SelectValue placeholder={t("label.all_outcomes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_outcomes")}</SelectItem>
                <SelectItem value="Promise to Pay">{t("message.promise_to_pay")}</SelectItem>
                <SelectItem value="Partial Payment">{t("label.partial_payment")}</SelectItem>
                <SelectItem value="Callback Requested">
                  {t("label.callback_requested")}
                </SelectItem>
                <SelectItem value="Refused">{t("label.refused")}</SelectItem>
                <SelectItem value="No Answer">{t("label.no_answer")}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger>
                <SelectValue placeholder={t("button.date_range")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">{t("label.today")}</SelectItem>
                <SelectItem value="yesterday">{t("label.yesterday")}</SelectItem>
                <SelectItem value="last-7-days">{t("label.last_7_days")}</SelectItem>
                <SelectItem value="last-30-days">{t("label.last_30_days")}</SelectItem>
                <SelectItem value="this-month">{t("label.this_month")}</SelectItem>
                <SelectItem value="last-month">{t("label.last_month")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">
            <BarChart3 className="h-4 w-4 mr-2" />
            {t("button.overview")}
          </TabsTrigger>
          <TabsTrigger value="details">
            <FileText className="h-4 w-4 mr-2" />
            {t("label.call_details")}
          </TabsTrigger>
          <TabsTrigger value="collectors">
            <Users className="h-4 w-4 mr-2" />
            {t("label.collectors")}
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <Target className="h-4 w-4 mr-2" />
            {t("button.analytics")}
          </TabsTrigger>
          <TabsTrigger value="monthly">
            <Calendar className="h-4 w-4 mr-2" />
            {t("label.monthly_grades")}
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Grade Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-purple-600" />
                  {t("label.grade_distribution")}
                </CardTitle>
                <CardDescription>
                  {t("label.performance_breakdown_by_grade_level")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(overallStats.gradeDistribution).map(
                    ([grade, count]) => {
                      const percentage =
                        (count / overallStats.totalGradedCalls) * 100;
                      return (
                        <div key={grade} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Badge className={getGradeColor(grade)}>
                                {grade}
                              </Badge>
                              <span className="text-sm font-medium">
                                {grade === "A" && "90-100% (Excellent)"}
                                {grade === "B" && "80-89% (Good)"}
                                {grade === "C" && "70-79% (Satisfactory)"}
                                {grade === "D" && "60-69% (Needs Improvement)"}
                                {grade === "F" && "<60% (Unsatisfactory)"}
                              </span>
                            </div>
                            <span className="text-sm font-bold text-gray-700">
                              {count} ({percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <Progress value={percentage} className="h-3" />
                        </div>
                      );
                    }
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Call Outcome Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  {t("label.call_outcome_distribution")}
                </CardTitle>
                <CardDescription>{t("label.results_of_graded_calls")}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(overallStats.outcomeDistribution).map(
                    ([outcome, count]) => {
                      const percentage =
                        (count / overallStats.totalGradedCalls) * 100;
                      return (
                        <div key={outcome} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Badge className={getOutcomeColor(outcome)}>
                                {outcome}
                              </Badge>
                            </div>
                            <span className="text-sm font-bold text-gray-700">
                              {count} ({percentage.toFixed(1)}%)
                            </span>
                          </div>
                          <Progress value={percentage} className="h-3" />
                        </div>
                      );
                    }
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Criteria Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5 text-blue-600" />
                {t("label.grading_criteria_breakdown")}
              </CardTitle>
              <CardDescription>
                {t("label.average_performance_across_all_evaluation_criteria")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {criteriaAverages.map((criteria, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900">
                            {criteria.name}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {t("label.weight")} {criteria.weight}%
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {criteria.description}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <span className="text-sm font-bold text-gray-900">
                          {criteria.percentage.toFixed(1)}%
                        </span>
                        <p className="text-xs text-gray-500">
                          {t("label.weighted")} {criteria.weightedScore.toFixed(1)}
                        </p>
                      </div>
                    </div>
                    <Progress value={criteria.percentage} className="h-3" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Call Details Tab */}
        <TabsContent value="details">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {t("label.graded_calls")}{filteredAndSortedGrades.length})
                  </CardTitle>
                  <CardDescription>
                    {t("label.detailed_view_of_all_graded_calls")}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={sortBy}
                    onValueChange={(v) => setSortBy(v as any)}
                  >
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">{t("label.sort_by_date")}</SelectItem>
                      <SelectItem value="score">{t("label.sort_by_score")}</SelectItem>
                      <SelectItem value="collector">
                        {t("label.sort_by_collector")}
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
                    {sortOrder === "asc" ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("label.date_time")}</TableHead>
                      <TableHead>{t("label.collector")}</TableHead>
                      <TableHead>{t("message.debtor")}</TableHead>
                      <TableHead>{t("button.debt_amount")}</TableHead>
                      <TableHead>{t("button.duration")}</TableHead>
                      <TableHead>{t("label.score")}</TableHead>
                      <TableHead>{t("button.grade")}</TableHead>
                      <TableHead>{t("label.outcome")}</TableHead>
                      <TableHead>{t("button.actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedGrades.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={9}
                          className="text-center py-8 text-gray-500"
                        >
                          {t("label.no_graded_calls_found_matching_your_filters")}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAndSortedGrades.map((grade) => (
                        <TableRow key={grade.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">{grade.date}</div>
                              <div className="text-gray-500 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {grade.time}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {grade.collectorName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {grade.collectorId}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">
                                {grade.debtorName}
                              </div>
                              <div className="text-gray-500">
                                {grade.debtorPhone}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium text-sm">
                              {formatCurrency(grade.debtAmount)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-mono">
                              {grade.duration}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="font-bold text-lg">
                              {grade.totalScore.toFixed(1)}%
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                getGradeColor(grade.grade) +
                                " text-sm px-3 py-1"
                              }
                            >
                              {grade.grade}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                getOutcomeColor(grade.callOutcome) + " text-xs"
                              }
                            >
                              {grade.callOutcome}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewCallDetails(grade)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              {t("button.hard_collection_view_label")}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Collector Performance Tab */}
        <TabsContent value="collectors">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                {t("label.collector_performance_summary")}
              </CardTitle>
              <CardDescription>
                {t("label.individual_collector_statistics_and_performance_trends")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("label.collector")}</TableHead>
                      <TableHead>{t("label.total_calls")}</TableHead>
                      <TableHead>{t("label.graded_calls")}</TableHead>
                      <TableHead>{t("label.average_score")}</TableHead>
                      <TableHead>{t("button.grade")}</TableHead>
                      <TableHead>{t("label.trend")}</TableHead>
                      <TableHead>{t("label.strongest_area")}</TableHead>
                      <TableHead>{t("label.needs_improvement")}</TableHead>
                      <TableHead>{t("button.actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {collectorStats.map((stat) => (
                      <TableRow
                        key={stat.collectorId}
                        className="hover:bg-gray-50"
                      >
                        <TableCell>
                          <div className="font-medium">
                            {stat.collectorName}
                          </div>
                          <div className="text-xs text-gray-500">
                            {stat.collectorId}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">
                            {stat.totalCalls}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">
                            {stat.gradedCalls}
                          </span>
                          <span className="text-xs text-gray-500 ml-1">
                            (
                            {(
                              (stat.gradedCalls / stat.totalCalls) *
                              100
                            ).toFixed(0)}
                            %)
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="font-bold text-lg">
                            {stat.averageScore.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              getGradeColor(stat.grade) + " text-sm px-3 py-1"
                            }
                          >
                            {stat.grade}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {stat.trend === "up" && (
                              <>
                                <TrendingUp className="h-5 w-5 text-green-600" />
                                <span className="text-sm font-medium text-green-600">
                                  +{stat.trendPercentage.toFixed(1)}%
                                </span>
                              </>
                            )}
                            {stat.trend === "down" && (
                              <>
                                <TrendingDown className="h-5 w-5 text-red-600" />
                                <span className="text-sm font-medium text-red-600">
                                  {stat.trendPercentage.toFixed(1)}%
                                </span>
                              </>
                            )}
                            {stat.trend === "stable" && (
                              <>
                                <Minus className="h-5 w-5 text-gray-600" />
                                <span className="text-sm font-medium text-gray-600">
                                  {t("label.stable")}
                                </span>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs max-w-[150px]">
                            <CheckCircle className="h-3 w-3 text-green-600 inline mr-1" />
                            {stat.strongestCriteria.substring(0, 30)}...
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs max-w-[150px]">
                            <AlertCircle className="h-3 w-3 text-orange-600 inline mr-1" />
                            {stat.weakestCriteria.substring(0, 30)}...
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            {t("button.details")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                  {t("label.top_performers")}
                </CardTitle>
                <CardDescription>
                  {t("label.collectors_with_highest_average_scores")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {collectorStats
                    .sort((a, b) => b.averageScore - a.averageScore)
                    .slice(0, 5)
                    .map((stat, index) => (
                      <div
                        key={stat.collectorId}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {stat.collectorName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {stat.gradedCalls} {t("label.graded_calls_gyh7z2")}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-purple-900">
                            {stat.averageScore.toFixed(1)}%
                          </p>
                          <Badge
                            className={getGradeColor(stat.grade) + " text-xs"}
                          >
                            {stat.grade}
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Needs Improvement */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                  {t("label.needs_improvement")}
                </CardTitle>
                <CardDescription>
                  {t("label.collectors_requiring_additional_training")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {collectorStats
                    .sort((a, b) => a.averageScore - b.averageScore)
                    .slice(0, 5)
                    .map((stat, index) => (
                      <div
                        key={stat.collectorId}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">
                            {stat.collectorName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {t("label.focus")} {stat.weakestCriteria.substring(0, 25)}...
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-orange-900">
                            {stat.averageScore.toFixed(1)}%
                          </p>
                          <Badge
                            className={getGradeColor(stat.grade) + " text-xs"}
                          >
                            {stat.grade}
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                {t("label.performance_insights_and_recommendations")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-green-900">
                      {t("label.strong_performance_areas")}
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                      {t("label.team_excels_in")}
                      {
                        criteriaAverages.sort(
                          (a, b) => b.percentage - a.percentage
                        )[0].name
                      }
                      {t("label.with_an_average_score_of")}{" "}
                      {criteriaAverages
                        .sort((a, b) => b.percentage - a.percentage)[0]
                        .percentage.toFixed(1)}
                      %
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-orange-900">
                      {t("label.areas_for_improvement")}
                    </p>
                    <p className="text-sm text-orange-700 mt-1">
                      {t("label.team_needs_training_in")}
                      {
                        criteriaAverages.sort(
                          (a, b) => a.percentage - b.percentage
                        )[0].name
                      }
                      {t("label.with_an_average_score_of")}{" "}
                      {criteriaAverages
                        .sort((a, b) => a.percentage - b.percentage)[0]
                        .percentage.toFixed(1)}
                      %
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <Award className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900">
                      {t("label.excellence_rate")}
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      {overallStats.excellenceRate.toFixed(1)}{t("label.of_calls_achieve_grade_a_target_is_50_for_optimal_performanc")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-purple-900">
                      {t("label.recommended_actions")}
                    </p>
                    <ul className="text-sm text-purple-700 mt-1 space-y-1 list-disc list-inside">
                      <li>
                        {t("label.schedule_training_sessions_for_low_performing_criteria")}
                      </li>
                      <li>
                        {t("label.implement_peer_mentoring_program_with_top_performers")}
                      </li>
                      <li>
                        {t("label.review_and_share_best_practices_from_grade_a_calls")}
                      </li>
                      <li>
                        {t("label.increase_grading_frequency_for_collectors_below_70")}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Grades Tab */}
        <TabsContent value="monthly" className="space-y-6">
          {/* Month Selector */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {t("label.monthly_performance_overview")}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {t("label.view_all_collectors_grades_for_the_selected_month")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-gray-700">
                    {t("label.select_month")}
                  </label>
                  <Select
                    value={selectedMonth}
                    onValueChange={setSelectedMonth}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableMonths.map((month) => {
                        const date = new Date(month + "-01");
                        const monthName = date.toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        });
                        return (
                          <SelectItem key={month} value={month}>
                            {monthName}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-700">
                      {t("label.total_collectors")}
                    </p>
                    <p className="text-3xl font-bold text-blue-900 mt-1">
                      {monthlyCollectorStats.length}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-700">
                      {t("label.total_graded_calls")}
                    </p>
                    <p className="text-3xl font-bold text-green-900 mt-1">
                      {monthlyCollectorStats.reduce(
                        (sum, stat) => sum + stat.totalCalls,
                        0
                      )}
                    </p>
                  </div>
                  <Phone className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-700">
                      {t("label.average_score")}
                    </p>
                    <p className="text-3xl font-bold text-purple-900 mt-1">
                      {monthlyCollectorStats.length > 0
                        ? (
                            monthlyCollectorStats.reduce(
                              (sum, stat) => sum + stat.averageScore,
                              0
                            ) / monthlyCollectorStats.length
                          ).toFixed(1)
                        : "0"}
                      %
                    </p>
                  </div>
                  <Award className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-700">
                      {t("label.excellence_rate")}
                    </p>
                    <p className="text-3xl font-bold text-orange-900 mt-1">
                      {monthlyCollectorStats.length > 0
                        ? (
                            monthlyCollectorStats.reduce(
                              (sum, stat) => sum + stat.excellenceRate,
                              0
                            ) / monthlyCollectorStats.length
                          ).toFixed(1)
                        : "0"}
                      %
                    </p>
                  </div>
                  <Star className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Collectors Monthly Performance Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-purple-600" />
                {t("label.collectors_monthly_performance")}{" "}
                {new Date(selectedMonth + "-01").toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </CardTitle>
              <CardDescription>
                {t("label.detailed_performance_metrics_for_all_collectors_in_the_selec")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {monthlyCollectorStats.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">
                    {t("label.no_graded_calls_found_for_this_month")}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    {t("label.try_selecting_a_different_month")}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">{t("label.rank")}</TableHead>
                        <TableHead>{t("label.collector_name")}</TableHead>
                        <TableHead className="text-center">
                          {t("label.total_calls")}
                        </TableHead>
                        <TableHead className="text-center">
                          {t("label.average_score")}
                        </TableHead>
                        <TableHead className="text-center">{t("button.grade")}</TableHead>
                        <TableHead className="text-center">{t("label.grade_a")}</TableHead>
                        <TableHead className="text-center">{t("label.grade_b")}</TableHead>
                        <TableHead className="text-center">{t("label.grade_c")}</TableHead>
                        <TableHead className="text-center">{t("label.grade_d")}</TableHead>
                        <TableHead className="text-center">{t("label.grade_f")}</TableHead>
                        <TableHead className="text-center">
                          {t("label.excellence_rate")}
                        </TableHead>
                        <TableHead className="text-center">{t("label.pass_rate")}</TableHead>
                        <TableHead className="text-center">
                          {t("label.success_rate")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthlyCollectorStats.map((stat, index) => (
                        <TableRow
                          key={stat.collectorId}
                          className="hover:bg-gray-50"
                        >
                          <TableCell className="font-medium">
                            <div className="flex items-center justify-center">
                              {index === 0 && (
                                <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                                  <Award className="h-5 w-5 text-yellow-600" />
                                </div>
                              )}
                              {index === 1 && (
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                  <Award className="h-5 w-5 text-gray-600" />
                                </div>
                              )}
                              {index === 2 && (
                                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                                  <Award className="h-5 w-5 text-orange-600" />
                                </div>
                              )}
                              {index > 2 && (
                                <span className="text-gray-600">
                                  #{index + 1}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                                <span className="text-sm font-semibold text-purple-700">
                                  {stat.collectorName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </span>
                              </div>
                              <span className="font-medium">
                                {stat.collectorName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-medium">
                            {stat.totalCalls}
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex flex-col items-center">
                              <span className="font-bold text-lg">
                                {stat.averageScore.toFixed(1)}%
                              </span>
                              <Progress
                                value={stat.averageScore}
                                className="w-20 h-2 mt-1"
                              />
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              className={`${getGradeColor(
                                stat.grade
                              )} text-lg font-bold px-3 py-1`}
                            >
                              {stat.grade}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-green-100 text-green-800">
                              {stat.gradeDistribution.A}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-blue-100 text-blue-800">
                              {stat.gradeDistribution.B}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-yellow-100 text-yellow-800">
                              {stat.gradeDistribution.C}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-orange-100 text-orange-800">
                              {stat.gradeDistribution.D}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className="bg-red-100 text-red-800">
                              {stat.gradeDistribution.F}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              <span className="font-semibold">
                                {stat.excellenceRate.toFixed(1)}%
                              </span>
                              {stat.excellenceRate >= 50 ? (
                                <TrendingUp className="h-4 w-4 text-green-600" />
                              ) : stat.excellenceRate >= 30 ? (
                                <Minus className="h-4 w-4 text-yellow-600" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-red-600" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              <span className="font-semibold">
                                {stat.passRate.toFixed(1)}%
                              </span>
                              {stat.passRate >= 80 ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : stat.passRate >= 60 ? (
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-600" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold">
                              {stat.successRate.toFixed(1)}%
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Performance Distribution Chart */}
          {monthlyCollectorStats.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    {t("label.grade_distribution")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["A", "B", "C", "D", "F"].map((grade) => {
                      
                      const total = monthlyCollectorStats.reduce(
                        (sum, stat) =>
                          sum +
                          stat.gradeDistribution[
                            grade as "A" | "B" | "C" | "D" | "F"
                          ],
                        0
                      );
                      const totalCalls = monthlyCollectorStats.reduce(
                        (sum, stat) => sum + stat.totalCalls,
                        0
                      );
                      const percentage =
                        totalCalls > 0 ? (total / totalCalls) * 100 : 0;

                      return (
                        <div key={grade}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge className={getGradeColor(grade)}>
                                {t("button.grade")} {grade}
                              </Badge>
                              <span className="text-sm text-gray-600">
                                {total} {t("label.calls")}
                              </span>
                            </div>
                            <span className="font-semibold">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={percentage} className="h-3" />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-purple-600" />
                    {t("label.top_performers")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {monthlyCollectorStats.slice(0, 5).map((stat, index) => (
                      <div
                        key={stat.collectorId}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                              index === 0
                                ? "bg-yellow-100 text-yellow-700"
                                : index === 1
                                ? "bg-gray-200 text-gray-700"
                                : index === 2
                                ? "bg-orange-100 text-orange-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold">
                              {stat.collectorName}
                            </p>
                            <p className="text-sm text-gray-600">
                              {stat.totalCalls} {t("label.calls_graded")}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            {stat.averageScore.toFixed(1)}%
                          </p>
                          <Badge className={getGradeColor(stat.grade)}>
                            {t("button.grade")} {stat.grade}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Controlled Dialog for Call Grade Details */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {selectedCallForDetails && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <DialogTitle className="flex items-center gap-2">
                      <Phone className="h-5 w-5 text-purple-600" />
                      {t("label.call_grade_details")} {selectedCallForDetails.callId}
                    </DialogTitle>
                    <DialogDescription>
                      {t("label.comprehensive_evaluation_of_call_quality_and_performance")}
                    </DialogDescription>
                  </div>
                  {user?.role &&
                    ["supervisor", "manager", "director", "auditor"].includes(
                      user.role
                    ) &&
                    (!isEditMode ? (
                      <Button
                        onClick={handleEditMode}
                        variant="outline"
                        size="sm"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        {t("button.edit_grade")}
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button
                          onClick={handleSaveGrade}
                          variant="default"
                          size="sm"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          {t("button.save")}
                        </Button>
                        <Button
                          onClick={handleCancelEdit}
                          variant="outline"
                          size="sm"
                        >
                          <X className="h-4 w-4 mr-2" />
                          {t("button.cancel")}
                        </Button>
                      </div>
                    ))}
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Call Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {t("label.collector")}
                    </p>
                    <p className="text-base font-semibold">
                      {selectedCallForDetails.collectorName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">{t("message.debtor")}</p>
                    <p className="text-base font-semibold">
                      {selectedCallForDetails.debtorName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedCallForDetails.debtorPhone}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {t("label.date_and_time")}
                    </p>
                    <p className="text-base font-semibold">
                      {selectedCallForDetails.date}{" "}
                      {selectedCallForDetails.time}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {t("button.duration")}
                    </p>
                    <p className="text-base font-semibold">
                      {selectedCallForDetails.duration}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {t("button.debt_amount")}
                    </p>
                    <p className="text-base font-semibold">
                      {formatCurrency(selectedCallForDetails.debtAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {t("label.call_outcome")}
                    </p>
                    <Badge
                      className={getOutcomeColor(
                        selectedCallForDetails.callOutcome
                      )}
                    >
                      {selectedCallForDetails.callOutcome}
                    </Badge>
                  </div>
                </div>

                {/* Overall Score */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {t("label.overall_score")}
                      </p>
                      <p className="text-4xl font-bold text-purple-900">
                        {editedGrade
                          ? editedGrade.totalScore.toFixed(1)
                          : selectedCallForDetails.totalScore.toFixed(1)}
                        %
                      </p>
                    </div>
                    <Badge
                      className={
                        getGradeColor(
                          editedGrade
                            ? editedGrade.grade
                            : selectedCallForDetails.grade
                        ) + " text-2xl px-6 py-3"
                      }
                    >
                      {t("button.grade")}{" "}
                      {editedGrade
                        ? editedGrade.grade
                        : selectedCallForDetails.grade}
                    </Badge>
                  </div>
                </div>

                {/* Criteria Scores */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">
                    {t("label.criteria_evaluation")}
                    {isEditMode && (
                      <span className="text-sm font-normal text-gray-500 ml-2">
                        {t("label.select_score_0_not_met_0_5_partially_met_1_fully_met")}
                      </span>
                    )}
                  </h4>
                  <div className="space-y-3">
                    {CRITERIA_DEFINITIONS.map((criteria) => {
                      
                      const score = editedGrade
                        ? editedGrade.criteria[criteria.key]
                        : selectedCallForDetails.criteria[criteria.key];
                      const percentage = score * 100;
                      const weightedScore = score * criteria.weight;

                      return (
                        <div
                          key={criteria.key}
                          className="border rounded-lg p-3"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-900">
                                {criteria.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {criteria.description}
                              </p>
                            </div>
                            <div className="text-right ml-4">
                              {isEditMode ? (
                                <Select
                                  value={score.toString()}
                                  onValueChange={(value) =>
                                    handleCriteriaChange(
                                      criteria.key,
                                      parseFloat(value)
                                    )
                                  }
                                >
                                  <SelectTrigger className="w-[120px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="0">
                                      {t("label.0_not_met")}
                                    </SelectItem>
                                    <SelectItem value="0.5">
                                      {t("label.0_5_partial")}
                                    </SelectItem>
                                    <SelectItem value="1">
                                      {t("label.1_fully_met")}
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <>
                                  <p className="text-lg font-bold text-gray-900">
                                    {percentage.toFixed(0)}%
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {t("label.weight")} {criteria.weight}%
                                  </p>
                                </>
                              )}
                            </div>
                          </div>
                          <Progress value={percentage} className="h-2" />
                          <p className="text-xs text-gray-600 mt-1">
                            {t("label.weighted_contribution")} {weightedScore.toFixed(1)}{" "}
                            {t("label.points")}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Result and Remarks */}
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      {t("label.evaluation_result")}
                    </p>
                    {isEditMode ? (
                      <Textarea
                        value={editedGrade?.result || ""}
                        onChange={(e) => handleResultChange(e.target.value)}
                        className="min-h-[80px]"
                        placeholder={t("label.enter_evaluation_result")}
                      />
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-gray-100">
                          {selectedCallForDetails.result}
                        </p>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      {t("label.supervisor_remarks")}
                    </p>
                    {isEditMode ? (
                      <Textarea
                        value={editedGrade?.remark || ""}
                        onChange={(e) => handleRemarkChange(e.target.value)}
                        className="min-h-[80px]"
                        placeholder={t("label.enter_supervisor_remarks")}
                      />
                    ) : (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-sm text-gray-100">
                          {selectedCallForDetails.remark}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Grading Information */}
                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">{t("label.graded_by")}</p>
                      <p className="font-medium">
                        {selectedCallForDetails.gradedBy}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">{t("label.graded_at")}</p>
                      <p className="font-medium">
                        {new Date(
                          selectedCallForDetails.gradedAt
                        ).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
          {/*      {selectedCallForDetails.recordingUrl && (*/}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        playAudioFile({
                          id: selectedCallForDetails.callId,
                          campaignId: selectedCallForDetails.campaignId,
                          phoneNumber: selectedCallForDetails.debtorPhone,
                        })
                      }
                    >
                      <PlayCircle className="h-4 w-4 mr-2" />
                      {t("button.play_recording")}
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={pauseAudio}
                    >
                      {t("button.pause_recording")}
                    </Button>

                    <Button variant="outline" className="flex-1">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {t("button.view_transcript")}
                    </Button>
                  </div>
             {/*   )}*/}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

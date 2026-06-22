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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { useToast } from "@/components/ui/use-toast.ts";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { useLanguage } from "@/contexts/LanguageContext.tsx";
import { usePredictiveSettings } from "@/contexts/PredictiveSettingsContext";
import {
  AlertCircle,
  CheckCircle,
  Eye,
  MapPin,
  Mic,
  Phone,
  PhoneCall,
  PhoneOff,
  RefreshCw,
  Settings,
  Smartphone,
  Target,
  Timer,
  Trash2,
  User,
} from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfessionalTranslation } from "../../utils/translations.tsx";

interface PhoneCall {
  id: string;
  caseId: string;
  debtorName: string;
  debtorPhone: string;
  callType: "outbound" | "inbound";
  status: "active" | "completed" | "missed" | "failed" | "queued" | "ringing";
  startTime: string;
  endTime?: string;
  duration?: number; // in seconds
  agent: string;
  agentExtension: string;
  callResult?:
    | "answered"
    | "no_answer"
    | "busy"
    | "invalid_number"
    | "voicemail";
  debtorResponse?:
    | "cooperative"
    | "hostile"
    | "promised_payment"
    | "disputed"
    | "unavailable";
  notes?: string;
  recordingUrl?: string;
  transferredTo?: string;
  holdTime?: number;
  priority: "low" | "medium" | "high" | "urgent";
  debtorDetails?: DebtorDetails;
  fieldVisitScheduled?: boolean;
  canScheduleFieldVisit?: boolean;
}

interface DebtorDetails {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalDebt: number;
  currentBalance: number;
  daysPastDue: number;
  lastPayment?: string;
  paymentHistory: PaymentRecord[];
  contactHistory: ContactRecord[];
  riskScore: number;
  creditScore?: number;
  employmentStatus?: string;
  employer?: string;
  monthlyIncome?: number;
  assets?: Asset[];
  guarantors?: Guarantor[];
  legalStatus?: "none" | "notice_sent" | "legal_action" | "court_proceedings";
}

interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: "completed" | "pending" | "failed";
  reference?: string;
}

interface ContactRecord {
  id: string;
  date: string;
  type: "call" | "email" | "sms" | "visit";
  outcome: string;
  notes?: string;
  agent: string;
}

interface Asset {
  id: string;
  type: string;
  description: string;
  estimatedValue: number;
  verified: boolean;
}

interface Guarantor {
  id: string;
  name: string;
  phone: string;
  address: string;
  relationship: string;
  contactAttempts: number;
  lastContact?: string;
}

interface Agent {
  id: string;
  name: string;
  extension: string;
  status: "available" | "busy" | "on_call" | "break" | "offline";
  currentCall?: string;
  callsToday: number;
  callsAnswered: number;
  avgCallDuration: number;
  totalTalkTime: number;
  lastActivity: string;
}

interface CallQueue {
  id: string;
  name: string;
  description: string;
  waitingCalls: number;
  avgWaitTime: number;
  maxWaitTime: number;
  assignedAgents: string[];
  priority: number;
  status: "active" | "paused" | "disabled";
}

interface CallMetrics {
  totalCalls: number;
  activeCalls: number;
  completedCalls: number;
  missedCalls: number;
  avgCallDuration: number;
  avgWaitTime: number;
  answerRate: number;
  abandonRate: number;
  totalTalkTime: number;
  peakHour: string;
}

interface FieldVisitOffer {
  id: string;
  caseId: string;
  debtorName: string;
  address: string;
  scheduledDate: string;
  scheduledTime: string;
  visitType:
    | "collection"
    | "asset_verification"
    | "negotiation"
    | "legal_notice";
  priority: "low" | "medium" | "high" | "urgent";
  expectedOutcome: string;
  notes: string;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  assignedAgent?: string;
}

interface MobileSettings {
  autoDialEnabled: boolean;
  callRecordingEnabled: boolean;
  fieldVisitIntegration: boolean;
  debtorDetailsAccess: boolean;
  caseRemovalPermission: boolean;
  predictiveDialerAccess: boolean;
  mobileNotifications: boolean;
  gpsTracking: boolean;
  voiceToText: boolean;
}

/**
 * Professional Hard Collection Phone Control System
 *
 * Comprehensive mobile phone control with advanced features:
 * - Field visit scheduling and management
 * - Case removal with proper authorization
 * - Detailed debtor information access
 * - Predictive dialer settings
 * - Mobile device configuration
 * - Real-time call monitoring
 */
export const CallsTab: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Use Hard Collection Context
  const {
    calls,
    agents,
    queues,
    callMetrics: metrics,
    loading,
    error,
    state,
    dispatch,
    makeCall: makeCallAction,
    endCall,
    removeCase,
  } = useHardCollectionContext();

  const {
    settings: predictiveSettings,
    campaigns,
    activeCampaign,
    createCampaign,
    startCampaign,
    pauseCampaign,
  } = usePredictiveSettings();

  // Filter and search states
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [agentFilter, setAgentFilter] = useState<string>("all");
  const [callTypeFilter, setCallTypeFilter] = useState<string>("all");

  // Modal states
  const [selectedCall, setSelectedCall] = useState<PhoneCall | null>(null);
  const [showCallDetails, setShowCallDetails] = useState<boolean>(false);
  const [showMakeCall, setShowMakeCall] = useState<boolean>(false);
  const [showAgentSettings, setShowAgentSettings] = useState<boolean>(false);
  const [showQueueSettings, setShowQueueSettings] = useState<boolean>(false);

  // New professional modal states
  const [showDebtorDetails, setShowDebtorDetails] = useState<boolean>(false);
  const [showFieldVisitOffer, setShowFieldVisitOffer] =
    useState<boolean>(false);
  const [showCaseRemoval, setShowCaseRemoval] = useState<boolean>(false);
  const [showMobileSettings, setShowMobileSettings] = useState<boolean>(false);
  const [showPredictiveSettings, setShowPredictiveSettings] =
    useState<boolean>(false);
  const [selectedDebtorDetails, setSelectedDebtorDetails] =
    useState<DebtorDetails | null>(null);

  // Field visit and case management states
  const [fieldVisitOffers, setFieldVisitOffers] = useState<FieldVisitOffer[]>(
    [],
  );
  const [fieldVisitForm, setFieldVisitForm] = useState({
    caseId: "",
    debtorName: "",
    address: "",
    scheduledDate: "",
    scheduledTime: "",
    visitType: "collection" as const,
    priority: "medium" as const,
    expectedOutcome: "",
    notes: "",
  });

  const [caseRemovalForm, setCaseRemovalForm] = useState({
    caseId: "",
    reason: "",
    notes: "",
    confirmRemoval: false,
  });

  // Mobile settings state
  const [mobileSettings, setMobileSettings] = useState<MobileSettings>({
    autoDialEnabled: true,
    callRecordingEnabled: true,
    fieldVisitIntegration: true,
    debtorDetailsAccess: true,
    caseRemovalPermission: false,
    predictiveDialerAccess: true,
    mobileNotifications: true,
    gpsTracking: false,
    voiceToText: true,
  });

  // Call control states
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(80);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Form states
  const [makeCallForm, setMakeCallForm] = useState({
    phoneNumber: "",
    caseId: "",
    debtorName: "",
    priority: "medium" as const,
    notes: "",
  });

  // Real-time updates
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshInterval, setRefreshInterval] = useState<number>(5000);

  // Handler functions
  const handleMakeCall = async () => {
    
    if (!makeCallForm.phoneNumber || !makeCallForm.debtorName) {
      toast({
        title: t("message.error"),
        description: t("message.missing_fields"),
        variant: "destructive",
      });
      return;
    }

    try {
      await makeCallAction(makeCallForm);
      setShowMakeCall(false);
      setMakeCallForm({
        phoneNumber: "",
        caseId: "",
        debtorName: "",
        priority: "medium",
        notes: "",
      });
    } catch (error) {
      console.error("Error making call:", error);
    }
  };

  const handleViewDebtorDetails = (call: PhoneCall) => {
    if (call.debtorDetails) {
      setSelectedDebtorDetails(call.debtorDetails);
      setShowDebtorDetails(true);
    }
  };

  const handleScheduleFieldVisit = () => {
    
    if (
      !fieldVisitForm.caseId ||
      !fieldVisitForm.debtorName ||
      !fieldVisitForm.address ||
      !fieldVisitForm.scheduledDate
    ) {
      toast({
        title: t("message.error"),
        description: t("message.fill_required_fields"),
        variant: "destructive",
      });
      return;
    }

    const newFieldVisit: FieldVisitOffer = {
      id: `FV${Date.now()}`,
      caseId: fieldVisitForm.caseId,
      debtorName: fieldVisitForm.debtorName,
      address: fieldVisitForm.address,
      scheduledDate: fieldVisitForm.scheduledDate,
      scheduledTime: fieldVisitForm.scheduledTime,
      visitType: fieldVisitForm.visitType,
      priority: fieldVisitForm.priority,
      expectedOutcome: fieldVisitForm.expectedOutcome,
      notes: fieldVisitForm.notes,
      status: "scheduled",
    };

    setFieldVisitOffers((prev) => [...prev, newFieldVisit]);
    setShowFieldVisitOffer(false);
    setFieldVisitForm({
      caseId: "",
      debtorName: "",
      address: "",
      scheduledDate: "",
      scheduledTime: "",
      visitType: "collection",
      priority: "medium",
      expectedOutcome: "",
      notes: "",
    });

    toast({
      title: t("message.field_visit_scheduled_title"),
      description: t("message.field_visit_scheduled_description").replace(
        "{name}",
        newFieldVisit.debtorName,
      ),
    });
  };

  const handleRemoveCase = async () => {
    
    if (
      !caseRemovalForm.caseId ||
      !caseRemovalForm.reason ||
      !caseRemovalForm.confirmRemoval
    ) {
      toast({
        title: t("message.error"),
        description: t("message.fill_required_fields_and_confirm"),
        variant: "destructive",
      });
      return;
    }

    try {
      await removeCase(caseRemovalForm.caseId, caseRemovalForm.reason);
      setShowCaseRemoval(false);
      setCaseRemovalForm({
        caseId: "",
        reason: "",
        notes: "",
        confirmRemoval: false,
      });
    } catch (error) {
      console.error("Error removing case:", error);
    }
  };

  const handleUpdateMobileSettings = (
    key: keyof MobileSettings,
    value: boolean,
  ) => {
    
    setMobileSettings((prev) => ({ ...prev, [key]: value }));
    toast({
      title: t("message.settings_updated_title"),
      description: t("message.mobile_settings_updated"),
    });
  };

  const handleEndCall = async (callId: string) => {
    try {
      await endCall(callId);
    } catch (error) {
      console.error("Error ending call:", error);
    }
  };

  // Filter calls based on search and filters
  const filteredCalls = calls.filter((call) => {
    const matchesSearch =
      call.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.debtorPhone.includes(searchTerm) ||
      call.caseId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || call.status === statusFilter;
    const matchesAgent = agentFilter === "all" || call.agent === agentFilter;
    const matchesCallType =
      callTypeFilter === "all" || call.callType === callTypeFilter;

    return matchesSearch && matchesStatus && matchesAgent && matchesCallType;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">
            {t("button.common_loading") || "Loading call data..."}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <p className="text-lg text-red-600">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("button.refresh") || "Retry"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Professional Header with Mobile Control Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t("label.call_center_dashboard")}
          </h2>
          <p className="text-gray-600">{t("label.call_center_dashboard_description")}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowMakeCall(true)}>
            <Phone className="h-4 w-4 mr-2" />
            {t("button.start_call")}
          </Button>
          <Button variant="outline" onClick={() => setShowFieldVisitOffer(true)}>
            <MapPin className="h-4 w-4 mr-2" />
            {t("button.calls_mobile_field_visit")}
          </Button>
          <Button variant="outline" onClick={() => setShowCaseRemoval(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            {t("button.calls_dialogs_remove_case_title")}
          </Button>
          <Button variant="outline" onClick={() => setShowMobileSettings(true)}>
            <Smartphone className="h-4 w-4 mr-2" />
            {t("button.calls_quick_mobile_settings")}
          </Button>
          <Button variant="outline" onClick={() => setShowPredictiveSettings(true)}>
            <Settings className="h-4 w-4 mr-2" />
            {t("button.calls_quick_predictive_settings")}
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {getProfessionalTranslation
                  ? getProfessionalTranslation("activeCalls", language)
                  : t("button.active_calls")}
              </CardTitle>
              <PhoneCall className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {metrics.activeCalls}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("button.refreshing")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {getProfessionalTranslation
                  ? getProfessionalTranslation("totalCalls", language)
                  : t("label.total_calls")}
              </CardTitle>
              <Phone className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalCalls}</div>
              <p className="text-xs text-muted-foreground">
                {t("label.dashboard_date_range_this_month")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("label.success_rate")}
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {metrics.answerRate}%
              </div>
              <p className="text-xs text-muted-foreground">
                {t("label.success_rate")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("label.average_duration")}
              </CardTitle>
              <Timer className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.floor(metrics.avgCallDuration / 60)}{t("message.m")}{" "}
                {metrics.avgCallDuration % 60}{t("label.s")}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("button.hard_collection_view_label")}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Mobile Control Status */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5 text-blue-600" />
            <span>{t("label.status_title")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${mobileSettings.autoDialEnabled ? "bg-green-500" : "bg-gray-400"}`}
              ></div>
              <span className="text-sm">{t("label.auto_dial")}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${mobileSettings.callRecordingEnabled ? "bg-green-500" : "bg-gray-400"}`}
              ></div>
              <span className="text-sm">{t("label.calls_mobile_call_recording")}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${mobileSettings.fieldVisitIntegration ? "bg-green-500" : "bg-gray-400"}`}
              ></div>
              <span className="text-sm">{t("button.field_visit")}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${mobileSettings.gpsTracking ? "bg-green-500" : "bg-gray-400"}`}
              ></div>
              <span className="text-sm">{t("label.gps_tracking")}</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Badge
                variant={
                  mobileSettings.predictiveDialerAccess
                    ? "default"
                    : "secondary"
                }
              >
                {t("label.calls_mobile_predictive_dialer")}:{" "}
                {mobileSettings.predictiveDialerAccess
                  ? t("message.active")
                  : t("label.inactive")}
              </Badge>
              <Badge
                variant={
                  mobileSettings.caseRemovalPermission
                    ? "destructive"
                    : "outline"
                }
              >
                {t("label.case_removal")}:{" "}
                {mobileSettings.caseRemovalPermission
                  ? t("label.yes")
                  : t("label.no")}
              </Badge>
            </div>
            <div className="text-sm text-gray-600">
              {t("label.last_updated")} {new Date().toLocaleTimeString()}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Field Visit Offers Summary */}
      {fieldVisitOffers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-green-600" />
              <span>{t("label.scheduled_title")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {fieldVisitOffers.slice(0, 3).map((visit) => (
                <div
                  key={visit.id}
                  className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200"
                >
                  <div>
                    <div className="font-medium">{visit.debtorName}</div>
                    <div className="text-sm text-gray-500">{visit.address}</div>
                    <div className="text-sm text-gray-500">
                      {new Date(visit.scheduledDate).toLocaleDateString()}{" "}
                      {visit.scheduledTime}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      {t(`calls.fieldVisit.types.${visit.visitType}`)}
                    </Badge>
                    <Badge
                      variant={
                        visit.priority === "urgent"
                          ? "destructive"
                          : visit.priority === "high"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {t(`calls.priority.${visit.priority}`)}
                    </Badge>
                  </div>
                </div>
              ))}
              {fieldVisitOffers.length > 3 && (
                <div className="text-center text-sm text-gray-500">
                  {t("label.and_more").replace(
                    "{count}",
                    String(fieldVisitOffers.length - 3),
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Calls */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t("button.active_calls")}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder={t("label.calls_search_placeholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("button.all")}</SelectItem>
                      <SelectItem value="active">
                        {t("message.active")}
                      </SelectItem>
                      <SelectItem value="queued">
                        {t("label.queued")}
                      </SelectItem>
                      <SelectItem value="completed">
                        {t("label.completed")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("message.debtor")}</TableHead>
                    <TableHead>{t("label.phone")}</TableHead>
                    <TableHead>{t("button.agent")}</TableHead>
                    <TableHead>{t("label.status")}</TableHead>
                    <TableHead>{t("button.duration")}</TableHead>
                    <TableHead>{t("button.actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCalls.map((call) => (
                    <TableRow key={call.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{call.debtorName}</div>
                          <div className="text-sm text-gray-500">
                            {call.caseId}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {call.debtorPhone}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <span className="text-sm">{call.agent}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            call.status === "active"
                              ? "default"
                              : call.status === "completed"
                                ? "secondary"
                                : call.status === "missed"
                                  ? "destructive"
                                  : "outline"
                          }
                        >
                          {call.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {call.duration
                          ? `${Math.floor(call.duration / 60)}:${(call.duration % 60).toString().padStart(2, "0")}`
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCall(call as PhoneCall)}
                            title={t("button.hard_collection_view_label")}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {call.debtorDetails && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleViewDebtorDetails(call as PhoneCall)
                              }
                              title={t("button.calls_mobile_debtor_details_label")}
                            >
                              <User className="h-4 w-4" />
                            </Button>
                          )}
                          {call.canScheduleFieldVisit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setFieldVisitForm((prev) => ({
                                  ...prev,
                                  caseId: call.caseId,
                                  debtorName: call.debtorName,
                                  address: call.debtorDetails?.address || "",
                                }));
                                setShowFieldVisitOffer(true);
                              }}
                              title={t("button.calls_dialogs_field_visit_title")}
                            >
                              <MapPin className="h-4 w-4" />
                            </Button>
                          )}
                          {mobileSettings.caseRemovalPermission && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setCaseRemovalForm((prev) => ({
                                  ...prev,
                                  caseId: call.caseId,
                                }));
                                setShowCaseRemoval(true);
                              }}
                              title={t("button.calls_dialogs_remove_case_title")}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                          {call.status === "active" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEndCall(call.id)}
                              title={t("button.calls_actions_end_call")}
                              className="text-red-600 hover:text-red-700"
                            >
                              <PhoneOff className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar with Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.calls_quick_title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" onClick={() => setShowMakeCall(true)}>
                <Phone className="h-4 w-4 mr-2" />
                {t("button.calls_quick_new_call")}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowFieldVisitOffer(true)}
              >
                <MapPin className="h-4 w-4 mr-2" />
                {t("button.field_visit")}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowMobileSettings(true)}
              >
                <Smartphone className="h-4 w-4 mr-2" />
                {t("button.calls_quick_mobile_settings")}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowPredictiveSettings(true)}
              >
                <Settings className="h-4 w-4 mr-2" />
                {t("button.calls_quick_predictive_settings")}
              </Button>
            </CardContent>
          </Card>

          {/* Active Agents */}
          <Card>
            <CardHeader>
              <CardTitle>{t("label.calls_agents_title")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium">
                      {t("label.dilnoza_abdullayeva")}
                    </span>
                  </div>
                  <Badge variant="outline">{t("label.ext_101")}</Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-yellow-50 rounded">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm font-medium">{t("label.bobur_rahimov")}</span>
                  </div>
                  <Badge variant="outline">{t("label.ext_102")}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* All the professional dialogs will be added here */}
      {/* Make Call Dialog */}
      <Dialog open={showMakeCall} onOpenChange={setShowMakeCall}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("button.calls_quick_new_call")}</DialogTitle>
            <DialogDescription>{t("label.calls_dialogs_new_call_description")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="phoneNumber">{t("label.phone_label")}</Label>
              <Input
                id="phoneNumber"
                value={makeCallForm.phoneNumber}
                onChange={(e) =>
                  setMakeCallForm((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
                placeholder={t("label.calls_dialogs_new_call_phone_placeholder")}
              />
            </div>
            <div>
              <Label htmlFor="debtorName">{t("label.calls_dialogs_new_call_debtor")}</Label>
              <Input
                id="debtorName"
                value={makeCallForm.debtorName}
                onChange={(e) =>
                  setMakeCallForm((prev) => ({
                    ...prev,
                    debtorName: e.target.value,
                  }))
                }
                placeholder={t("label.hard_collection_dialogs_make_call_debtor_name")}
              />
            </div>
            <div>
              <Label htmlFor="caseId">{t("label.case_id")}</Label>
              <Input
                id="caseId"
                value={makeCallForm.caseId}
                onChange={(e) =>
                  setMakeCallForm((prev) => ({
                    ...prev,
                    caseId: e.target.value,
                  }))
                }
                placeholder={t("label.calls_dialogs_new_call_case_id_placeholder")}
              />
            </div>
            <div>
              <Label htmlFor="priority">{t("label.priority")}</Label>
              <Select
                value={makeCallForm.priority}
                onValueChange={(value: any) =>
                  setMakeCallForm((prev) => ({ ...prev, priority: value }))
                }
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
              <Label htmlFor="notes">{t("label.notes")}</Label>
              <Textarea
                id="notes"
                value={makeCallForm.notes}
                onChange={(e) =>
                  setMakeCallForm((prev) => ({
                    ...prev,
                    notes: e.target.value,
                  }))
                }
                placeholder={t("label.calls_removal_form_notes")}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMakeCall(false)}>
              {t("button.cancel")}
            </Button>
            <Button onClick={handleMakeCall}>
              <Phone className="h-4 w-4 mr-2" />
              {t("button.call") || t("button.start_call")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Field Visit Offer Dialog */}
      <Dialog open={showFieldVisitOffer} onOpenChange={setShowFieldVisitOffer}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("button.calls_dialogs_field_visit_title")}</DialogTitle>
            <DialogDescription>{t("label.calls_dialogs_field_visit_description")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fieldCaseId">{t("label.calls_removal_form_case_id")}</Label>
                <Input
                  id="fieldCaseId"
                  value={fieldVisitForm.caseId}
                  onChange={(e) =>
                    setFieldVisitForm((prev) => ({
                      ...prev,
                      caseId: e.target.value,
                    }))
                  }
                  placeholder={t("label.calls_dialogs_new_call_case_id_placeholder")}
                />
              </div>
              <div>
                <Label htmlFor="fieldDebtorName">{t("label.calls_dialogs_new_call_debtor")}</Label>
                <Input
                  id="fieldDebtorName"
                  value={fieldVisitForm.debtorName}
                  onChange={(e) =>
                    setFieldVisitForm((prev) => ({
                      ...prev,
                      debtorName: e.target.value,
                    }))
                  }
                  placeholder={t("label.hard_collection_dialogs_make_call_debtor_name")}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="fieldAddress">{t("label.calls_field_visit_form_address")}</Label>
              <Input
                id="fieldAddress"
                value={fieldVisitForm.address}
                onChange={(e) =>
                  setFieldVisitForm((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                placeholder={t("label.calls_dialogs_field_visit_address_placeholder")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fieldDate">{t("label.date")}</Label>
                <Input
                  id="fieldDate"
                  type="date"
                  value={fieldVisitForm.scheduledDate}
                  onChange={(e) =>
                    setFieldVisitForm((prev) => ({
                      ...prev,
                      scheduledDate: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="fieldTime">{t("label.calls_field_visit_form_time")}</Label>
                <Input
                  id="fieldTime"
                  type="time"
                  value={fieldVisitForm.scheduledTime}
                  onChange={(e) =>
                    setFieldVisitForm((prev) => ({
                      ...prev,
                      scheduledTime: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="visitType">{t("label.calls_field_visit_form_visit_type")}</Label>
                <Select
                  value={fieldVisitForm.visitType}
                  onValueChange={(value: any) =>
                    setFieldVisitForm((prev) => ({ ...prev, visitType: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="collection">{t("label.collection")}</SelectItem>
                    <SelectItem value="asset_verification">{t("label.asset_verification")}</SelectItem>
                    <SelectItem value="negotiation">{t("label.negotiation")}</SelectItem>
                    <SelectItem value="legal_notice">{t("label.calls_field_visit_types_legal_notice")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="fieldPriority">{t("label.priority")}</Label>
                <Select
                  value={fieldVisitForm.priority}
                  onValueChange={(value: any) =>
                    setFieldVisitForm((prev) => ({ ...prev, priority: value }))
                  }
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
            </div>
            <div>
              <Label htmlFor="expectedOutcome">{t("label.expected_outcome")}</Label>
              <Input
                id="expectedOutcome"
                value={fieldVisitForm.expectedOutcome}
                onChange={(e) =>
                  setFieldVisitForm((prev) => ({
                    ...prev,
                    expectedOutcome: e.target.value,
                  }))
                }
                placeholder={t("label.calls_field_visit_form_outcome_placeholder")}
              />
            </div>
            <div>
              <Label htmlFor="fieldNotes">{t("label.notes")}</Label>
              <Textarea
                id="fieldNotes"
                value={fieldVisitForm.notes}
                onChange={(e) =>
                  setFieldVisitForm((prev) => ({
                    ...prev,
                    notes: e.target.value,
                  }))
                }
                placeholder={t("label.calls_removal_form_notes")}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFieldVisitOffer(false)}>
              {t("button.cancel")}
            </Button>
            <Button onClick={handleScheduleFieldVisit}>
              <MapPin className="h-4 w-4 mr-2" />
              {t("button.hard_collection_tabs_schedule") || t("button.calls_dialogs_field_visit_title")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Case Removal Dialog */}
      <Dialog open={showCaseRemoval} onOpenChange={setShowCaseRemoval}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("button.calls_dialogs_remove_case_title")}</DialogTitle>
            <DialogDescription>{t("label.calls_dialogs_remove_case_description")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="removalCaseId">{t("label.calls_removal_form_case_id")}</Label>
              <Input
                id="removalCaseId"
                value={caseRemovalForm.caseId}
                onChange={(e) =>
                  setCaseRemovalForm((prev) => ({
                    ...prev,
                    caseId: e.target.value,
                  }))
                }
                placeholder={t("label.calls_dialogs_new_call_case_id_placeholder")}
              />
            </div>
            <div>
              <Label htmlFor="removalReason">{t("label.calls_dialogs_remove_case_reason")}</Label>
              <Select
                value={caseRemovalForm.reason}
                onValueChange={(value) =>
                  setCaseRemovalForm((prev) => ({ ...prev, reason: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.calls_removal_form_reason_placeholder")} />
                </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid_in_full">{t("label.paid_in_full")}</SelectItem>
                    <SelectItem value="settled">{t("label.settled")}</SelectItem>
                    <SelectItem value="written_off">{t("label.written_off")}</SelectItem>
                    <SelectItem value="transferred">{t("label.transferred")}</SelectItem>
                    <SelectItem value="error">{t("message.error")}</SelectItem>
                    <SelectItem value="other">{t("label.other")}</SelectItem>
                  </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="removalNotes">{t("label.calls_removal_form_notes")}</Label>
              <Textarea
                id="removalNotes"
                value={caseRemovalForm.notes}
                onChange={(e) =>
                  setCaseRemovalForm((prev) => ({
                    ...prev,
                    notes: e.target.value,
                  }))
                }
                placeholder={t("label.calls_removal_form_notes_placeholder")}
              />
            </div>
            <div className="flex items-center space-x-2 p-4 bg-yellow-50 border border-yellow-200 rounded">
              <Checkbox
                id="confirmRemoval"
                checked={caseRemovalForm.confirmRemoval}
                onCheckedChange={(checked) =>
                  setCaseRemovalForm((prev) => ({
                    ...prev,
                    confirmRemoval: checked === true,
                  }))
                }
              />
              <Label
                htmlFor="confirmRemoval"
                className="text-sm font-medium cursor-pointer"
              >
                {t("label.confirm")}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCaseRemoval(false)}>
              {t("button.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveCase}
              disabled={!caseRemovalForm.confirmRemoval}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t("button.remove") || t("button.calls_dialogs_remove_case_title")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mobile Settings Dialog */}
      <Dialog open={showMobileSettings} onOpenChange={setShowMobileSettings}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("button.calls_quick_mobile_settings")}</DialogTitle>
            <DialogDescription>
              {t("label.calls_dialogs_mobile_settings_description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.auto_dial")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_auto_dial_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.autoDialEnabled}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("autoDialEnabled", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Mic className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.calls_mobile_call_recording")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_call_recording_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.callRecordingEnabled}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("callRecordingEnabled", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.calls_mobile_field_visit_label")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_field_visit_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.fieldVisitIntegration}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("fieldVisitIntegration", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("button.calls_mobile_debtor_details_label")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_debtor_details_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.debtorDetailsAccess}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("debtorDetailsAccess", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Trash2 className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.calls_mobile_case_removal_label")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_case_removal_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.caseRemovalPermission}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("caseRemovalPermission", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Target className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.calls_mobile_predictive_dialer")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_predictive_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.predictiveDialerAccess}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings(
                      "predictiveDialerAccess",
                      checked,
                    )
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.calls_mobile_notifications_label")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_notifications_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.mobileNotifications}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("mobileNotifications", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.gps_tracking")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_gps_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.gpsTracking}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("gpsTracking", checked)
                  }
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Mic className="h-5 w-5 text-gray-600" />
                  <div>
                    <div className="font-medium">
                      {t("label.calls_mobile_voice_to_text_label")}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.calls_mobile_voice_to_text_description")}
                    </div>
                  </div>
                </div>
                <Switch
                  checked={mobileSettings.voiceToText}
                  onCheckedChange={(checked) =>
                    handleUpdateMobileSettings("voiceToText", checked)
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowMobileSettings(false)}>
              {t("button.close") || t("button.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Debtor Details Dialog */}
      {selectedDebtorDetails && (
        <Dialog open={showDebtorDetails} onOpenChange={setShowDebtorDetails}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("button.calls_mobile_debtor_details_label")}</DialogTitle>
              <DialogDescription>
                {selectedDebtorDetails.name} - {t("label.calls_dialogs_debtor_details_description")}
              </DialogDescription>
            </DialogHeader>
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
                <TabsTrigger value="payments">{t("label.payments")}</TabsTrigger>
                <TabsTrigger value="contacts">{t("label.contacts")}</TabsTrigger>
                <TabsTrigger value="assets">{t("label.assets")}</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t("label.name")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.name}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.phone")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.phone}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.email")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.email || "N/A"}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.address")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.address || "N/A"}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.calls_debtor_labels_total_debt")}</Label>
                    <div className="font-medium text-red-600">
                      {selectedDebtorDetails.totalDebt.toLocaleString()} {t("label.so_m")}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.calls_debtor_labels_current_balance")}</Label>
                    <div className="font-medium text-orange-600">
                      {selectedDebtorDetails.currentBalance.toLocaleString()}{" "}
                      {t("label.so_m")}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.calls_debtor_labels_days_past_due")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.daysPastDue} {t("label.kun")}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.calls_debtor_labels_last_payment")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.lastPayment || "N/A"}
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.calls_debtor_labels_risk_score")}</Label>
                    <div className="font-medium">
                      <Badge
                        variant={
                          selectedDebtorDetails.riskScore > 70
                            ? "destructive"
                            : "default"
                        }
                      >
                        {selectedDebtorDetails.riskScore}/100
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label>{t("label.credit_score")}</Label>
                    <div className="font-medium">
                      {selectedDebtorDetails.creditScore || "N/A"}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="payments">
                <div className="space-y-2">
                  {selectedDebtorDetails.paymentHistory.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded"
                    >
                      <div>
                        <div className="font-medium">{payment.date}</div>
                        <div className="text-sm text-gray-500">
                          {payment.method}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {payment.amount.toLocaleString()} {t("label.so_m")}
                        </div>
                        <Badge
                          variant={
                            payment.status === "completed"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="contacts">
                <div className="space-y-2">
                  {selectedDebtorDetails.contactHistory.map((contact) => (
                    <div key={contact.id} className="p-3 bg-gray-50 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <Badge>{contact.type}</Badge>
                        <span className="text-sm text-gray-500">
                          {contact.date}
                        </span>
                      </div>
                      <div className="text-sm">
                        <div className="font-medium">{contact.outcome}</div>
                        {contact.notes && (
                          <div className="text-gray-600 mt-1">
                            {contact.notes}
                          </div>
                        )}
                        <div className="text-gray-500 mt-1">
                          {t("label.agent")} {contact.agent}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="assets">
                <div className="space-y-2">
                  {selectedDebtorDetails.assets &&
                  selectedDebtorDetails.assets.length > 0 ? (
                    selectedDebtorDetails.assets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded"
                      >
                        <div>
                          <div className="font-medium">{asset.type}</div>
                          <div className="text-sm text-gray-500">
                            {asset.description}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {asset.estimatedValue.toLocaleString()} {t("label.so_m")}
                          </div>
                          <Badge
                            variant={asset.verified ? "default" : "secondary"}
                          >
                            {asset.verified ? t("label.verified") : t("label.unverified")}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-8">{t("label.calls_assets_none")}</div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
            <DialogFooter>
              <Button onClick={() => setShowDebtorDetails(false)}>{t("button.close")}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

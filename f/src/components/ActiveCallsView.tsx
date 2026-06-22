import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Phone,
  Headphones,
  Repeat,
  Pause,
  VolumeX,
  PhoneOff,
  UserPlus,
  FileText,
  Download,
  RefreshCw,
  Filter,
  SortAsc,
  SortDesc,
  Calendar,
  Clock,
  Eye,
  EyeOff,
  MoreHorizontal,
  Loader2,
  Mic,
  MicOff,
  Radio,
  Video,
  VideoOff,
  Users,
  PhoneForwarded,
  PhoneIncoming,
  PhoneOutgoing,
  Star,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Settings,
  MapPin,
  Building,
  Activity,
  Zap,
  Shield,
  AlertCircle,
  CheckCircle,
  XCircle,
  Timer,
  Target,
  Archive,
  PlayCircle,
  StopCircle,
  SkipForward,
  Maximize,
  Minimize,
  Grid3X3,
  List,
  MonitorSpeaker,
  Volume2,
  MessageSquare,
  Bell,
  BellOff,
  UserCheck,
  Users2,
  Clock4,
  Calendar as CalendarIcon,
  Mail,
  Share2,
  ExternalLink,
  Database,
  Wrench,
  Sliders,
  Layout,
  LayoutGrid,
  LayoutList,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "../contexts/LanguageContext";

interface ActiveCall {
  id: string;
  callerId: string;
  calledNumber: string;
  agent: string;
  duration: string;
  status: string;
  startTime: string;
  callType: string;
  priority: string;
  notes?: string;
  department?: string;
  location?: string;
  recordingStatus?: "recording" | "paused" | "not-recording";
  videoEnabled?: boolean;
  transferredFrom?: string;
  callbackScheduled?: boolean;
  crmSynced?: boolean;
  qualityScore?: number;
  customerSatisfaction?: number;
  callReason?: string;
  lastActivity?: string;
  queueTime?: string;
  waitTime?: string;
  skillsRequired?: string[];
  language?: string;
  timezone?: string;
  campaignId?: string;
  leadSource?: string;
  estimatedValue?: number;
  followUpRequired?: boolean;
  isVip?: boolean;
  previousCallCount?: number;
  lastCallDate?: string;
  resolution?: string;
  holdCount?: number;
  transferCount?: number;
  isRecorded?: boolean;
  isMonitored?: boolean;
  supervisorId?: string;
  callbackNumber?: string;
  alternateContact?: string;
  callDisposition?: string;
  nextAction?: string;
  tags?: string[];
}

const ActiveCallsView: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [data, setData] = useState<ActiveCall[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedAgent, setSelectedAgent] = useState<string>("All Agents");
  const [selectedStatus, setSelectedStatus] = useState<string>("All Statuses");
  const [selectedCallType, setSelectedCallType] = useState<string>("All Types");
  const [selectedPriority, setSelectedPriority] =
    useState<string>("All Priorities");
  const [sortField, setSortField] = useState<string>("startTime");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedCalls, setSelectedCalls] = useState<string[]>([]);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  const [showAdvancedFilters, setShowAdvancedFilters] =
    useState<boolean>(false);
  const [compactView, setCompactView] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<{
    [key: string]: boolean;
  }>({});

  // Enhanced filter states
  const [selectedDepartment, setSelectedDepartment] =
    useState<string>("All Departments");
  const [selectedLocation, setSelectedLocation] =
    useState<string>("All Locations");
  const [selectedRecordingStatus, setSelectedRecordingStatus] =
    useState<string>("All Recording Status");
  const [selectedLanguage, setSelectedLanguage] =
    useState<string>("All Languages");
  const [selectedCallReason, setSelectedCallReason] =
    useState<string>("All Reasons");
  const [durationFilter, setDurationFilter] = useState<string>("All Durations");
  const [dateRange, setDateRange] = useState<string>("today");
  const [showVipOnly, setShowVipOnly] = useState<boolean>(false);
  const [showMonitoredOnly, setShowMonitoredOnly] = useState<boolean>(false);
  const [showRecordedOnly, setShowRecordedOnly] = useState<boolean>(false);
  const [qualityScoreRange, setQualityScoreRange] = useState<[number, number]>([
    0, 100,
  ]);

  // View and display options
  const [viewMode, setViewMode] = useState<"table" | "grid" | "detailed">(
    "table",
  );
  const [showStatistics, setShowStatistics] = useState<boolean>(true);
  const [showTimeline, setShowTimeline] = useState<boolean>(false);
  const [highlightPriority, setHighlightPriority] = useState<boolean>(true);
  const [showNotifications, setShowNotifications] = useState<boolean>(true);
  const [columnsVisible, setColumnsVisible] = useState<{
    [key: string]: boolean;
  }>({
    callerId: true,
    calledNumber: true,
    agent: true,
    duration: true,
    status: true,
    callType: true,
    priority: true,
    startTime: true,
    department: false,
    location: false,
    recordingStatus: false,
    qualityScore: false,
    notes: false,
    tags: false,
  });

  // Enhanced action states
  const [whisperMode, setWhisperMode] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [bargeInMode, setBargeInMode] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [conferenceMode, setConferenceMode] = useState<{
    [key: string]: boolean;
  }>({});
  const [monitoringMode, setMonitoringMode] = useState<{
    [key: string]: boolean;
  }>({});

  // Statistics and analytics
  const [statistics, setStatistics] = useState({
    totalCalls: 0,
    activeCalls: 0,
    onHoldCalls: 0,
    ringingCalls: 0,
    averageDuration: "00:00:00",
    longestCall: "00:00:00",
    shortestCall: "00:00:00",
    totalAgents: 0,
    availableAgents: 0,
    busyAgents: 0,
    callsPerHour: 0,
    averageWaitTime: "00:00:00",
    abandonRate: 0,
    transferRate: 0,
    recordingRate: 0,
    qualityScoreAverage: 0,
    vipCallsCount: 0,
    highPriorityCount: 0,
    callbacksScheduled: 0,
    crmSyncedCount: 0,
  });

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData([
          {
            id: "1",
            callerId: "+1234567890",
            calledNumber: "+19876543210",
            agent: "John Doe",
            duration: "00:05:30",
            status: "active",
            startTime: "2024-01-15 14:30:00",
            callType: "inbound",
            priority: "high",
            notes: "Customer inquiry about billing",
            department: "Customer Service",
            location: "New York",
            recordingStatus: "recording" as
              | "recording"
              | "paused"
              | "not-recording", // Explicitly cast
            videoEnabled: false,
            crmSynced: true,
            qualityScore: 85,
            customerSatisfaction: 4.2,
            callReason: "Billing Issue",
            language: "English",
            timezone: "EST",
            isVip: true,
            previousCallCount: 3,
            lastCallDate: "2024-01-10",
            holdCount: 1,
            transferCount: 0,
            isRecorded: true,
            isMonitored: true,
            supervisorId: "supervisor-1",
            tags: ["billing", "vip", "priority"],
          },
          {
            id: "2",
            callerId: "+1122334455",
            calledNumber: "+10987654321",
            agent: "Jane Smith",
            duration: "00:01:15",
            status: "ringing",
            startTime: "2024-01-15 14:35:00",
            callType: "outbound",
            priority: "medium",
            notes: "Follow-up call",
            department: "Sales",
            location: "Los Angeles",
            recordingStatus: "not-recording" as
              | "recording"
              | "paused"
              | "not-recording", // Explicitly cast
            videoEnabled: true,
            crmSynced: false,
            qualityScore: 72,
            customerSatisfaction: 3.8,
            callReason: "Sales Follow-up",
            language: "English",
            timezone: "PST",
            isVip: false,
            previousCallCount: 1,
            lastCallDate: "2024-01-12",
            holdCount: 0,
            transferCount: 0,
            isRecorded: false,
            isMonitored: false,
            campaignId: "summer-promo-2024",
            leadSource: "Website",
            estimatedValue: 1200,
            tags: ["sales", "follow-up", "lead"],
          },
          {
            id: "3",
            callerId: "+1555123456",
            calledNumber: "+1555987654",
            agent: "John Doe",
            duration: "00:02:40",
            status: "on-hold",
            startTime: "2024-01-15 14:32:00",
            callType: "inbound",
            priority: "low",
            department: "Technical Support",
            location: "Chicago",
            recordingStatus: "paused" as
              | "recording"
              | "paused"
              | "not-recording", // Explicitly cast
            videoEnabled: false,
            crmSynced: true,
            qualityScore: 91,
            customerSatisfaction: 4.7,
            callReason: "Technical Issue",
            language: "English",
            timezone: "CST",
            isVip: false,
            previousCallCount: 0,
            holdCount: 2,
            transferCount: 1,
            isRecorded: true,
            isMonitored: false,
            transferredFrom: "Level 1 Support",
            skillsRequired: ["Technical", "Database"],
            tags: ["technical", "new-customer", "complex"],
          },
          {
            id: "4",
            callerId: "+1777888999",
            calledNumber: "+1333222111",
            agent: "Alice Brown",
            duration: "00:00:45",
            status: "active",
            startTime: "2024-01-15 14:36:00",
            callType: "outbound",
            priority: "high",
            notes: "Sales call - hot lead",
            department: "Sales",
            location: "Miami",
            recordingStatus: "recording" as
              | "recording"
              | "paused"
              | "not-recording", // Explicitly cast
            videoEnabled: true,
            crmSynced: true,
            qualityScore: 96,
            customerSatisfaction: 4.9,
            callReason: "Sales Call",
            language: "Spanish",
            timezone: "EST",
            isVip: true,
            previousCallCount: 5,
            lastCallDate: "2024-01-14",
            holdCount: 0,
            transferCount: 0,
            isRecorded: true,
            isMonitored: true,
            supervisorId: "supervisor-2",
            campaignId: "enterprise-sales-2024",
            leadSource: "Referral",
            estimatedValue: 50000,
            followUpRequired: true,
            callbackScheduled: true,
            callbackNumber: "+1777888999",
            tags: ["sales", "hot-lead", "enterprise", "vip"],
          },
          {
            id: "5",
            callerId: "+1999777666",
            calledNumber: "+1444555333",
            agent: "Bob Wilson",
            duration: "00:07:22",
            status: "active",
            startTime: "2024-01-15 14:28:00",
            callType: "inbound",
            priority: "medium",
            notes: "Account verification process",
            department: "Security",
            location: "Houston",
            recordingStatus: "recording" as
              | "recording"
              | "paused"
              | "not-recording", // Explicitly cast
            videoEnabled: false,
            crmSynced: true,
            qualityScore: 88,
            customerSatisfaction: 4.1,
            callReason: "Account Security",
            language: "English",
            timezone: "CST",
            isVip: false,
            previousCallCount: 2,
            lastCallDate: "2024-01-08",
            holdCount: 1,
            transferCount: 0,
            isRecorded: true,
            isMonitored: true,
            supervisorId: "supervisor-3",
            skillsRequired: ["Security", "Compliance"],
            tags: ["security", "verification", "compliance"],
          },
          {
            id: "6",
            callerId: "+1888444222",
            calledNumber: "+1111999888",
            agent: "Carol Davis",
            duration: "00:03:15",
            status: "ringing",
            startTime: "2024-01-15 14:33:00",
            callType: "outbound",
            priority: "low",
            notes: "Callback scheduled appointment",
            department: "Customer Service",
            location: "Phoenix",
            recordingStatus: "not-recording" as
              | "recording"
              | "paused"
              | "not-recording", // Explicitly cast
            videoEnabled: false,
            crmSynced: false,
            qualityScore: 0,
            customerSatisfaction: 0,
            callReason: "Callback",
            language: "English",
            timezone: "MST",
            isVip: false,
            previousCallCount: 1,
            lastCallDate: "2024-01-13",
            holdCount: 0,
            transferCount: 0,
            isRecorded: false,
            isMonitored: false,
            callbackScheduled: true,
            callbackNumber: "+1888444222",
            tags: ["callback", "scheduled", "appointment"],
          },
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_active_calls_data"));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchData();
      }, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const fetchData = async () => {
    
    try {
      setLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      // Generate enhanced mock data with calculated statistics
      const mockData = [
        {
          id: "1",
          callerId: "+1234567890",
          calledNumber: "+19876543210",
          agent: "John Doe",
          duration: "00:05:30",
          status: "active",
          startTime: "2024-01-15 14:30:00",
          callType: "inbound",
          priority: "high",
          notes: "Customer inquiry about billing",
          department: "Customer Service",
          location: "New York",
          recordingStatus: "recording" as
            | "recording"
            | "paused"
            | "not-recording", // Explicitly cast
          videoEnabled: false,
          crmSynced: true,
          qualityScore: 85,
          customerSatisfaction: 4.2,
          callReason: "Billing Issue",
          language: "English",
          timezone: "EST",
          isVip: true,
          previousCallCount: 3,
          lastCallDate: "2024-01-10",
          holdCount: 1,
          transferCount: 0,
          isRecorded: true,
          isMonitored: true,
          supervisorId: "supervisor-1",
          tags: ["billing", "vip", "priority"],
        },
        {
          id: "2",
          callerId: "+1122334455",
          calledNumber: "+10987654321",
          agent: "Jane Smith",
          duration: "00:01:15",
          status: "ringing",
          startTime: "2024-01-15 14:35:00",
          callType: "outbound",
          priority: "medium",
          notes: "Follow-up call",
          department: "Sales",
          location: "Los Angeles",
          recordingStatus: "not-recording" as
            | "recording"
            | "paused"
            | "not-recording", // Explicitly cast
          videoEnabled: true,
          crmSynced: false,
          qualityScore: 72,
          customerSatisfaction: 3.8,
          callReason: "Sales Follow-up",
          language: "English",
          timezone: "PST",
          isVip: false,
          previousCallCount: 1,
          lastCallDate: "2024-01-12",
          holdCount: 0,
          transferCount: 0,
          isRecorded: false,
          isMonitored: false,
          campaignId: "summer-promo-2024",
          leadSource: "Website",
          estimatedValue: 1200,
          tags: ["sales", "follow-up", "lead"],
        },
        {
          id: "3",
          callerId: "+1555123456",
          calledNumber: "+1555987654",
          agent: "John Doe",
          duration: "00:02:40",
          status: "on-hold",
          startTime: "2024-01-15 14:32:00",
          callType: "inbound",
          priority: "low",
          department: "Technical Support",
          location: "Chicago",
          recordingStatus: "paused" as "recording" | "paused" | "not-recording", // Explicitly cast
          videoEnabled: false,
          crmSynced: true,
          qualityScore: 91,
          customerSatisfaction: 4.7,
          callReason: "Technical Issue",
          language: "English",
          timezone: "CST",
          isVip: false,
          previousCallCount: 0,
          holdCount: 2,
          transferCount: 1,
          isRecorded: true,
          isMonitored: false,
          transferredFrom: "Level 1 Support",
          skillsRequired: ["Technical", "Database"],
          tags: ["technical", "new-customer", "complex"],
        },
        {
          id: "4",
          callerId: "+1777888999",
          calledNumber: "+1333222111",
          agent: "Alice Brown",
          duration: "00:00:45",
          status: "active",
          startTime: "2024-01-15 14:36:00",
          callType: "outbound",
          priority: "high",
          notes: "Sales call - hot lead",
          department: "Sales",
          location: "Miami",
          recordingStatus: "recording" as
            | "recording"
            | "paused"
            | "not-recording", // Explicitly cast
          videoEnabled: true,
          crmSynced: true,
          qualityScore: 96,
          customerSatisfaction: 4.9,
          callReason: "Sales Call",
          language: "Spanish",
          timezone: "EST",
          isVip: true,
          previousCallCount: 5,
          lastCallDate: "2024-01-14",
          holdCount: 0,
          transferCount: 0,
          isRecorded: true,
          isMonitored: true,
          supervisorId: "supervisor-2",
          campaignId: "enterprise-sales-2024",
          leadSource: "Referral",
          estimatedValue: 50000,
          followUpRequired: true,
          callbackScheduled: true,
          callbackNumber: "+1777888999",
          tags: ["sales", "hot-lead", "enterprise", "vip"],
        },
        {
          id: "5",
          callerId: "+1999777666",
          calledNumber: "+1444555333",
          agent: "Bob Wilson",
          duration: "00:07:22",
          status: "active",
          startTime: "2024-01-15 14:28:00",
          callType: "inbound",
          priority: "medium",
          notes: "Account verification process",
          department: "Security",
          location: "Houston",
          recordingStatus: "recording" as
            | "recording"
            | "paused"
            | "not-recording", // Explicitly cast
          videoEnabled: false,
          crmSynced: true,
          qualityScore: 88,
          customerSatisfaction: 4.1,
          callReason: "Account Security",
          language: "English",
          timezone: "CST",
          isVip: false,
          previousCallCount: 2,
          lastCallDate: "2024-01-08",
          holdCount: 1,
          transferCount: 0,
          isRecorded: true,
          isMonitored: true,
          supervisorId: "supervisor-3",
          skillsRequired: ["Security", "Compliance"],
          tags: ["security", "verification", "compliance"],
        },
        {
          id: "6",
          callerId: "+1888444222",
          calledNumber: "+1111999888",
          agent: "Carol Davis",
          duration: "00:03:15",
          status: "ringing",
          startTime: "2024-01-15 14:33:00",
          callType: "outbound",
          priority: "low",
          notes: "Callback scheduled appointment",
          department: "Customer Service",
          location: "Phoenix",
          recordingStatus: "not-recording" as
            | "recording"
            | "paused"
            | "not-recording", // Explicitly cast
          videoEnabled: false,
          crmSynced: false,
          qualityScore: 0,
          customerSatisfaction: 0,
          callReason: "Callback",
          language: "English",
          timezone: "MST",
          isVip: false,
          previousCallCount: 1,
          lastCallDate: "2024-01-13",
          holdCount: 0,
          transferCount: 0,
          isRecorded: false,
          isMonitored: false,
          callbackScheduled: true,
          callbackNumber: "+1888444222",
          tags: ["callback", "scheduled", "appointment"],
        },
      ];

      setData(mockData);

      // Calculate statistics
      const stats = {
        totalCalls: mockData.length,
        activeCalls: mockData.filter((call) => call.status === "active").length,
        onHoldCalls: mockData.filter((call) => call.status === "on-hold")
          .length,
        ringingCalls: mockData.filter((call) => call.status === "ringing")
          .length,
        averageDuration: "00:03:21",
        longestCall: "00:07:22",
        shortestCall: "00:00:45",
        totalAgents: [...new Set(mockData.map((call) => call.agent))].length,
        availableAgents: 8,
        busyAgents: [...new Set(mockData.map((call) => call.agent))].length,
        callsPerHour: 24,
        averageWaitTime: "00:01:45",
        abandonRate: 5.2,
        transferRate: 12.5,
        recordingRate: 75.0,
        qualityScoreAverage:
          mockData.reduce((sum, call) => sum + (call.qualityScore || 0), 0) /
          mockData.filter((call) => call.qualityScore).length,
        vipCallsCount: mockData.filter((call) => call.isVip).length,
        highPriorityCount: mockData.filter((call) => call.priority === "high")
          .length,
        callbacksScheduled: mockData.filter((call) => call.callbackScheduled)
          .length,
        crmSyncedCount: mockData.filter((call) => call.crmSynced).length,
      };

      setStatistics(stats);
    } catch (err) {
      setError(t("message.failed_to_fetch_active_calls_data"));
    } finally {
      setLoading(false);
    }
  };
  const filteredData = data.filter((call) => {
    
    const matchesSearch =
      searchTerm === "" ||
      call.callerId.includes(searchTerm) ||
      call.calledNumber.includes(searchTerm) ||
      call.agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (call.notes &&
        call.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (call.department &&
        call.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (call.location &&
        call.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (call.callReason &&
        call.callReason.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (call.tags &&
        call.tags.some((tag) =>
          tag.toLowerCase().includes(searchTerm.toLowerCase()),
        ));

    const matchesAgent =
      selectedAgent === "All Agents" || call.agent === selectedAgent;
    const matchesStatus =
      selectedStatus === "All Statuses" || call.status === selectedStatus;
    const matchesCallType =
      selectedCallType === "All Types" || call.callType === selectedCallType;
    const matchesPriority =
      selectedPriority === "All Priorities" ||
      call.priority === selectedPriority;

    // Enhanced filters
    const matchesDepartment =
      selectedDepartment === "All Departments" ||
      call.department === selectedDepartment;
    const matchesLocation =
      selectedLocation === "All Locations" ||
      call.location === selectedLocation;
    const matchesRecordingStatus =
      selectedRecordingStatus === "All Recording Status" ||
      call.recordingStatus === selectedRecordingStatus;
    const matchesLanguage =
      selectedLanguage === "All Languages" ||
      call.language === selectedLanguage;
    const matchesCallReason =
      selectedCallReason === "All Reasons" ||
      call.callReason === selectedCallReason;

    // Duration filter
    const matchesDuration =
      durationFilter === "All Durations" ||
      (() => {
        
        const duration = call.duration;
        const [minutes, seconds] = duration.split(":").slice(1).map(Number);
        const totalSeconds = minutes * 60 + seconds;

        switch (durationFilter) {
          case "Short (< 2 min)":
            return totalSeconds < 120;
          case "Medium (2-5 min)":
            return totalSeconds >= 120 && totalSeconds <= 300;
          case "Long (> 5 min)":
            return totalSeconds > 300;
          default:
            return true;
        }
      })();

    // Special filters
    const matchesVip = !showVipOnly || call.isVip;
    const matchesMonitored = !showMonitoredOnly || call.isMonitored;
    const matchesRecorded = !showRecordedOnly || call.isRecorded;

    // Quality score filter
    const matchesQualityScore =
      !call.qualityScore ||
      (call.qualityScore >= qualityScoreRange[0] &&
        call.qualityScore <= qualityScoreRange[1]);

    return (
      matchesSearch &&
      matchesAgent &&
      matchesStatus &&
      matchesCallType &&
      matchesPriority &&
      matchesDepartment &&
      matchesLocation &&
      matchesRecordingStatus &&
      matchesLanguage &&
      matchesCallReason &&
      matchesDuration &&
      matchesVip &&
      matchesMonitored &&
      matchesRecorded &&
      matchesQualityScore
    );
  });

  // Sort filtered data
  const sortedData = [...filteredData].sort((a, b) => {
    let aValue = a[sortField as keyof ActiveCall];
    let bValue = b[sortField as keyof ActiveCall];

    if (sortField === "startTime") {
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    }

    // Handle undefined values
    if (aValue === undefined && bValue === undefined) return 0;
    if (aValue === undefined) return sortDirection === "asc" ? -1 : 1;
    if (bValue === undefined) return sortDirection === "asc" ? 1 : -1;

    // Ensure values are comparable (e.g., numbers or strings)
    const comparableA =
      typeof aValue === "string" ? aValue.toLowerCase() : aValue;
    const comparableB =
      typeof bValue === "string" ? bValue.toLowerCase() : bValue;

    if (comparableA < comparableB) return sortDirection === "asc" ? -1 : 1;
    if (comparableA > comparableB) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectCall = (callId: string) => {
    setSelectedCalls((prev) =>
      prev.includes(callId)
        ? prev.filter((id) => id !== callId)
        : [...prev, callId],
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCalls(sortedData.map((call) => call.id));
    } else {
      setSelectedCalls([]);
    }
  };
  const handleBulkAction = async (action: string) => {
    
    if (selectedCalls.length === 0) {
      toast({
        title: t("message.no_calls_selected"),
        description: t("message.please_select_calls_to_perform_bulk_actions"),
        variant: "destructive",
      });
      return;
    }

    setActionLoading((prev) => ({ ...prev, [`bulk_${action}`]: true }));

    try {
      // Simulate API call for bulk action
      await new Promise((resolve) => setTimeout(resolve, 1500));

      let message = "";
      switch (action) {
        case "transfer":
          message = `Successfully transferred ${selectedCalls.length} calls`;
          break;
        case "end":
          message = `Successfully ended ${selectedCalls.length} calls`;
          break;
        case "notes":
          message = `Notes added to ${selectedCalls.length} calls`;
          break;
        case "hold":
          message = `Successfully put ${selectedCalls.length} calls on hold`;
          break;
        case "record":
          message = `Recording started for ${selectedCalls.length} calls`;
          break;
        case "stop-record":
          message = `Recording stopped for ${selectedCalls.length} calls`;
          break;
        case "mute":
          message = `Successfully muted ${selectedCalls.length} calls`;
          break;
        case "unmute":
          message = `Successfully unmuted ${selectedCalls.length} calls`;
          break;
        case "priority-high":
          message = `Priority set to HIGH for ${selectedCalls.length} calls`;
          break;
        case "priority-medium":
          message = `Priority set to MEDIUM for ${selectedCalls.length} calls`;
          break;
        case "priority-low":
          message = `Priority set to LOW for ${selectedCalls.length} calls`;
          break;
        case "schedule-callback":
          message = `Callbacks scheduled for ${selectedCalls.length} calls`;
          break;
        case "sync-crm":
          message = `CRM sync initiated for ${selectedCalls.length} calls`;
          break;
        case "assign-department":
          message = `Department assigned to ${selectedCalls.length} calls`;
          break;
        case "export-selected":
          message = `Selected ${selectedCalls.length} calls exported successfully`;
          break;
        case "tag":
          message = `Tags added to ${selectedCalls.length} calls`;
          break;
        case "quality-review":
          message = `Quality review flagged for ${selectedCalls.length} calls`;
          break;
        case "monitor":
          message = `Monitoring enabled for ${selectedCalls.length} calls`;
          break;
        case "stop-monitor":
          message = `Monitoring disabled for ${selectedCalls.length} calls`;
          break;
        default:
          message = `Action ${action} completed for ${selectedCalls.length} calls`;
      }

      toast({
        title: t("message.bulk_action_completed"),
        description: message,
      });

      setSelectedCalls([]);
      // Refresh data after bulk action
      fetchData();
    } catch (error) {
      toast({
        title: t("message.bulk_action_failed"),
        description: `Failed to ${action} selected calls. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, [`bulk_${action}`]: false }));
    }
  };

  const handleExportData = () => {
    
    const csvContent = [
      [
        "Caller ID",
        "Called Number",
        "Agent",
        "Duration",
        "Status",
        "Start Time",
        "Call Type",
        "Priority",
        "Notes",
      ],
      ...sortedData.map((call) => [
        call.callerId,
        call.calledNumber,
        call.agent,
        call.duration,
        call.status,
        call.startTime,
        call.callType,
        call.priority,
        call.notes || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `active-calls-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };
  const handleCallAction = async (callId: string, action: string) => {
    
    setActionLoading((prev) => ({ ...prev, [`${callId}_${action}`]: true }));

    try {
      // Simulate API call for individual call action
      await new Promise((resolve) => setTimeout(resolve, 1000));

      let message = "";
      switch (action) {
        case "listen":
          message = `Now listening to call ${callId}`;
          break;
        case "transfer":
          message = `Call ${callId} transferred successfully`;
          break;
        case "hold":
          message = `Call ${callId} put on hold`;
          break;
        case "resume":
          message = `Call ${callId} resumed successfully`;
          break;
        case "end":
          message = `Call ${callId} ended successfully`;
          break;
        case "notes":
          message = `Notes added to call ${callId}`;
          break;
        case "record":
          message = `Recording started for call ${callId}`;
          break;
        case "stop-record":
          message = `Recording stopped for call ${callId}`;
          break;
        case "pause-record":
          message = `Recording paused for call ${callId}`;
          break;
        case "mute":
          message = `Call ${callId} muted successfully`;
          break;
        case "unmute":
          message = `Call ${callId} unmuted successfully`;
          break;
        case "whisper":
          message = `Whisper mode enabled for call ${callId}`;
          break;
        case "barge-in":
          message = `Barge-in mode enabled for call ${callId}`;
          break;
        case "conference":
          message = `Conference call initiated for call ${callId}`;
          break;
        case "video-on":
          message = `Video enabled for call ${callId}`;
          break;
        case "video-off":
          message = `Video disabled for call ${callId}`;
          break;
        case "callback":
          message = `Callback scheduled for call ${callId}`;
          break;
        case "crm-sync":
          message = `CRM sync completed for call ${callId}`;
          break;
        case "quality-score":
          message = `Quality score updated for call ${callId}`;
          break;
        case "escalate":
          message = `Call ${callId} escalated to supervisor`;
          break;
        case "customer-info":
          message = `Customer info displayed for call ${callId}`;
          break;
        case "call-history":
          message = `Call history displayed for call ${callId}`;
          break;
        case "send-sms":
          message = `SMS sent to caller ${callId}`;
          break;
        case "send-email":
          message = `Email sent to caller ${callId}`;
          break;
        case "add-tag":
          message = `Tag added to call ${callId}`;
          break;
        case "priority-high":
          message = `Priority set to HIGH for call ${callId}`;
          break;
        case "priority-medium":
          message = `Priority set to MEDIUM for call ${callId}`;
          break;
        case "priority-low":
          message = `Priority set to LOW for call ${callId}`;
          break;
        case "monitor":
          message = `Monitoring enabled for call ${callId}`;
          break;
        case "stop-monitor":
          message = `Monitoring disabled for call ${callId}`;
          break;
        case "screen-share":
          message = `Screen sharing initiated for call ${callId}`;
          break;
        case "file-share":
          message = `File sharing enabled for call ${callId}`;
          break;
        case "external-transfer":
          message = `External transfer initiated for call ${callId}`;
          break;
        case "warm-transfer":
          message = `Warm transfer initiated for call ${callId}`;
          break;
        case "cold-transfer":
          message = `Cold transfer initiated for call ${callId}`;
          break;
        case "park":
          message = `Call ${callId} parked successfully`;
          break;
        case "unpark":
          message = `Call ${callId} unparked successfully`;
          break;
        default:
          message = `Action ${action} completed for call ${callId}`;
      }

      toast({
        title: t("message.call_action_completed"),
        description: message,
      });

      // Refresh data after action
      fetchData();
    } catch (error) {
      toast({
        title: t("message.call_action_failed"),
        description: `Failed to ${action} call ${callId}. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setActionLoading((prev) => ({ ...prev, [`${callId}_${action}`]: false }));
    }
  };
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold">{t("label.all_active_calls")}</h1>
          <p className="text-gray-600">
            {t("label.monitor_all_ongoing_call_sessions_across_the_team")}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
            <Label htmlFor="auto-refresh" className="text-sm">
              {t("label.auto_refresh")}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="show-statistics"
              checked={showStatistics}
              onCheckedChange={setShowStatistics}
            />
            <Label htmlFor="show-statistics" className="text-sm">
              {t("label.statistics")}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="show-notifications"
              checked={showNotifications}
              onCheckedChange={setShowNotifications}
            />
            <Label htmlFor="show-notifications" className="text-sm">
              {t("label.notifications")}
            </Label>
          </div>
          <Select
            onValueChange={(value) =>
              setViewMode(value as "table" | "grid" | "detailed")
            }
            value={viewMode}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="table">
                <div className="flex items-center">
                  <LayoutList className="h-4 w-4 mr-2" />
                  {t("label.table")}
                </div>
              </SelectItem>
              <SelectItem value="grid">
                <div className="flex items-center">
                  <LayoutGrid className="h-4 w-4 mr-2" />
                  {t("button.grid")}
                </div>
              </SelectItem>
              <SelectItem value="detailed">
                <div className="flex items-center">
                  <Layout className="h-4 w-4 mr-2" />
                  {t("label.detailed")}
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchData()}
            disabled={loading}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            {t("button.refresh")}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            {t("button.export_csv")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowTimeline(!showTimeline)}
          >
            <Clock4 className="h-4 w-4 mr-2" />
            {t("button.timeline")}
          </Button>
        </div>
      </div>

      {/* Statistics Dashboard */}
      {showStatistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.total_calls")}</p>
                <p className="text-2xl font-bold text-blue-600">
                  {statistics.totalCalls}
                </p>
              </div>
              <Phone className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {t("button.active_calls")}
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {statistics.activeCalls}
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.on_hold")}</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {statistics.onHoldCalls}
                </p>
              </div>
              <Pause className="h-8 w-8 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.ringing")}</p>
                <p className="text-2xl font-bold text-purple-600">
                  {statistics.ringingCalls}
                </p>
              </div>
              <Bell className="h-8 w-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.vip_calls")}</p>
                <p className="text-2xl font-bold text-red-600">
                  {statistics.vipCallsCount}
                </p>
              </div>
              <Star className="h-8 w-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.avg_quality")}</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {statistics.qualityScoreAverage.toFixed(1)}
                </p>
              </div>
              <Target className="h-8 w-8 text-indigo-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-cyan-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.busy_agents")}</p>
                <p className="text-2xl font-bold text-cyan-600">
                  {statistics.busyAgents}
                </p>
              </div>
              <Users className="h-8 w-8 text-cyan-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {t("label.recording_rate")}
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {statistics.recordingRate.toFixed(1)}%
                </p>
              </div>
              <Radio className="h-8 w-8 text-orange-500" />
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {t("label.active_calls")}{sortedData.length})
          </h2>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <Switch
                id="compact-view"
                checked={compactView}
                onCheckedChange={setCompactView}
              />
              <Label htmlFor="compact-view" className="text-sm">
                {t("label.compact_view")}
              </Label>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              {showAdvancedFilters ? "Hide" : "Show"} {t("button.filters")}
            </Button>
          </div>
        </div>
        {/* Search and Basic Filters */}
        <div className="flex items-center space-x-4 mb-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder={t("label.search_by_caller_id_called_number_agent_or_notes")}
              className="pl-10 pr-4 py-2 border rounded-md w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select onValueChange={setSelectedAgent} value={selectedAgent}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder={t("label.all_agents")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Agents">{t("label.all_agents")}</SelectItem>
              <SelectItem value="John Doe">{t("label.john_doe")}</SelectItem>
              <SelectItem value="Jane Smith">{t("label.jane_smith")}</SelectItem>
              <SelectItem value="Alice Brown">{t("label.alice_brown")}</SelectItem>
            </SelectContent>
          </Select>
          <Select onValueChange={setSelectedStatus} value={selectedStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder={t("label.label_all_statuses")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Statuses">{t("label.label_all_statuses")}</SelectItem>
              <SelectItem value="active">{t("label.active")}</SelectItem>
              <SelectItem value="ringing">{t("label.ringing")}</SelectItem>
              <SelectItem value="on-hold">{t("label.on_hold")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="space-y-4 mb-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <Select
                onValueChange={setSelectedCallType}
                value={selectedCallType}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.all_types")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Types">{t("label.all_types")}</SelectItem>
                  <SelectItem value="inbound">{t("label.inbound")}</SelectItem>
                  <SelectItem value="outbound">{t("label.outbound")}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                onValueChange={setSelectedPriority}
                value={selectedPriority}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.all_priorities")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Priorities">{t("label.all_priorities")}</SelectItem>
                  <SelectItem value="high">{t("label.high")}</SelectItem>
                  <SelectItem value="medium">{t("label.medium")}</SelectItem>
                  <SelectItem value="low">{t("label.low")}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                onValueChange={setSelectedDepartment}
                value={selectedDepartment}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.all_departments")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Departments">
                    {t("label.all_departments")}
                  </SelectItem>
                  <SelectItem value="Sales">{t("label.sales")}</SelectItem>
                  <SelectItem value="Customer Service">
                    {t("label.customer_service")}
                  </SelectItem>
                  <SelectItem value="Technical Support">
                    {t("label.technical_support")}
                  </SelectItem>
                  <SelectItem value="Security">{t("button.security")}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                onValueChange={setSelectedLocation}
                value={selectedLocation}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.all_locations")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Locations">{t("label.all_locations")}</SelectItem>
                  <SelectItem value="New York">{t("label.new_york")}</SelectItem>
                  <SelectItem value="Los Angeles">{t("label.los_angeles")}</SelectItem>
                  <SelectItem value="Chicago">{t("label.chicago")}</SelectItem>
                  <SelectItem value="Miami">{t("label.miami")}</SelectItem>
                  <SelectItem value="Houston">{t("label.houston")}</SelectItem>
                  <SelectItem value="Phoenix">{t("label.phoenix")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-4">
              <Select
                onValueChange={setSelectedRecordingStatus}
                value={selectedRecordingStatus}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.recording_status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Recording Status">
                    {t("label.all_recording")}
                  </SelectItem>
                  <SelectItem value="recording">{t("label.recording")}</SelectItem>
                  <SelectItem value="paused">{t("label.paused")}</SelectItem>
                  <SelectItem value="not-recording">{t("label.not_recording")}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                onValueChange={setSelectedLanguage}
                value={selectedLanguage}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.all_languages")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Languages">{t("label.all_languages")}</SelectItem>
                  <SelectItem value="English">{t("label.english")}</SelectItem>
                  <SelectItem value="Spanish">{t("label.uz_uz")}</SelectItem>
                  <SelectItem value="French">{t("label.ru_ru")}</SelectItem>
                </SelectContent>
              </Select>
              <Select
                onValueChange={setSelectedCallReason}
                value={selectedCallReason}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("label.call_reason")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Reasons">{t("label.all_reasons")}</SelectItem>
                  <SelectItem value="Sales Call">{t("label.sales_call")}</SelectItem>
                  <SelectItem value="Billing Issue">{t("label.billing_issue")}</SelectItem>
                  <SelectItem value="Technical Issue">
                    {t("label.technical_issue")}
                  </SelectItem>
                  <SelectItem value="Account Security">
                    {t("label.account_security")}
                  </SelectItem>
                  <SelectItem value="Callback">{t("label.callback")}</SelectItem>
                  <SelectItem value="Sales Follow-up">
                    {t("label.sales_follow_up")}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select onValueChange={setDurationFilter} value={durationFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder={t("button.duration")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Durations">{t("label.all_durations")}</SelectItem>
                  <SelectItem value="Short (< 2 min)">
                    {t("label.short_andlt_2_min")}
                  </SelectItem>
                  <SelectItem value="Medium (2-5 min)">
                    {t("label.medium_2_5_min")}
                  </SelectItem>
                  <SelectItem value="Long (> 5 min)">
                    {t("label.long_andgt_5_min")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="vip-only"
                  checked={showVipOnly}
                  onCheckedChange={(checked: boolean) =>
                    setShowVipOnly(checked)
                  }
                />
                <Label htmlFor="vip-only" className="text-sm">
                  {t("label.vip_only")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="monitored-only"
                  checked={showMonitoredOnly}
                  onCheckedChange={(checked: boolean) =>
                    setShowMonitoredOnly(checked)
                  }
                />
                <Label htmlFor="monitored-only" className="text-sm">
                  {t("label.monitored_only")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="recorded-only"
                  checked={showRecordedOnly}
                  onCheckedChange={(checked: boolean) =>
                    setShowRecordedOnly(checked)
                  }
                />
                <Label htmlFor="recorded-only" className="text-sm">
                  {t("label.recorded_only")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="highlight-priority"
                  checked={highlightPriority}
                  onCheckedChange={(checked: boolean) =>
                    setHighlightPriority(checked)
                  }
                />
                <Label htmlFor="highlight-priority" className="text-sm">
                  {t("label.highlight_priority")}
                </Label>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  
                  setSearchTerm("");
                  setSelectedAgent("All Agents");
                  setSelectedStatus("All Statuses");
                  setSelectedCallType("All Types");
                  setSelectedPriority("All Priorities");
                  setSelectedDepartment("All Departments");
                  setSelectedLocation("All Locations");
                  setSelectedRecordingStatus("All Recording Status");
                  setSelectedLanguage("All Languages");
                  setSelectedCallReason("All Reasons");
                  setDurationFilter("All Durations");
                  setShowVipOnly(false);
                  setShowMonitoredOnly(false);
                  setShowRecordedOnly(false);
                  setQualityScoreRange([0, 100]);
                }}
              >
                {t("button.clear_all_filters")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  
                  // Save current filter preset
                  toast({
                    title: t("button.filter_preset_saved"),
                    description: t("button.current_filter_configuration_has_been_saved"),
                  });
                }}
              >
                <Settings className="h-4 w-4 mr-2" />
                {t("button.save_preset")}
              </Button>
            </div>
          </div>
        )}
        {/* Bulk Actions */}
        {selectedCalls.length > 0 && (
          <div className="flex items-center space-x-2 mb-4 p-3 bg-blue-50 rounded-lg">
            <span className="text-sm font-medium">
              {selectedCalls.length} {t("label.calls_selected")}
            </span>{" "}
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkAction("transfer")}
              disabled={actionLoading.bulk_transfer}
            >
              {actionLoading.bulk_transfer ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4 mr-1" />
              )}
              {actionLoading.bulk_transfer ? "Transferring..." : "Transfer"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkAction("end")}
              disabled={actionLoading.bulk_end}
            >
              {actionLoading.bulk_end ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <PhoneOff className="h-4 w-4 mr-1" />
              )}
              {actionLoading.bulk_end ? "Ending..." : "End Calls"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkAction("notes")}
              disabled={actionLoading.bulk_notes}
            >
              {actionLoading.bulk_notes ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <FileText className="h-4 w-4 mr-1" />
              )}
              {actionLoading.bulk_notes ? "Adding..." : "Add Notes"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedCalls([])}
            >
              {t("button.clear_selection")}
            </Button>
          </div>
        )}{" "}
        {loading && <p>{t("label.loading_active_calls")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {!loading && !error && sortedData.length === 0 && (
          <p>{t("label.no_active_calls_found")}</p>
        )}
        {!loading && !error && sortedData.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedCalls.length === sortedData.length}
                    onCheckedChange={(checked: boolean) =>
                      handleSelectAll(checked)
                    }
                  />
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort("callerId")}
                >
                  <div className="flex items-center">
                    {t("label.caller_id")}
                    {sortField === "callerId" &&
                      (sortDirection === "asc" ? (
                        <SortAsc className="ml-1 h-4 w-4" />
                      ) : (
                        <SortDesc className="ml-1 h-4 w-4" />
                      ))}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort("calledNumber")}
                >
                  <div className="flex items-center">
                    {t("label.called_number")}
                    {sortField === "calledNumber" &&
                      (sortDirection === "asc" ? (
                        <SortAsc className="ml-1 h-4 w-4" />
                      ) : (
                        <SortDesc className="ml-1 h-4 w-4" />
                      ))}
                  </div>
                </TableHead>
                <TableHead
                  className={`cursor-pointer hover:bg-gray-50 ${compactView ? "hidden" : "hidden md:table-cell"}`}
                  onClick={() => handleSort("agent")}
                >
                  <div className="flex items-center">
                    {t("button.agent")}
                    {sortField === "agent" &&
                      (sortDirection === "asc" ? (
                        <SortAsc className="ml-1 h-4 w-4" />
                      ) : (
                        <SortDesc className="ml-1 h-4 w-4" />
                      ))}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort("duration")}
                >
                  <div className="flex items-center">
                    {t("button.duration")}
                    {sortField === "duration" &&
                      (sortDirection === "asc" ? (
                        <SortAsc className="ml-1 h-4 w-4" />
                      ) : (
                        <SortDesc className="ml-1 h-4 w-4" />
                      ))}
                  </div>
                </TableHead>
                <TableHead
                  className={`cursor-pointer hover:bg-gray-50 ${compactView ? "hidden" : "hidden md:table-cell"}`}
                  onClick={() => handleSort("status")}
                >
                  <div className="flex items-center">
                    {t("label.status")}
                    {sortField === "status" &&
                      (sortDirection === "asc" ? (
                        <SortAsc className="ml-1 h-4 w-4" />
                      ) : (
                        <SortDesc className="ml-1 h-4 w-4" />
                      ))}
                  </div>
                </TableHead>
                {!compactView && (
                  <>
                    <TableHead className="hidden lg:table-cell">
                      {t("label.call_type")}
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">
                      {t("label.priority")}
                    </TableHead>
                    <TableHead className="hidden xl:table-cell">
                      {t("label.start_time")}
                    </TableHead>
                  </>
                )}
                <TableHead className="text-right">{t("button.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedData.map((call) => (
                <TableRow key={call.id} className="hover:bg-gray-50">
                  <TableCell>
                    <Checkbox
                      checked={selectedCalls.includes(call.id)}
                      onCheckedChange={(checked: boolean) =>
                        handleSelectCall(call.id)
                      }
                    />
                  </TableCell>
                  <TableCell className="font-medium">{call.callerId}</TableCell>
                  <TableCell>{call.calledNumber}</TableCell>
                  <TableCell
                    className={compactView ? "hidden" : "hidden md:table-cell"}
                  >
                    {call.agent}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1 text-gray-400" />
                      {call.duration}
                    </div>
                  </TableCell>
                  <TableCell
                    className={compactView ? "hidden" : "hidden md:table-cell"}
                  >
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        call.status === "active"
                          ? "bg-green-100 text-green-800"
                          : call.status === "ringing"
                            ? "bg-yellow-100 text-yellow-800"
                            : call.status === "on-hold"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {call.status}
                    </span>
                  </TableCell>
                  {!compactView && (
                    <>
                      <TableCell className="hidden lg:table-cell">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            call.callType === "inbound"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {call.callType}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            call.priority === "high"
                              ? "bg-red-100 text-red-800"
                              : call.priority === "medium"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {call.priority}
                        </span>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(call.startTime).toLocaleString()}
                        </div>
                      </TableCell>
                    </>
                  )}
                  <TableCell>
                    <div className="flex justify-end space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCallAction(call.id, "listen")}
                        title={t("button.listen_to_call")}
                        disabled={actionLoading[`${call.id}_listen`]}
                      >
                        {actionLoading[`${call.id}_listen`] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Headphones className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCallAction(call.id, "transfer")}
                        title={t("button.transfer_call")}
                        disabled={actionLoading[`${call.id}_transfer`]}
                      >
                        {actionLoading[`${call.id}_transfer`] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <UserPlus className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCallAction(call.id, "hold")}
                        title={t("button.hold_resume_call")}
                        disabled={actionLoading[`${call.id}_hold`]}
                      >
                        {actionLoading[`${call.id}_hold`] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Pause className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCallAction(call.id, "end")}
                        title={t("button.end_call")}
                        disabled={actionLoading[`${call.id}_end`]}
                      >
                        {actionLoading[`${call.id}_end`] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <PhoneOff className="h-4 w-4 text-red-500" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCallAction(call.id, "notes")}
                        title={t("button.add_notes")}
                        disabled={actionLoading[`${call.id}_notes`]}
                      >
                        {actionLoading[`${call.id}_notes`] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export default ActiveCallsView;

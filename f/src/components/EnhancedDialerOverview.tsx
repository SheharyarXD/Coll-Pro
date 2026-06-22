import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Phone,
  Play,
  Pause,
  StopCircle,
  Settings,
  List,
  Loader2,
  Users,
  TrendingUp,
  Clock,
  Target,
  Volume2,
  Calendar,
  BarChart3,
  Download,
  Upload,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
  Timer,
  Headphones,
  PhoneCall,
  Mic,
  MicOff,
  Eye,
  User,
  CreditCard,
  MapPin,
  Mail,
  Search,
  FileText,
  DollarSign,
  UserSearch,
  Copy,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { DebtorSearchResult } from "../Interfaces/DebtorInterface";
import { CallRecord } from "../Interfaces/CallRecord.interface";
import { debtorService } from "../services/debtorService";
import {
  speakText,
  announceCampaignStart,
  announceCampaignPause,
  announceCampaignStop,
} from "../utils/textToSpeech";
import { useLanguage } from "../contexts/LanguageContext";

interface DialerStatus {
  status: "idle" | "connecting" | "dialing" | "on_call" | "paused";
  currentCampaign?: string;
  callsAttempted: number;
  callsConnected: number;
  agentsActive: number;
  totalAgents: number;
  callsPerMinute: number;
  avgCallDuration: number;
  connectionRate: number;
  dropRate: number;
  completionRate: number;
  queueSize: number;
  predictiveRatio: number;
  lastUpdateTime: Date;
}

interface CampaignStats {
  name: string;
  totalContacts: number;
  contactsRemaining: number;
  successRate: number;
  avgTalkTime: number;
  priority: "high" | "medium" | "low";
  status: "active" | "paused" | "completed";
  scheduledTime?: string;
}

interface CampaignCall {
  id: string;
  campaignName: string;
  accountNumber?: string;
  contractNo?: string;
  recordNo?: string;
  debtorName: string;
  phoneNumber: string;
  callStatus:
    | "queued"
    | "dialing"
    | "connected"
    | "completed"
    | "failed"
    | "no-answer";
  agentName?: string;
  startTime?: string;
  duration?: number;
  disposition?: string;
  debtAmount?: number;
  priority: "high" | "medium" | "low";
  lastContactDate?: string;
  hasDebtorRecord: boolean;
  debtorData?: DebtorSearchResult;
}

interface AgentStatus {
  id: string;
  name: string;
  status: "available" | "on_call" | "busy" | "offline";
  callsHandled: number;
  totalTalkTime: number;
  lastActivity: Date;
  currentCall?: {
    duration: number;
    contact: string;
    disposition?: string;
    accountNumber?: string;
    recordNo?: string;
  };
}

const EnhancedDialerOverview: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Existing state from DialerPageView
  const [dialerStatus, setDialerStatus] = useState<DialerStatus>({
    status: "idle",
    callsAttempted: 0,
    callsConnected: 0,
    agentsActive: 0,
    totalAgents: 10,
    callsPerMinute: 0,
    avgCallDuration: 0,
    connectionRate: 0,
    dropRate: 0,
    completionRate: 0,
    queueSize: 0,
    predictiveRatio: 2.5,
    lastUpdateTime: new Date(),
  });

  const [selectedCampaign, setSelectedCampaign] = useState<string>("");
  const [availableCampaigns, setAvailableCampaigns] = useState<CampaignStats[]>(
    [],
  );
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([]);

  // New state for campaign calls
  const [campaignCalls, setCampaignCalls] = useState<CampaignCall[]>([]);
  const [selectedCall, setSelectedCall] = useState<CampaignCall | null>(null);
  const [showCallDetails, setShowCallDetails] = useState(false);
  const [callSearchFilter, setCallSearchFilter] = useState("");
  const [callStatusFilter, setCallStatusFilter] = useState("all");
  const [callPriorityFilter, setCallPriorityFilter] = useState("all");

  // Quick debtor search state
  const [quickSearchTerm, setQuickSearchTerm] = useState("");
  const [showQuickSearch, setShowQuickSearch] = useState(false);
  const [quickSearchLoading, setQuickSearchLoading] = useState(false);

  // Similar debtors state
  const [showSimilarDebtors, setShowSimilarDebtors] = useState(false);
  const [similarDebtors, setSimilarDebtors] = useState<DebtorSearchResult[]>(
    [],
  );
  const [similarDebtorsLoading, setSimilarDebtorsLoading] = useState(false);
  const [selectedDebtorForSimilar, setSelectedDebtorForSimilar] =
    useState<DebtorSearchResult | null>(null);

  // Enhanced account view state
  const [showAccountDetails, setShowAccountDetails] = useState(false);
  const [selectedAccountDebtor, setSelectedAccountDebtor] =
    useState<DebtorSearchResult | null>(null);

  // Loading states
  const [loadingCampaigns, setLoadingCampaigns] = useState<boolean>(true);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(true);
  const [loadingAgents, setLoadingAgents] = useState<boolean>(true);
  const [loadingCalls, setLoadingCalls] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [isPausing, setIsPausing] = useState<boolean>(false);
  const [isStopping, setIsStopping] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [realTimeEnabled, setRealTimeEnabled] = useState<boolean>(true);

  // Sound settings state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [pageLoadSoundPlayed, setPageLoadSoundPlayed] =
    useState<boolean>(false);
  const [isSoundPlaying, setIsSoundPlaying] = useState<boolean>(false);
  const [userHasInteracted, setUserHasInteracted] = useState<boolean>(false);

  // Mock data for campaign calls
  const mockCampaignCalls: CampaignCall[] = [
    {
      id: "call-001",
      campaignName: "Campaign A - Credit Recovery",
      accountNumber: "ACC-2024-001",
      contractNo: "CON-2024-001",
      recordNo: "REC-001",
      debtorName: "John Smith",
      phoneNumber: "+1-555-0123",
      callStatus: "connected",
      agentName: "Alice Johnson",
      startTime: "2024-01-15 10:30:00",
      duration: 245,
      disposition: "payment_promise",
      debtAmount: 2500.0,
      priority: "high",
      lastContactDate: "2024-01-10",
      hasDebtorRecord: true,
      debtorData: {
        recordNo: "REC-001",
        contractNo: "CON-2024-001",
        cardNo: "CARD-001",
        name: "John Smith",
        client: "ABC Bank",
        batchNo: "BATCH-001",
        newIC: "123456789012",
        oldIC: "123456-78-9012",
        pinfl: "PINFL123456789012",
        statusColor: "red",
        debtAmount: 2500.0,
        fees: 250.0,
        overdueDebt: 2500.0,
        daysLate: 15,
        paymentDueDate: "2024-01-05",
        lastContactDate: "2024-01-10",
        nextFollowUpDate: "2024-01-20",
        contactPreference: "phone",
        address: "123 Main St, City, State 12345",
        phoneNumber: "+1-555-0123",
        email: "john.smith@email.com",
        assignedCollector: "Alice Johnson",
        paymentHistory: 3,
        riskScore: 85,
        phoneAvailable: true,
        emailAvailable: true,
        smsAvailable: true,
        predictiveScore: 75,
        location: "Database A - Table: debtors_main",
      },
    },
    {
      id: "call-002",
      campaignName: "Campaign B - Payment Reminders",
      accountNumber: "ACC-2024-002",
      contractNo: "CON-2024-002",
      recordNo: "REC-002",
      debtorName: "Sarah Johnson",
      phoneNumber: "+1-555-0124",
      callStatus: "dialing",
      agentName: "Bob Smith",
      debtAmount: 1800.0,
      priority: "medium",
      lastContactDate: "2024-01-12",
      hasDebtorRecord: true,
      debtorData: {
        recordNo: "REC-002",
        contractNo: "CON-2024-002",
        cardNo: "CARD-002",
        name: "Sarah Johnson",
        client: "XYZ Credit Union",
        batchNo: "BATCH-002",
        newIC: "123456789013",
        oldIC: "123456-78-9013",
        pinfl: "PINFL123456789013",
        statusColor: "yellow",
        debtAmount: 1800.0,
        fees: 180.0,
        overdueDebt: 1800.0,
        daysLate: 8,
        paymentDueDate: "2024-01-07",
        lastContactDate: "2024-01-12",
        nextFollowUpDate: "2024-01-22",
        contactPreference: "phone",
        address: "456 Oak Ave, City, State 12346",
        phoneNumber: "+1-555-0124",
        email: "sarah.johnson@email.com",
        assignedCollector: "Bob Smith",
        paymentHistory: 2,
        riskScore: 65,
        phoneAvailable: true,
        emailAvailable: true,
        smsAvailable: true,
        predictiveScore: 60,
        location: "Database B - Table: debtors_secondary",
      },
    },
    {
      id: "call-003",
      campaignName: "Campaign A - Credit Recovery",
      accountNumber: "ACC-2024-003",
      contractNo: "CON-2024-003",
      recordNo: "REC-003",
      debtorName: "Michael Brown",
      phoneNumber: "+1-555-0125",
      callStatus: "no-answer",
      agentName: "Carol Davis",
      startTime: "2024-01-15 10:25:00",
      duration: 30,
      disposition: "callback_requested",
      debtAmount: 3200.0,
      priority: "high",
      lastContactDate: "2024-01-08",
      hasDebtorRecord: true,
    },
    {
      id: "call-004",
      campaignName: "Campaign C - Survey Follow-up",
      debtorName: "Unknown Contact",
      phoneNumber: "+1-555-0126",
      callStatus: "queued",
      priority: "low",
      hasDebtorRecord: false,
    },
    {
      id: "call-005",
      campaignName: "Campaign B - Payment Reminders",
      accountNumber: "ACC-2024-005",
      contractNo: "CON-2024-005",
      recordNo: "REC-005",
      debtorName: "Lisa Wilson",
      phoneNumber: "+1-555-0127",
      callStatus: "completed",
      agentName: "Alice Johnson",
      startTime: "2024-01-15 09:45:00",
      duration: 180,
      disposition: "payment_promise",
      debtAmount: 1200.0,
      priority: "medium",
      lastContactDate: "2024-01-11",
      hasDebtorRecord: true,
    },
  ];

  useEffect(() => {
    
    // Simulate fetching available campaigns
    const fetchCampaigns = async () => {
      
      try {
        await new Promise((resolve) => setTimeout(resolve, 500));
        setAvailableCampaigns([
          {
            name: "Campaign A - Credit Recovery",
            totalContacts: 5000,
            contactsRemaining: 3200,
            successRate: 12.5,
            avgTalkTime: 245,
            priority: "high",
            status: "active",
            scheduledTime: "09:00",
          },
          {
            name: "Campaign B - Payment Reminders",
            totalContacts: 2500,
            contactsRemaining: 800,
            successRate: 18.2,
            avgTalkTime: 180,
            priority: "medium",
            status: "paused",
            scheduledTime: "14:00",
          },
          {
            name: "Campaign C - Survey Follow-up",
            totalContacts: 1200,
            contactsRemaining: 1200,
            successRate: 0,
            avgTalkTime: 0,
            priority: "low",
            status: "active",
            scheduledTime: "16:00",
          },
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_campaigns"));
      } finally {
        setLoadingCampaigns(false);
      }
    };

    // Simulate fetching agent statuses with enhanced data
    const fetchAgents = async () => {
      
      try {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setAgentStatuses([
          {
            id: "agent1",
            name: "Alice Johnson",
            status: "on_call",
            callsHandled: 23,
            totalTalkTime: 3420,
            lastActivity: new Date(Date.now() - 5000),
            currentCall: {
              duration: 125,
              contact: "John Smith",
              disposition: "payment_promise",
              accountNumber: "ACC-2024-001",
              recordNo: "REC-001",
            },
          },
          {
            id: "agent2",
            name: "Bob Smith",
            status: "available",
            callsHandled: 18,
            totalTalkTime: 2850,
            lastActivity: new Date(Date.now() - 30000),
          },
          {
            id: "agent3",
            name: "Carol Davis",
            status: "busy",
            callsHandled: 31,
            totalTalkTime: 4150,
            lastActivity: new Date(Date.now() - 120000),
          },
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_agent_statuses"));
      } finally {
        setLoadingAgents(false);
      }
    };

    // Simulate fetching campaign calls
    const fetchCampaignCalls = async () => {
      
      try {
        await new Promise((resolve) => setTimeout(resolve, 700));
        setCampaignCalls(mockCampaignCalls);
      } catch (err) {
        setError(t("message.failed_to_fetch_campaign_calls"));
      } finally {
        setLoadingCalls(false);
      }
    };

    // Simulate fetching initial dialer status
    const fetchStatus = async () => {
      
      try {
        await new Promise((resolve) => setTimeout(resolve, 700));
        setDialerStatus({
          status: "dialing",
          currentCampaign: "Campaign A - Credit Recovery",
          callsAttempted: 150,
          callsConnected: 50,
          agentsActive: 5,
          totalAgents: 10,
          callsPerMinute: 8.5,
          avgCallDuration: 187,
          connectionRate: 33.3,
          dropRate: 2.1,
          completionRate: 89.2,
          queueSize: 1250,
          predictiveRatio: 2.5,
          lastUpdateTime: new Date(),
        });
      } catch (err) {
        setError(t("message.failed_to_fetch_dialer_status"));
      } finally {
        setLoadingStatus(false);
      }
    };

    fetchCampaigns();
    fetchAgents();
    fetchCampaignCalls();
    fetchStatus();
  }, []);

  // Page load sound announcement - only after user interaction
  useEffect(() => {
    
    const playPageLoadSound = async () => {
      
      if (soundEnabled && !pageLoadSoundPlayed && userHasInteracted) {
        try {
          setIsSoundPlaying(true);

          await speakText(
            "Campaign Enhanced Dialer Overview is now ready. All systems initialized.",
            {
              rate: 0.9,
              pitch: 1.0,
              volume: 0.7,
            },
          );

          setPageLoadSoundPlayed(true);

          toast({
            title: t("message.system_ready"),
            description:
              t("message.campaign_enhanced_dialer_overview_has_been_initialized_with"),
          });
        } catch (error) {
          console.error("Failed to play page load sound:", error);
          setPageLoadSoundPlayed(true); // Mark as played even if failed to avoid retries
        } finally {
          setIsSoundPlaying(false);
        }
      }
    };

    playPageLoadSound();
  }, [soundEnabled, pageLoadSoundPlayed, userHasInteracted, toast]);

  // Real-time updates simulation
  useEffect(() => {
    if (!realTimeEnabled) return;

    const interval = setInterval(() => {
      setDialerStatus((prev) => ({
        ...prev,
        callsAttempted: prev.callsAttempted + Math.floor(Math.random() * 3),
        callsConnected: prev.callsConnected + Math.floor(Math.random() * 2),
        callsPerMinute: 6 + Math.random() * 5,
        lastUpdateTime: new Date(),
      }));

      // Update call statuses randomly
      setCampaignCalls((prev) =>
        prev.map((call) => {
          if (call.callStatus === "dialing" && Math.random() > 0.7) {
            return {
              ...call,
              callStatus: Math.random() > 0.5 ? "connected" : "no-answer",
            };
          }
          return call;
        }),
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [realTimeEnabled]);

  // Handle user interaction for sound permissions
  const handleUserInteraction = () => {
    if (!userHasInteracted) {
      setUserHasInteracted(true);
    }
  };

  // Handle sound toggle with user interaction
  const handleSoundToggle = (enabled: boolean) => {
    handleUserInteraction();
    setSoundEnabled(enabled);

    if (enabled && !pageLoadSoundPlayed) {
      // Play welcome sound immediately when sound is enabled
      setTimeout(async () => {
        try {
          setIsSoundPlaying(true);
          await speakText(
            "Sound notifications enabled. Campaign Enhanced Dialer Overview is ready.",
            {
              rate: 0.9,
              pitch: 1.0,
              volume: 0.7,
            },
          );
          setPageLoadSoundPlayed(true);
        } catch (error) {
          console.error("Failed to play welcome sound:", error);
        } finally {
          setIsSoundPlaying(false);
        }
      }, 100);
    }
  };

  // Test sound function
  const handleTestSound = async () => {
    
    handleUserInteraction();
    if (!soundEnabled) {
      toast({
        title: t("message.sound_disabled"),
        description: t("message.please_enable_sound_notifications_first"),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSoundPlaying(true);
      await speakText(
        "Sound test successful. All audio systems are working correctly.",
        {
          rate: 0.9,
          pitch: 1.0,
          volume: 0.8,
        },
      );
      toast({
        title: t("message.sound_test"),
        description: t("message.audio_test_completed_successfully"),
      });
    } catch (error) {
      console.error("Failed to play test sound:", error);
      toast({
        title: t("message.sound_test_failed"),
        description:
          t("message.unable_to_play_audio_please_check_your_browser_settings"),
        variant: "destructive",
      });
    } finally {
      setIsSoundPlaying(false);
    }
  };

  const handleStartDialing = async () => {
    
    handleUserInteraction(); // Mark user interaction for sound permissions

    if (!selectedCampaign) {
      toast({
        title: t("message.campaign_required"),
        description: t("message.please_select_a_campaign_to_start_dialing"),
        variant: "destructive",
      });
      return;
    }

    setIsStarting(true);
    try {
      setDialerStatus((prev) => ({
        ...prev,
        status: "connecting",
        currentCampaign: selectedCampaign,
      }));

      await new Promise((resolve) => setTimeout(resolve, 1500));

      setDialerStatus((prev) => ({ ...prev, status: "dialing" }));

      // Play sound notification if enabled
      if (soundEnabled) {
        try {
          setIsSoundPlaying(true);
          await announceCampaignStart(selectedCampaign);
        } catch (error) {
          console.error("Failed to play campaign start sound:", error);
        } finally {
          setIsSoundPlaying(false);
        }
      }

      toast({
        title: t("message.dialing_started"),
        description: `Successfully started dialing for ${selectedCampaign}`,
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_start_dialing_please_try_again"),
        variant: "destructive",
      });
      setDialerStatus((prev) => ({ ...prev, status: "idle" }));
    } finally {
      setIsStarting(false);
    }
  };

  const handlePauseDialing = async () => {
    
    handleUserInteraction(); // Mark user interaction for sound permissions
    setIsPausing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      setDialerStatus((prev) => ({ ...prev, status: "paused" }));

      // Play sound notification if enabled
      if (soundEnabled && dialerStatus.currentCampaign) {
        try {
          setIsSoundPlaying(true);
          await announceCampaignPause(dialerStatus.currentCampaign);
        } catch (error) {
          console.error("Failed to play campaign pause sound:", error);
        } finally {
          setIsSoundPlaying(false);
        }
      }

      toast({
        title: t("message.dialing_paused"),
        description: t("message.dialing_has_been_paused_successfully"),
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_pause_dialing_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setIsPausing(false);
    }
  };

  const handleStopDialing = async () => {
    
    handleUserInteraction(); // Mark user interaction for sound permissions
    setIsStopping(true);
    const currentCampaignName = dialerStatus.currentCampaign;

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Play sound notification if enabled (before resetting the campaign name)
      if (soundEnabled && currentCampaignName) {
        try {
          setIsSoundPlaying(true);
          await announceCampaignStop(currentCampaignName);
        } catch (error) {
          console.error("Failed to play campaign stop sound:", error);
        } finally {
          setIsSoundPlaying(false);
        }
      }

      setDialerStatus({
        status: "idle",
        currentCampaign: undefined,
        callsAttempted: 0,
        callsConnected: 0,
        agentsActive: dialerStatus.agentsActive,
        totalAgents: dialerStatus.totalAgents,
        callsPerMinute: 0,
        avgCallDuration: 0,
        connectionRate: 0,
        dropRate: 0,
        completionRate: 0,
        queueSize: 0,
        predictiveRatio: dialerStatus.predictiveRatio,
        lastUpdateTime: new Date(),
      });
      setSelectedCampaign("");

      toast({
        title: t("message.dialing_stopped"),
        description: t("message.dialing_has_been_stopped_and_reset_successfully"),
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_stop_dialing_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setIsStopping(false);
    }
  };

  const handleViewDebtorDetails = async (call: CampaignCall) => {
    
    if (call.hasDebtorRecord && call.debtorData) {
      // Navigate to debtor details page with the debtor data
      navigate("/debtor-details", {
        state: {
          debtor: call.debtorData,
          fromDialer: true,
          callId: call.id,
        },
      });
    } else if (call.accountNumber || call.recordNo) {
      // Try to fetch debtor data using account or record number
      try {
        let debtorResponse;

        if (call.accountNumber) {
          debtorResponse = await debtorService.getDebtorByAccount(
            call.accountNumber,
          );
        } else if (call.recordNo) {
          debtorResponse = await debtorService.getDebtorByRecordNo(
            call.recordNo,
          );
        }

        if (debtorResponse?.success && debtorResponse.data) {
          navigate("/debtor-details", {
            state: {
              debtor: debtorResponse.data,
              fromDialer: true,
              callId: call.id,
            },
          });
        } else {
          toast({
            title: t("message.debtor_not_found"),
            description:
              t("message.could_not_find_debtor_information_for_this_account_record"),
            variant: "destructive",
          });
        }
      } catch (error) {
        toast({
          title: t("message.error"),
          description: t("message.failed_to_fetch_debtor_information_please_try_again"),
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: t("message.no_debtor_record"),
        description: t("message.no_account_or_record_number_available_for_this_contact"),
        variant: "destructive",
      });
    }
  };

  const handleCallDetails = (call: CampaignCall) => {
    setSelectedCall(call);
    setShowCallDetails(true);
  };

  const handleQuickSearch = async () => {
    
    if (!quickSearchTerm.trim()) {
      toast({
        title: t("message.search_term_required"),
        description:
          t("message.please_enter_an_account_number_record_number_or_phone_number"),
        variant: "destructive",
      });
      return;
    }

    setQuickSearchLoading(true);
    try {
      let debtorResponse;

      // Try different search methods based on the input format
      if (quickSearchTerm.startsWith("ACC-")) {
        debtorResponse =
          await debtorService.getDebtorByAccount(quickSearchTerm);
      } else if (quickSearchTerm.startsWith("REC-")) {
        debtorResponse =
          await debtorService.getDebtorByRecordNo(quickSearchTerm);
      } else if (
        quickSearchTerm.startsWith("+") ||
        quickSearchTerm.match(/^\d+/)
      ) {
        debtorResponse = await debtorService.getDebtorByPhone(quickSearchTerm);
      } else {
        // Try searching by name
        const searchResponse = await debtorService.searchDebtors({
          name: quickSearchTerm,
        });
        if (
          searchResponse.success &&
          searchResponse.data &&
          searchResponse.data.debtors.length > 0
        ) {
          debtorResponse = {
            success: true,
            data: searchResponse.data.debtors[0],
            error: null,
          };
        }
      }

      if (debtorResponse?.success && debtorResponse.data) {
        navigate("/debtor-details", {
          state: {
            debtor: debtorResponse.data,
            fromDialer: true,
            searchTerm: quickSearchTerm,
          },
        });
        setQuickSearchTerm("");
        setShowQuickSearch(false);
      } else {
        toast({
          title: t("message.no_results_found"),
          description:
            t("message.could_not_find_any_debtor_matching_your_search_criteria"),
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: t("message.search_error"),
        description: t("message.failed_to_search_for_debtor_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setQuickSearchLoading(false);
    }
  };

  const handleViewSimilarDebtors = async (call: CampaignCall) => {
    
    if (!call.debtorData) {
      toast({
        title: t("message.no_debtor_data"),
        description: t("message.cannot_find_similar_debtors_without_debtor_information"),
        variant: "destructive",
      });
      return;
    }

    setSelectedDebtorForSimilar(call.debtorData);
    setShowSimilarDebtors(true);
    setSimilarDebtorsLoading(true);

    try {
      // Simulate API call with mock data showing similar debtors
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock similar debtors based on name, IC, or PINFL
      const mockSimilarDebtors: DebtorSearchResult[] = [
        // Same name, different IC
        {
          recordNo: "REC-101",
          contractNo: "CON-2024-101",
          cardNo: "CARD-101",
          name: call.debtorData.name, // Same name
          client: "Different Bank",
          batchNo: "BATCH-101",
          newIC: "987654321098", // Different IC
          oldIC: "987654-32-1098",
          pinfl: "PINFL987654321098",
          statusColor: "yellow",
          debtAmount: 1500.0,
          fees: 150.0,
          overdueDebt: 1500.0,
          daysLate: 10,
          paymentDueDate: "2024-01-01",
          lastContactDate: "2024-01-05",
          nextFollowUpDate: "2024-01-25",
          contactPreference: "email",
          address: "789 Different St, Another City",
          phoneNumber: "+1-555-9999",
          email: "different.email@example.com",
          assignedCollector: "Different Collector",
          paymentHistory: 1,
          riskScore: 70,
          phoneAvailable: true,
          emailAvailable: true,
          smsAvailable: false,
          predictiveScore: 65,
          location: "Database C - Table: debtors_archive",
        },
        // Same IC, different name
        {
          recordNo: "REC-102",
          contractNo: "CON-2024-102",
          cardNo: "CARD-102",
          name: "John Smith Jr.", // Similar name
          client: call.debtorData.client,
          batchNo: "BATCH-102",
          newIC: call.debtorData.newIC, // Same IC
          oldIC: call.debtorData.oldIC,
          pinfl: "PINFL123456789099",
          statusColor: "blue",
          debtAmount: 3500.0,
          fees: 350.0,
          overdueDebt: 3500.0,
          daysLate: 20,
          paymentDueDate: "2023-12-25",
          lastContactDate: "2024-01-03",
          nextFollowUpDate: "2024-01-18",
          contactPreference: "phone",
          address: "456 Same IC Ave, City",
          phoneNumber: "+1-555-8888",
          email: "john.jr@example.com",
          assignedCollector: "Same IC Collector",
          paymentHistory: 4,
          riskScore: 90,
          phoneAvailable: true,
          emailAvailable: true,
          smsAvailable: true,
          predictiveScore: 88,
          location: "Database A - Table: debtors_main",
        },
        // Same PINFL, different name and IC
        {
          recordNo: "REC-103",
          contractNo: "CON-2024-103",
          cardNo: "CARD-103",
          name: "J. Smith",
          client: "Third Bank",
          batchNo: "BATCH-103",
          newIC: "555666777888",
          oldIC: "555666-77-7888",
          pinfl: call.debtorData.pinfl, // Same PINFL
          statusColor: "red",
          debtAmount: 4200.0,
          fees: 420.0,
          overdueDebt: 4200.0,
          daysLate: 25,
          paymentDueDate: "2023-12-20",
          lastContactDate: "2024-01-01",
          nextFollowUpDate: "2024-01-15",
          contactPreference: "sms",
          address: "321 PINFL Match Rd, City",
          phoneNumber: "+1-555-7777",
          email: "j.smith@example.com",
          assignedCollector: "PINFL Collector",
          paymentHistory: 0,
          riskScore: 95,
          phoneAvailable: false,
          emailAvailable: true,
          smsAvailable: true,
          predictiveScore: 92,
          location: "Database D - Table: debtors_special",
        },
      ];

      setSimilarDebtors(mockSimilarDebtors);

      if (mockSimilarDebtors.length === 0) {
        toast({
          title: t("message.no_similar_debtors_found"),
          description:
            t("message.no_debtors_with_similar_names_ic_numbers_or_pinfl_were_found"),
        });
      } else {
        toast({
          title: t("message.similar_debtors_found"),
          description: `Found ${mockSimilarDebtors.length} similar debtor records.`,
        });
      }
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_search_for_similar_debtors_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setSimilarDebtorsLoading(false);
    }
  };

  const handleViewAccountDetails = (debtor: DebtorSearchResult) => {
    setSelectedAccountDebtor(debtor);
    setShowAccountDetails(true);
  };

  const handleNavigateToDebtor = (debtor: DebtorSearchResult) => {
    
    // Navigate to debtor details page or open in new tab
    toast({
      title: t("message.navigating_to_debtor"),
      description: `Opening details for ${debtor.name} (${debtor.recordNo})`,
    });
    // In a real application, this would navigate to the debtor details page
    navigate("/debtor-details", {
      state: {
        debtor: debtor,
        fromDialer: true,
        fromSimilarSearch: true,
      },
    });
  };

  const getCallStatusColor = (status: string) => {
    switch (status) {
      case "connected":
        return "bg-green-100 text-green-800";
      case "dialing":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-purple-100 text-purple-800";
      case "no-answer":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "queued":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDaysLateColor = (daysLate: number) => {
    if (daysLate > 60) return "bg-red-100 text-red-800";
    if (daysLate > 30) return "bg-yellow-100 text-yellow-800";
    return "bg-green-100 text-green-800";
  };

  const getDaysLateLabel = (daysLate: number) => {
    if (daysLate > 60) return "60+ DAYS";
    if (daysLate > 30) return "31-60 DAYS";
    return "1-30 DAYS";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800";
      case "on_call":
        return "bg-blue-100 text-blue-800";
      case "busy":
        return "bg-yellow-100 text-yellow-800";
      case "offline":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Filter campaign calls
  const filteredCalls = campaignCalls.filter((call) => {
    const matchesSearch =
      callSearchFilter === "" ||
      call.debtorName.toLowerCase().includes(callSearchFilter.toLowerCase()) ||
      call.phoneNumber.includes(callSearchFilter) ||
      (call.accountNumber &&
        call.accountNumber
          .toLowerCase()
          .includes(callSearchFilter.toLowerCase())) ||
      (call.recordNo &&
        call.recordNo.toLowerCase().includes(callSearchFilter.toLowerCase()));

    const matchesStatus =
      callStatusFilter === "all" || call.callStatus === callStatusFilter;
    const matchesPriority =
      callPriorityFilter === "all" || call.priority === callPriorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const isDialingActive =
    dialerStatus.status === "dialing" || dialerStatus.status === "on_call";
  const isDialingPaused = dialerStatus.status === "paused";
  const isIdle = dialerStatus.status === "idle";

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Phone className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">{t("label.enhanced_dialer_overview")}</h1>
            <p className="text-gray-600">
              {t("label.advanced_campaign_management_with_debtor_integration")}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 mr-4">
            <Label htmlFor="realtime">{t("label.real_time_updates")}</Label>
            <Switch
              id="realtime"
              checked={realTimeEnabled}
              onCheckedChange={setRealTimeEnabled}
            />
          </div>
          <div className="flex items-center space-x-2 mr-4">
            <Label htmlFor="sound-enabled" className="flex items-center gap-2">
              <Volume2
                className={`h-4 w-4 ${isSoundPlaying ? "text-blue-600 animate-pulse" : ""}`}
              />
              {t("label.sound_notifications")}
              {isSoundPlaying && (
                <span className="text-xs text-blue-600">{t("label.playing")}</span>
              )}
            </Label>
            <Switch
              id="sound-enabled"
              checked={soundEnabled}
              onCheckedChange={handleSoundToggle}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestSound}
              disabled={isSoundPlaying}
              className="ml-2"
            >
              <Volume2 className="h-4 w-4 mr-1" />
              {t("button.test")}
            </Button>
          </div>
          <Dialog open={showQuickSearch} onOpenChange={setShowQuickSearch}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4 mr-2" />
                {t("button.quick_search")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("label.quick_debtor_search")}</DialogTitle>
                <DialogDescription>
                  {t("label.search_for_debtor_by_account_number_record_number_phone_numb")}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="quick-search">{t("label.search_term")}</Label>
                  <Input
                    id="quick-search"
                    placeholder={t("label.acc_2024_001_rec_001_1_555_0123_or_john_smith")}
                    value={quickSearchTerm}
                    onChange={(e) => setQuickSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleQuickSearch()}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowQuickSearch(false)}
                >
                  {t("button.cancel")}
                </Button>
                <Button
                  onClick={handleQuickSearch}
                  disabled={quickSearchLoading}
                >
                  {quickSearchLoading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4 mr-2" />
                  )}
                  {t("button.search")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("button.refresh")}
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            {t("button.hard_collection_actions_export_data")}
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            {t("button.settings_title")}
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="campaign-calls">{t("label.campaign_calls")}</TabsTrigger>
          <TabsTrigger value="campaigns">{t("label.campaigns")}</TabsTrigger>
          <TabsTrigger value="agents">{t("button.agents")}</TabsTrigger>
          <TabsTrigger value="advanced">{t("label.advanced_management")}</TabsTrigger>
          <TabsTrigger value="settings">{t("button.settings_title")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {t("label.calls_min")}
                    </p>
                    <p className="text-2xl font-bold">
                      {dialerStatus.callsPerMinute.toFixed(1)}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {t("label.connect_rate")}
                    </p>
                    <p className="text-2xl font-bold">
                      {dialerStatus.connectionRate.toFixed(1)}%
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {t("label.avg_duration")}
                    </p>
                    <p className="text-2xl font-bold">
                      {Math.floor(dialerStatus.avgCallDuration / 60)}:
                      {(dialerStatus.avgCallDuration % 60)
                        .toString()
                        .padStart(2, "0")}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {t("label.active_agents")}
                    </p>
                    <p className="text-2xl font-bold">
                      {dialerStatus.agentsActive}/{dialerStatus.totalAgents}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Control Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  {t("label.dialer_control_center")}
                </CardTitle>
                <CardDescription>
                  {t("label.manage_your_dialing_operations_and_monitor_real_time_status")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>{t("label.current_status")}</Label>
                    <div
                      className={`px-3 py-2 rounded-lg font-semibold text-center ${
                        isDialingActive
                          ? "bg-green-100 text-green-800"
                          : isDialingPaused
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {dialerStatus.status.replace("_", " ").toUpperCase()}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>{t("label.campaign_progress")}</Label>
                    <div className="space-y-1">
                      <Progress value={75} className="w-full" />
                      <p className="text-xs text-gray-500">
                        {t("label.1_200_1_600_contacts")}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>{t("label.queue_size")}</Label>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {dialerStatus.queueSize}
                      </div>
                      <p className="text-xs text-gray-500">{t("label.contacts_waiting")}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="campaignSelect">{t("label.select_campaign")}</Label>
                    <Select
                      value={selectedCampaign}
                      onValueChange={setSelectedCampaign}
                      disabled={
                        isDialingActive || isDialingPaused || loadingCampaigns
                      }
                    >
                      <SelectTrigger id="campaignSelect">
                        <SelectValue placeholder={t("label.choose_a_campaign")} />
                      </SelectTrigger>
                      <SelectContent>
                        {loadingCampaigns ? (
                          <SelectItem value="loading" disabled>
                            {t("button.common_loading")}
                          </SelectItem>
                        ) : availableCampaigns.length === 0 ? (
                          <SelectItem value="no-campaigns" disabled>
                            {t("label.no_campaigns_available")}
                          </SelectItem>
                        ) : (
                          availableCampaigns.map((campaign) => (
                            <SelectItem
                              key={campaign.name}
                              value={campaign.name}
                            >
                              {campaign.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button
                      onClick={handleStartDialing}
                      disabled={
                        isDialingActive ||
                        isDialingPaused ||
                        !selectedCampaign ||
                        isStarting
                      }
                      className="w-full"
                    >
                      {isStarting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Play className="h-4 w-4 mr-2" />
                      )}
                      {isStarting ? "Starting..." : "Start Dialing"}
                    </Button>

                    <Button
                      onClick={handlePauseDialing}
                      disabled={!isDialingActive || isPausing}
                      variant="outline"
                      className="w-full"
                    >
                      {isPausing ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Pause className="h-4 w-4 mr-2" />
                      )}
                      {isPausing ? "Pausing..." : "Pause"}
                    </Button>

                    <Button
                      onClick={handleStopDialing}
                      disabled={isIdle || isStopping}
                      variant="destructive"
                      className="w-full"
                    >
                      {isStopping ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <StopCircle className="h-4 w-4 mr-2" />
                      )}
                      {isStopping ? "Stopping..." : "Stop"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  {t("label.performance_metrics")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t("label.calls_attempted")}</span>
                    <span className="font-semibold">
                      {dialerStatus.callsAttempted}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t("label.calls_connected")}</span>
                    <span className="font-semibold">
                      {dialerStatus.callsConnected}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t("label.drop_rate")}</span>
                    <span className="font-semibold text-red-600">
                      {dialerStatus.dropRate}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t("label.completion_rate")}</span>
                    <span className="font-semibold text-green-600">
                      {dialerStatus.completionRate}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{t("label.predictive_ratio")}</span>
                    <span className="font-semibold">
                      {dialerStatus.predictiveRatio}:1
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="text-xs text-gray-500">
                  {t("label.last_updated")}{" "}
                  {dialerStatus.lastUpdateTime.toLocaleTimeString()}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="campaign-calls" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">{t("label.campaign_calls")}</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("button.refresh_calls")}
              </Button>
            </div>
          </div>

          {/* Call Filters */}
          <Card className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="call-search">{t("label.search_calls")}</Label>
                <Input
                  id="call-search"
                  placeholder={t("label.name_phone_account")}
                  value={callSearchFilter}
                  onChange={(e) => setCallSearchFilter(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="call-status">{t("label.call_status")}</Label>
                <Select
                  value={callStatusFilter}
                  onValueChange={setCallStatusFilter}
                >
                  <SelectTrigger id="call-status">
                    <SelectValue placeholder={t("label.label_all_statuses")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.label_all_statuses")}</SelectItem>
                    <SelectItem value="queued">{t("label.queued")}</SelectItem>
                    <SelectItem value="dialing">{t("label.dialing")}</SelectItem>
                    <SelectItem value="connected">{t("label.connected")}</SelectItem>
                    <SelectItem value="completed">{t("label.completed")}</SelectItem>
                    <SelectItem value="no-answer">{t("label.no_answer")}</SelectItem>
                    <SelectItem value="failed">{t("message.dashboard_status_failed")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="call-priority">{t("label.priority")}</Label>
                <Select
                  value={callPriorityFilter}
                  onValueChange={setCallPriorityFilter}
                >
                  <SelectTrigger id="call-priority">
                    <SelectValue placeholder={t("label.all_priorities")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_priorities")}</SelectItem>
                    <SelectItem value="high">{t("label.high")}</SelectItem>
                    <SelectItem value="medium">{t("label.medium")}</SelectItem>
                    <SelectItem value="low">{t("label.low")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCallSearchFilter("");
                    setCallStatusFilter("all");
                    setCallPriorityFilter("all");
                  }}
                  className="w-full"
                >
                  {t("button.clear_filters")}
                </Button>
              </div>
            </div>
          </Card>

          {/* Campaign Calls Table */}
          <Card>
            <CardHeader>
              <CardTitle>
                {t("label.active_campaign_calls")}{filteredCalls.length})
              </CardTitle>
              <CardDescription>
                {t("label.real_time_view_of_all_campaign_calls_with_debtor_information")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCalls ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="ml-2">{t("label.loading_campaign_calls")}</span>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("label.contact_info")}</TableHead>
                      <TableHead>{t("label.account_contract_record")}</TableHead>
                      <TableHead>{t("label.campaign")}</TableHead>
                      <TableHead>{t("label.status")}</TableHead>
                      <TableHead>{t("button.agent")}</TableHead>
                      <TableHead>{t("button.duration")}</TableHead>
                      <TableHead>{t("button.debt_amount")}</TableHead>
                      <TableHead>{t("label.priority")}</TableHead>
                      <TableHead>{t("button.actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCalls.map((call) => (
                      <TableRow key={call.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{call.debtorName}</div>
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="h-3 w-3 mr-1" />
                              {call.phoneNumber}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {call.accountNumber && (
                              <div className="text-sm font-mono">
                                <CreditCard className="h-3 w-3 inline mr-1" />
                                {call.accountNumber}
                              </div>
                            )}
                            {call.contractNo && (
                              <div className="text-sm font-mono text-blue-600">
                                <FileText className="h-3 w-3 inline mr-1" />
                                {call.contractNo}
                              </div>
                            )}
                            {call.recordNo && (
                              <div className="text-sm font-mono text-gray-500">
                                <FileText className="h-3 w-3 inline mr-1" />
                                {call.recordNo}
                              </div>
                            )}
                            {!call.accountNumber &&
                              !call.contractNo &&
                              !call.recordNo && (
                                <span className="text-sm text-gray-400">
                                  {t("label.no_record")}
                                </span>
                              )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{call.campaignName}</div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={getCallStatusColor(call.callStatus)}
                          >
                            {call.callStatus.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {call.agentName || (
                              <span className="text-gray-400">{t("label.unassigned")}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {call.duration ? (
                              `${Math.floor(call.duration / 60)}:${(call.duration % 60).toString().padStart(2, "0")}`
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {call.debtAmount ? (
                              <span className="font-medium">
                                <DollarSign className="h-3 w-3 inline mr-1" />
                                {call.debtAmount.toLocaleString()}
                              </span>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={getDaysLateColor(
                              call.debtorData?.daysLate || 0,
                            )}
                          >
                            {getDaysLateLabel(call.debtorData?.daysLate || 0)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCallDetails(call)}
                              title={t("button.view_call_details")}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            {call.hasDebtorRecord && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewDebtorDetails(call)}
                                  className="text-blue-600 hover:text-blue-700"
                                  title={t("button.view_debtor_details")}
                                >
                                  <User className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    
                                    // Set debtor for similar analysis and switch to advanced tab
                                    if (call.debtorData) {
                                      setSelectedDebtorForSimilar(
                                        call.debtorData,
                                      );
                                      setActiveTab("advanced");
                                      toast({
                                        title: t("button.debtor_selected"),
                                        description: `${call.debtorName} selected for similar debtor analysis.`,
                                      });
                                    }
                                  }}
                                  className="text-orange-600 hover:text-orange-700"
                                  title={t("button.select_for_similar_analysis")}
                                >
                                  <Target className="h-3 w-3" />
                                </Button>
                                {call.debtorData && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleViewAccountDetails(call.debtorData!)
                                    }
                                    className="text-green-600 hover:text-green-700"
                                    title={t("button.view_account_details")}
                                  >
                                    <CreditCard className="h-3 w-3" />
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Existing Campaigns and Agents tabs would go here - keeping them from original file */}
        <TabsContent value="campaigns" className="space-y-4">
          <div className="text-center py-8">
            <p className="text-gray-500">
              {t("label.campaign_management_content_would_go_here")}
            </p>
          </div>
        </TabsContent>

        <TabsContent value="agents" className="space-y-4">
          <div className="text-center py-8">
            <p className="text-gray-500">
              {t("label.agent_management_content_would_go_here")}
            </p>
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          {/* Advanced Campaign Management and Monitoring */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Similar Debtors Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserSearch className="h-5 w-5 text-orange-600" />
                  {t("label.similar_debtors_management")}
                </CardTitle>
                <CardDescription>
                  {t("label.advanced_debtor_matching_and_analysis_tools")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {similarDebtors.length}
                    </div>
                    <div className="text-sm text-orange-800">
                      {t("label.similar_records")}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {selectedDebtorForSimilar ? "1" : "0"}
                    </div>
                    <div className="text-sm text-blue-800">{t("label.selected_debtor")}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("label.quick_actions")}</Label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSimilarDebtors(true)}
                      disabled={!selectedDebtorForSimilar}
                    >
                      <Search className="h-4 w-4 mr-2" />
                      {t("button.view_similar")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        
                        // Clear similar debtors data
                        setSimilarDebtors([]);
                        setSelectedDebtorForSimilar(null);
                        toast({
                          title: t("button.data_cleared"),
                          description: t("button.similar_debtors_data_has_been_cleared"),
                        });
                      }}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      {t("button.clear")}
                    </Button>
                  </div>
                </div>

                {selectedDebtorForSimilar && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-700 mb-2">
                      {t("label.current_selection")}
                    </div>
                    <div className="text-sm space-y-1">
                      <div>
                        <strong>{t("label.name")}</strong> {selectedDebtorForSimilar.name}
                      </div>
                      <div>
                        <strong>{t("label.ic")}</strong>{" "}
                        {selectedDebtorForSimilar.newIC ||
                          selectedDebtorForSimilar.oldIC}
                      </div>
                      <div>
                        <strong>{t("label.pinfl")}</strong> {selectedDebtorForSimilar.pinfl}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Campaign Monitoring */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  {t("label.campaign_monitoring")}
                </CardTitle>
                <CardDescription>
                  {t("label.real_time_campaign_performance_tracking")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {dialerStatus.callsConnected}
                    </div>
                    <div className="text-sm text-green-800">
                      {t("label.connected_calls")}
                    </div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {dialerStatus.connectionRate.toFixed(1)}%
                    </div>
                    <div className="text-sm text-purple-800">{t("label.success_rate")}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("label.campaign_status")}</Label>
                  <div className="flex items-center gap-2">
                    <Badge
                      className={
                        dialerStatus.status === "on_call"
                          ? "bg-green-100 text-green-800"
                          : dialerStatus.status === "dialing"
                            ? "bg-blue-100 text-blue-800"
                            : dialerStatus.status === "paused"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                      }
                    >
                      {dialerStatus.status.replace("_", " ").toUpperCase()}
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {dialerStatus.currentCampaign || "No active campaign"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("label.queue_management")}</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <Progress
                        value={(dialerStatus.queueSize / 100) * 100}
                        className="h-2"
                      />
                    </div>
                    <span className="text-sm font-medium">
                      {dialerStatus.queueSize}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Advanced Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                {t("label.advanced_analytics_and_insights")}
              </CardTitle>
              <CardDescription>
                {t("label.detailed_performance_metrics_and_predictive_analytics")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Performance Metrics */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">
                    {t("label.performance_metrics")}
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">{t("label.drop_rate")}</span>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={dialerStatus.dropRate}
                          className="w-16 h-2"
                        />
                        <span className="text-sm font-medium">
                          {dialerStatus.dropRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {t("label.completion_rate")}
                      </span>
                      <div className="flex items-center gap-2">
                        <Progress
                          value={dialerStatus.completionRate}
                          className="w-16 h-2"
                        />
                        <span className="text-sm font-medium">
                          {dialerStatus.completionRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {t("label.predictive_ratio")}
                      </span>
                      <span className="text-sm font-medium">
                        {dialerStatus.predictiveRatio.toFixed(2)}:1
                      </span>
                    </div>
                  </div>
                </div>

                {/* Agent Performance */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">
                    {t("label.agent_performance")}
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {t("label.active_agents")}
                      </span>
                      <span className="text-sm font-medium">
                        {dialerStatus.agentsActive}/{dialerStatus.totalAgents}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {t("label.avg_talk_time")}
                      </span>
                      <span className="text-sm font-medium">
                        {Math.floor(dialerStatus.avgCallDuration / 60)}:
                        {(dialerStatus.avgCallDuration % 60)
                          .toString()
                          .padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">{t("label.calls_min")}</span>
                      <span className="text-sm font-medium">
                        {dialerStatus.callsPerMinute.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* System Health */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">{t("label.system_health")}</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {t("label.system_status")}
                      </span>
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {t("label.healthy")}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">{t("label.last_update")}</span>
                      <span className="text-sm font-medium">
                        {dialerStatus.lastUpdateTime.toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        {t("label.queue_health")}
                      </span>
                      <Badge
                        className={
                          dialerStatus.queueSize < 50
                            ? "bg-green-100 text-green-800"
                            : dialerStatus.queueSize < 100
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }
                      >
                        {dialerStatus.queueSize < 50
                          ? "Good"
                          : dialerStatus.queueSize < 100
                            ? "Moderate"
                            : "High"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-gray-600" />
                {t("label.advanced_actions_and_tools")}
              </CardTitle>
              <CardDescription>
                {t("label.advanced_campaign_management_and_diagnostic_tools")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button variant="outline" className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  {t("button.hard_collection_actions_export_data")}
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  {t("button.import_campaign")}
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  {t("button.advanced_filter")}
                </Button>
                <Button variant="outline" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {t("button.hard_collection_actions_generate_report")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="text-center py-8">
            <p className="text-gray-500">{t("label.dialer_settings_would_go_here")}</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Similar File Here Section */}
      <div className="mt-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {t("label.similar_file_here")}
          </h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              {t("button.refresh")}
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              {t("button.filter")}
            </Button>
          </div>
        </div>

        {/* Simple Grid Layout for Similar Files */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* File Card 1 */}
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-sm">{t("label.similar_record_1")}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {t("message.active")}
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.account")}</span>
                  <span className="font-mono">{t("label.acc_2024_101")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.name")}</span>
                  <span>{t("label.john_doe")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.amount")}</span>
                  <span className="font-medium text-green-600">$2,500</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    // Mock data for similar debtor
                    const mockDebtor: DebtorSearchResult = {
                      recordNo: "REC-101",
                      contractNo: "CON-2024-101",
                      cardNo: "CARD-101",
                      name: "John Doe",
                      client: "ABC Bank",
                      batchNo: "BATCH-101",
                      newIC: "123456789101",
                      oldIC: "123456-78-9101",
                      pinfl: "PINFL123456789101",
                      statusColor: "blue",
                      debtAmount: 2500.0,
                      fees: 250.0,
                      overdueDebt: 2500.0,
                      daysLate: 12,
                      paymentDueDate: "2024-01-03",
                      lastContactDate: "2024-01-15",
                      nextFollowUpDate: "2024-01-25",
                      contactPreference: "phone",
                      address: "789 Similar St, City, State 12347",
                      phoneNumber: "+1-555-0101",
                      email: "john.doe@email.com",
                      assignedCollector: "Agent Smith",
                      paymentHistory: 2,
                      riskScore: 70,
                      phoneAvailable: true,
                      emailAvailable: true,
                      smsAvailable: true,
                      predictiveScore: 65,
                      location: "Database C - Table: similar_debtors",
                    };
                    handleViewAccountDetails(mockDebtor);
                  }}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  {t("button.hard_collection_view_label")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockCall: CampaignCall = {
                      id: "similar-call-001",
                      campaignName: "Similar Files Campaign",
                      accountNumber: "ACC-2024-101",
                      contractNo: "CON-2024-101",
                      recordNo: "REC-101",
                      debtorName: "John Doe",
                      phoneNumber: "+1-555-0101",
                      callStatus: "completed",
                      priority: "medium",
                      hasDebtorRecord: true,
                      debtorData: {
                        recordNo: "REC-101",
                        contractNo: "CON-2024-101",
                        account: "ACC-2024-101",
                        cardNo: "CARD-101",
                        name: "John Doe",
                        client: "ABC Bank",
                        batchNo: "BATCH-101",
                        newIC: "123456789101",
                        oldIC: "123456-78-9101",
                        pinfl: "PINFL123456789101",
                        statusColor: "blue",
                        debtAmount: 2500.0,
                        fees: 250.0,
                        overdueDebt: 2500.0,
                        daysLate: 12,
                        paymentDueDate: "2024-01-03",
                        lastContactDate: "2024-01-15",
                        nextFollowUpDate: "2024-01-25",
                        contactPreference: "phone",
                        address: "789 Similar St, City, State 12347",
                        phoneNumber: "+1-555-0101",
                        email: "john.doe@email.com",
                        assignedCollector: "Agent Smith",
                        paymentHistory: 2,
                        riskScore: 70,
                        phoneAvailable: true,
                        emailAvailable: true,
                        smsAvailable: true,
                        predictiveScore: 65,
                        location: "Database C - Table: similar_debtors",
                      },
                    };
                    handleViewSimilarDebtors(mockCall);
                  }}
                >
                  <UserSearch className="h-3 w-3 mr-1" />
                  {t("button.similar")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* File Card 2 */}
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-sm">{t("label.similar_record_2")}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {t("label.pending")}
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.account")}</span>
                  <span className="font-mono">{t("label.acc_2024_102")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.name")}</span>
                  <span>{t("label.jane_smith")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.amount")}</span>
                  <span className="font-medium text-orange-600">$1,800</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockDebtor: DebtorSearchResult = {
                      recordNo: "REC-102",
                      contractNo: "CON-2024-102",
                      account: "ACC-2024-102",
                      cardNo: "CARD-102",
                      name: "Jane Smith",
                      client: "XYZ Credit Union",
                      batchNo: "BATCH-102",
                      newIC: "123456789102",
                      oldIC: "123456-78-9102",
                      pinfl: "PINFL123456789102",
                      statusColor: "yellow",
                      debtAmount: 1800.0,
                      fees: 180.0,
                      overdueDebt: 1800.0,
                      daysLate: 18,
                      paymentDueDate: "2023-12-25",
                      lastContactDate: "2024-01-12",
                      nextFollowUpDate: "2024-01-22",
                      contactPreference: "email",
                      address: "456 Similar Ave, City, State 12348",
                      phoneNumber: "+1-555-0102",
                      email: "jane.smith@email.com",
                      assignedCollector: "Agent Johnson",
                      paymentHistory: 1,
                      riskScore: 80,
                      phoneAvailable: true,
                      emailAvailable: true,
                      smsAvailable: false,
                      predictiveScore: 70,
                      location: "Database D - Table: similar_debtors",
                    };
                    handleViewAccountDetails(mockDebtor);
                  }}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  {t("button.hard_collection_view_label")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockCall: CampaignCall = {
                      id: "similar-call-002",
                      campaignName: "Similar Files Campaign",
                      accountNumber: "ACC-2024-102",
                      contractNo: "CON-2024-102",
                      recordNo: "REC-102",
                      debtorName: "Jane Smith",
                      phoneNumber: "+1-555-0102",
                      callStatus: "queued",
                      priority: "high",
                      hasDebtorRecord: true,
                      debtorData: {
                        recordNo: "REC-102",
                        contractNo: "CON-2024-102",
                        account: "ACC-2024-102",
                        cardNo: "CARD-102",
                        name: "Jane Smith",
                        client: "XYZ Credit Union",
                        batchNo: "BATCH-102",
                        newIC: "123456789102",
                        oldIC: "123456-78-9102",
                        pinfl: "PINFL123456789102",
                        statusColor: "yellow",
                        debtAmount: 1800.0,
                        fees: 180.0,
                        overdueDebt: 1800.0,
                        daysLate: 18,
                        paymentDueDate: "2023-12-25",
                        lastContactDate: "2024-01-12",
                        nextFollowUpDate: "2024-01-22",
                        contactPreference: "email",
                        address: "456 Similar Ave, City, State 12348",
                        phoneNumber: "+1-555-0102",
                        email: "jane.smith@email.com",
                        assignedCollector: "Agent Johnson",
                        paymentHistory: 1,
                        riskScore: 80,
                        phoneAvailable: true,
                        emailAvailable: true,
                        smsAvailable: false,
                        predictiveScore: 70,
                        location: "Database D - Table: similar_debtors",
                      },
                    };
                    handleViewSimilarDebtors(mockCall);
                  }}
                >
                  <UserSearch className="h-3 w-3 mr-1" />
                  {t("button.similar")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* File Card 3 */}
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-purple-600" />
                  <span className="font-medium text-sm">{t("label.similar_record_3")}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {t("label.completed")}
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.account")}</span>
                  <span className="font-mono">{t("label.acc_2024_103")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.name")}</span>
                  <span>{t("label.mike_johnson")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.amount")}</span>
                  <span className="font-medium text-red-600">$3,200</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockDebtor: DebtorSearchResult = {
                      recordNo: "REC-103",
                      contractNo: "CON-2024-103",
                      account: "ACC-2024-103",
                      cardNo: "CARD-103",
                      name: "Mike Johnson",
                      client: "DEF Finance",
                      batchNo: "BATCH-103",
                      newIC: "123456789103",
                      oldIC: "123456-78-9103",
                      pinfl: "PINFL123456789103",
                      statusColor: "red",
                      debtAmount: 3200.0,
                      fees: 320.0,
                      overdueDebt: 3200.0,
                      daysLate: 22,
                      paymentDueDate: "2023-12-17",
                      lastContactDate: "2024-01-08",
                      nextFollowUpDate: "2024-01-18",
                      contactPreference: "phone",
                      address: "321 Similar Blvd, City, State 12349",
                      phoneNumber: "+1-555-0103",
                      email: "mike.johnson@email.com",
                      assignedCollector: "Agent Davis",
                      paymentHistory: 0,
                      riskScore: 95,
                      phoneAvailable: true,
                      emailAvailable: false,
                      smsAvailable: true,
                      predictiveScore: 85,
                      location: "Database E - Table: similar_debtors",
                    };
                    handleViewAccountDetails(mockDebtor);
                  }}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  {t("button.hard_collection_view_label")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockCall: CampaignCall = {
                      id: "similar-call-003",
                      campaignName: "Similar Files Campaign",
                      accountNumber: "ACC-2024-103",
                      contractNo: "CON-2024-103",
                      recordNo: "REC-103",
                      debtorName: "Mike Johnson",
                      phoneNumber: "+1-555-0103",
                      callStatus: "failed",
                      priority: "high",
                      hasDebtorRecord: true,
                      debtorData: {
                        recordNo: "REC-103",
                        contractNo: "CON-2024-103",
                        account: "ACC-2024-103",
                        cardNo: "CARD-103",
                        name: "Mike Johnson",
                        client: "DEF Finance",
                        batchNo: "BATCH-103",
                        newIC: "123456789103",
                        oldIC: "123456-78-9103",
                        pinfl: "PINFL123456789103",
                        statusColor: "red",
                        debtAmount: 3200.0,
                        fees: 320.0,
                        overdueDebt: 3200.0,
                        daysLate: 22,
                        paymentDueDate: "2023-12-17",
                        lastContactDate: "2024-01-08",
                        nextFollowUpDate: "2024-01-18",
                        contactPreference: "phone",
                        address: "321 Similar Blvd, City, State 12349",
                        phoneNumber: "+1-555-0103",
                        email: "mike.johnson@email.com",
                        assignedCollector: "Agent Davis",
                        paymentHistory: 0,
                        riskScore: 95,
                        phoneAvailable: true,
                        emailAvailable: false,
                        smsAvailable: true,
                        predictiveScore: 85,
                        location: "Database E - Table: similar_debtors",
                      },
                    };
                    handleViewSimilarDebtors(mockCall);
                  }}
                >
                  <UserSearch className="h-3 w-3 mr-1" />
                  {t("button.similar")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* File Card 4 */}
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-orange-600" />
                  <span className="font-medium text-sm">{t("label.similar_record_4")}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {t("label.review")}
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.account")}</span>
                  <span className="font-mono">{t("label.acc_2024_104")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.name")}</span>
                  <span>{t("label.sarah_wilson")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("label.amount")}</span>
                  <span className="font-medium text-blue-600">$1,200</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockDebtor: DebtorSearchResult = {
                      recordNo: "REC-104",
                      contractNo: "CON-2024-104",
                      account: "ACC-2024-104",
                      cardNo: "CARD-104",
                      name: "Sarah Wilson",
                      client: "GHI Bank",
                      batchNo: "BATCH-104",
                      newIC: "123456789104",
                      oldIC: "123456-78-9104",
                      pinfl: "PINFL123456789104",
                      statusColor: "blue",
                      debtAmount: 1200.0,
                      fees: 120.0,
                      overdueDebt: 1200.0,
                      daysLate: 5,
                      paymentDueDate: "2024-01-09",
                      lastContactDate: "2024-01-14",
                      nextFollowUpDate: "2024-01-24",
                      contactPreference: "sms",
                      address: "654 Similar Dr, City, State 12350",
                      phoneNumber: "+1-555-0104",
                      email: "sarah.wilson@email.com",
                      assignedCollector: "Agent Wilson",
                      paymentHistory: 4,
                      riskScore: 45,
                      phoneAvailable: true,
                      emailAvailable: true,
                      smsAvailable: true,
                      predictiveScore: 50,
                      location: "Database F - Table: similar_debtors",
                    };
                    handleViewAccountDetails(mockDebtor);
                  }}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  {t("button.hard_collection_view_label")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => {
                    const mockCall: CampaignCall = {
                      id: "similar-call-004",
                      campaignName: "Similar Files Campaign",
                      accountNumber: "ACC-2024-104",
                      contractNo: "CON-2024-104",
                      recordNo: "REC-104",
                      debtorName: "Sarah Wilson",
                      phoneNumber: "+1-555-0104",
                      callStatus: "connected",
                      priority: "low",
                      hasDebtorRecord: true,
                      debtorData: {
                        recordNo: "REC-104",
                        contractNo: "CON-2024-104",
                        account: "ACC-2024-104",
                        cardNo: "CARD-104",
                        name: "Sarah Wilson",
                        client: "GHI Bank",
                        batchNo: "BATCH-104",
                        newIC: "123456789104",
                        oldIC: "123456-78-9104",
                        pinfl: "PINFL123456789104",
                        statusColor: "blue",
                        debtAmount: 1200.0,
                        fees: 120.0,
                        overdueDebt: 1200.0,
                        daysLate: 5,
                        paymentDueDate: "2024-01-09",
                        lastContactDate: "2024-01-14",
                        nextFollowUpDate: "2024-01-24",
                        contactPreference: "sms",
                        address: "654 Similar Dr, City, State 12350",
                        phoneNumber: "+1-555-0104",
                        email: "sarah.wilson@email.com",
                        assignedCollector: "Agent Wilson",
                        paymentHistory: 4,
                        riskScore: 45,
                        phoneAvailable: true,
                        emailAvailable: true,
                        smsAvailable: true,
                        predictiveScore: 50,
                        location: "Database F - Table: similar_debtors",
                      },
                    };
                    handleViewSimilarDebtors(mockCall);
                  }}
                >
                  <UserSearch className="h-3 w-3 mr-1" />
                  {t("button.similar")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Call Details Dialog */}
      <Dialog open={showCallDetails} onOpenChange={setShowCallDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("label.call_details")}</DialogTitle>
            <DialogDescription>
              {t("label.detailed_information_about_the_selected_call")}
            </DialogDescription>
          </DialogHeader>
          {selectedCall && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.contact_name")}</Label>
                  <p className="font-medium">{selectedCall.debtorName}</p>
                </div>
                <div>
                  <Label>{t("label.phone_number")}</Label>
                  <p className="font-medium">{selectedCall.phoneNumber}</p>
                </div>
                <div>
                  <Label>{t("label.campaign")}</Label>
                  <p className="font-medium">{selectedCall.campaignName}</p>
                </div>
                <div>
                  <Label>{t("label.call_status")}</Label>
                  <Badge
                    className={getCallStatusColor(selectedCall.callStatus)}
                  >
                    {selectedCall.callStatus.replace("_", " ")}
                  </Badge>
                </div>
                {selectedCall.accountNumber && (
                  <div>
                    <Label>{t("label.account_number")}</Label>
                    <p className="font-mono">{selectedCall.accountNumber}</p>
                  </div>
                )}
                {selectedCall.contractNo && (
                  <div>
                    <Label>{t("label.contract_number")}</Label>
                    <p className="font-mono text-blue-600">
                      {selectedCall.contractNo}
                    </p>
                  </div>
                )}
                {selectedCall.recordNo && (
                  <div>
                    <Label>{t("label.record_number")}</Label>
                    <p className="font-mono">{selectedCall.recordNo}</p>
                  </div>
                )}
                {selectedCall.agentName && (
                  <div>
                    <Label>{t("label.assigned_agent")}</Label>
                    <p className="font-medium">{selectedCall.agentName}</p>
                  </div>
                )}
                {selectedCall.debtAmount && (
                  <div>
                    <Label>{t("button.debt_amount")}</Label>
                    <p className="font-medium">
                      ${selectedCall.debtAmount.toLocaleString()}
                    </p>
                  </div>
                )}
                {selectedCall.startTime && (
                  <div>
                    <Label>{t("label.start_time")}</Label>
                    <p className="font-medium">
                      {new Date(selectedCall.startTime).toLocaleString()}
                    </p>
                  </div>
                )}
                {selectedCall.duration && (
                  <div>
                    <Label>{t("button.duration")}</Label>
                    <p className="font-medium">
                      {Math.floor(selectedCall.duration / 60)}:
                      {(selectedCall.duration % 60).toString().padStart(2, "0")}
                    </p>
                  </div>
                )}
                {selectedCall.disposition && (
                  <div>
                    <Label>{t("label.disposition")}</Label>
                    <p className="font-medium">
                      {selectedCall.disposition.replace("_", " ")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCallDetails(false)}>
              {t("button.close")}
            </Button>
            {selectedCall?.hasDebtorRecord && (
              <Button
                onClick={() => {
                  setShowCallDetails(false);
                  handleViewDebtorDetails(selectedCall);
                }}
              >
                {t("button.view_debtor_details")}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Similar Debtors Dialog */}
      <Dialog open={showSimilarDebtors} onOpenChange={setShowSimilarDebtors}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserSearch className="h-5 w-5 text-orange-600" />
              {t("label.similar_debtors_analysis")}
            </DialogTitle>
            <DialogDescription>
              {selectedDebtorForSimilar && (
                <div className="bg-blue-50 p-3 rounded-lg mt-2">
                  <div className="text-sm">
                    <strong>{t("label.searching_for_debtors_similar_to")}</strong>{" "}
                    {selectedDebtorForSimilar.name}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {t("label.ic")}{" "}
                    {selectedDebtorForSimilar.newIC ||
                      selectedDebtorForSimilar.oldIC}{" "}
                    {t("label.pinfl")} {selectedDebtorForSimilar.pinfl}
                  </div>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {similarDebtorsLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin mx-auto text-orange-600 mb-4" />
                  <p className="text-lg font-medium">
                    {t("label.searching_for_similar_debtors")}
                  </p>
                  <p className="text-sm text-gray-500">
                    {t("label.analyzing_names_ic_numbers_and_pinfl_matches")}
                  </p>
                </div>
              </div>
            ) : similarDebtors.length === 0 ? (
              <div className="text-center py-12">
                <UserSearch className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {t("message.no_similar_debtors_found")}
                </h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {t("label.no_debtors_with_matching_names_ic_numbers_or_pinfl_were_foun")}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary Header */}
                <div className="bg-gradient-to-r from-orange-50 to-blue-50 p-4 rounded-lg border">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {t("label.found")} {similarDebtors.length} {t("label.similar_debtor")}
                        {similarDebtors.length !== 1 ? "s" : ""}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {t("label.potential_matches_based_on_identity_information")}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-orange-600">
                        {similarDebtors.length}
                      </div>
                      <div className="text-xs text-gray-500">{t("label.records")}</div>
                    </div>
                  </div>
                </div>

                {/* Simple Grid Layout */}
                <div className="grid gap-4">
                  {similarDebtors.map((debtor) => {
                    
                    // Determine match type
                    const matchTypes = [];
                    if (selectedDebtorForSimilar) {
                      if (debtor.name === selectedDebtorForSimilar.name)
                        matchTypes.push("Name");
                      if (
                        debtor.newIC === selectedDebtorForSimilar.newIC ||
                        debtor.oldIC === selectedDebtorForSimilar.oldIC
                      )
                        matchTypes.push("IC");
                      if (debtor.pinfl === selectedDebtorForSimilar.pinfl)
                        matchTypes.push("PINFL");
                    }

                    return (
                      <Card
                        key={debtor.recordNo}
                        className="p-4 hover:shadow-md transition-shadow border-l-4 border-l-orange-400"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="bg-orange-100 p-2 rounded-full">
                              <User className="h-4 w-4 text-orange-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-lg text-gray-900">
                                {debtor.name}
                              </h4>
                              <div className="flex gap-2 mt-1">
                                {matchTypes.map((type) => (
                                  <Badge
                                    key={type}
                                    className="text-xs bg-orange-100 text-orange-800 border-orange-200"
                                  >
                                    {type} {t("label.match")}
                                  </Badge>
                                ))}
                                <Badge
                                  className={getDaysLateColor(
                                    debtor.daysLate || 0,
                                  )}
                                >
                                  {getDaysLateLabel(debtor.daysLate || 0)}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">
                              ${debtor.debtAmount.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500">
                              {t("label.outstanding")}
                            </div>
                          </div>
                        </div>

                        {/* Simple Two-Column Layout */}
                        <div className="grid grid-cols-2 gap-6">
                          {/* Left Column - Identity & Account */}
                          <div className="space-y-3">
                            <div>
                              <h5 className="text-sm font-medium text-gray-700 mb-2">
                                {t("label.identity_information")}
                              </h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">{t("label.new_ic")}</span>
                                  <span
                                    className={`font-mono ${matchTypes.includes("IC") ? "text-orange-600 font-semibold" : "text-gray-900"}`}
                                  >
                                    {debtor.newIC}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">{t("label.old_ic")}</span>
                                  <span
                                    className={`font-mono ${matchTypes.includes("IC") ? "text-orange-600 font-semibold" : "text-gray-900"}`}
                                  >
                                    {debtor.oldIC}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">{t("label.pinfl")}</span>
                                  <span
                                    className={`font-mono ${matchTypes.includes("PINFL") ? "text-orange-600 font-semibold" : "text-gray-900"}`}
                                  >
                                    {debtor.pinfl}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <h5 className="text-sm font-medium text-gray-700 mb-2">
                                {t("label.account_details")}
                              </h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    {t("label.account")}
                                  </span>
                                  <span className="font-mono text-blue-600">
                                    {debtor.account}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    {t("label.contract")}
                                  </span>
                                  <span className="font-mono text-blue-600">
                                    {debtor.contractNo}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">{t("label.record")}</span>
                                  <span className="font-mono text-gray-600">
                                    {debtor.recordNo}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Right Column - Contact & Financial */}
                          <div className="space-y-3">
                            <div>
                              <h5 className="text-sm font-medium text-gray-700 mb-2">
                                {t("label.contact_information")}
                              </h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex items-center gap-2">
                                  <Phone className="h-3 w-3 text-blue-500" />
                                  <span>{debtor.phoneNumber}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Mail className="h-3 w-3 text-blue-500" />
                                  <span className="truncate">
                                    {debtor.email}
                                  </span>
                                </div>
                                <div className="flex items-start gap-2">
                                  <MapPin className="h-3 w-3 text-purple-500 mt-0.5" />
                                  <span className="text-xs text-gray-600 leading-tight">
                                    {debtor.address}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <h5 className="text-sm font-medium text-gray-700 mb-2">
                                {t("label.financial_details")}
                              </h5>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">{t("label.client")}</span>
                                  <span className="font-medium">
                                    {debtor.client}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    {t("label.risk_score")}
                                  </span>
                                  <span className="font-medium">
                                    {debtor.riskScore}/100
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    {t("label.payments")}
                                  </span>
                                  <span>{debtor.paymentHistory}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Database Location */}
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <MapPin className="h-3 w-3" />
                              <span>{debtor.location}</span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setShowSimilarDebtors(false);
                                  handleViewAccountDetails(debtor);
                                }}
                                className="text-green-600 hover:text-green-700 h-8"
                              >
                                <CreditCard className="h-3 w-3 mr-1" />
                                {t("label.account")}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setShowSimilarDebtors(false);
                                  handleNavigateToDebtor(debtor);
                                }}
                                className="text-blue-600 hover:text-blue-700 h-8"
                              >
                                <ExternalLink className="h-3 w-3 mr-1" />
                                {t("button.details")}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex justify-between">
            <div className="text-sm text-gray-500">
              {similarDebtors.length > 0 &&
                `${similarDebtors.length} similar records found`}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowSimilarDebtors(false)}
              >
                {t("button.close")}
              </Button>
              {similarDebtors.length > 0 && (
                <Button
                  onClick={() => {
                    
                    // Export or print functionality could go here
                    toast({
                      title: t("button.export_similar_debtors"),
                      description: t("button.similar_debtors_data_exported_successfully"),
                    });
                  }}
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.export_results")}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enhanced Account Details Dialog - Simple Design */}
      <Dialog open={showAccountDetails} onOpenChange={setShowAccountDetails}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-green-600" />
              {t("label.account_overview")}
            </DialogTitle>
            <DialogDescription>
              {selectedAccountDebtor && (
                <div className="bg-green-50 p-3 rounded-lg mt-2">
                  <div className="text-sm">
                    <strong>{t("label.account_details_for")}</strong>{" "}
                    {selectedAccountDebtor.name}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {t("label.account")} {selectedAccountDebtor.account} {t("label.client")}{" "}
                    {selectedAccountDebtor.client}
                  </div>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          {selectedAccountDebtor && (
            <div className="space-y-4">
              {/* Header Summary Card */}
              <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-l-green-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-full">
                      <User className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {selectedAccountDebtor.name}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <Badge
                          className={getDaysLateColor(
                            selectedAccountDebtor.daysLate || 0,
                          )}
                        >
                          {getDaysLateLabel(
                            selectedAccountDebtor.daysLate || 0,
                          )}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {t("label.client")} {selectedAccountDebtor.client}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-600">
                      ${selectedAccountDebtor.debtAmount.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500">
                      {t("label.outstanding_debt")}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Main Content - Three Column Layout */}
              <div className="grid grid-cols-3 gap-6">
                {/* Column 1: Identity & Personal */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-4 flex items-center gap-2 text-blue-600">
                    <User className="h-4 w-4" />
                    {t("label.identity_information")}
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.new_ic_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded border font-mono text-sm">
                        {selectedAccountDebtor.newIC}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.old_ic_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded border font-mono text-sm">
                        {selectedAccountDebtor.oldIC}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.pinfl")}
                      </Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded border font-mono text-sm">
                        {selectedAccountDebtor.pinfl}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.assigned_collector")}
                      </Label>
                      <div className="mt-1 text-sm font-medium">
                        {selectedAccountDebtor.assignedCollector}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Column 2: Account & Product */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-4 flex items-center gap-2 text-green-600">
                    <CreditCard className="h-4 w-4" />
                    {t("label.account_details")}
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.account_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-blue-50 rounded border font-mono text-sm text-blue-700">
                        {selectedAccountDebtor.account}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.card_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-blue-50 rounded border font-mono text-sm text-blue-700">
                        {selectedAccountDebtor.cardNo}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.contract_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-blue-50 rounded border font-mono text-sm text-blue-700">
                        {selectedAccountDebtor.contractNo}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.record_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded border font-mono text-sm">
                        {selectedAccountDebtor.recordNo}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.batch_number")}
                      </Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded border font-mono text-sm">
                        {selectedAccountDebtor.batchNo}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Column 3: Financial & Risk */}
                <Card className="p-4">
                  <h4 className="font-semibold mb-4 flex items-center gap-2 text-purple-600">
                    <DollarSign className="h-4 w-4" />
                    {t("label.financial_profile")}
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.risk_assessment")}
                      </Label>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-green-400 to-red-500 h-2 rounded-full"
                            style={{
                              width: `${selectedAccountDebtor.riskScore}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold">
                          {selectedAccountDebtor.riskScore}/100
                        </span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("button.payment_history")}
                      </Label>
                      <div className="mt-1 text-lg font-semibold text-blue-600">
                        {selectedAccountDebtor.paymentHistory} {t("label.payments")}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.predictive_score")}
                      </Label>
                      <div className="mt-1 text-lg font-semibold text-green-600">
                        {selectedAccountDebtor.predictiveScore}%
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.last_contact")}
                      </Label>
                      <div className="mt-1 text-sm">
                        {selectedAccountDebtor.lastContactDate}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.next_follow_up")}
                      </Label>
                      <div className="mt-1 text-sm font-medium text-orange-600">
                        {selectedAccountDebtor.nextFollowUpDate}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Contact Information - Simple Layout */}
              <Card className="p-4">
                <h4 className="font-semibold mb-4 flex items-center gap-2 text-indigo-600">
                  <Phone className="h-4 w-4" />
                  {t("label.contact_and_communication")}
                </h4>
                <div className="grid grid-cols-2 gap-6">
                  {/* Contact Details */}
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.phone_number")}
                      </Label>
                      <div className="mt-1 flex items-center gap-2 p-2 bg-blue-50 rounded border">
                        <Phone className="h-4 w-4 text-blue-600" />
                        <span className="font-medium">
                          {selectedAccountDebtor.phoneNumber}
                        </span>
                        <Badge
                          variant={
                            selectedAccountDebtor.phoneAvailable
                              ? "default"
                              : "secondary"
                          }
                          className="ml-auto"
                        >
                          {selectedAccountDebtor.phoneAvailable
                            ? "Available"
                            : "Unavailable"}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.email_address")}
                      </Label>
                      <div className="mt-1 flex items-center gap-2 p-2 bg-blue-50 rounded border">
                        <Mail className="h-4 w-4 text-blue-600" />
                        <span className="font-medium truncate">
                          {selectedAccountDebtor.email}
                        </span>
                        <Badge
                          variant={
                            selectedAccountDebtor.emailAvailable
                              ? "default"
                              : "secondary"
                          }
                          className="ml-auto"
                        >
                          {selectedAccountDebtor.emailAvailable
                            ? "Available"
                            : "Unavailable"}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.sms_capability")}
                      </Label>
                      <div className="mt-1 flex items-center gap-2 p-2 bg-blue-50 rounded border">
                        <span className="text-sm">{t("label.sms_service")}</span>
                        <Badge
                          variant={
                            selectedAccountDebtor.smsAvailable
                              ? "default"
                              : "secondary"
                          }
                        >
                          {selectedAccountDebtor.smsAvailable
                            ? "Available"
                            : "Unavailable"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Address & Preferences */}
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.address")}
                      </Label>
                      <div className="mt-1 p-2 bg-gray-50 rounded border">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-purple-600 mt-0.5" />
                          <span className="text-sm leading-relaxed">
                            {selectedAccountDebtor.address}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.contact_preference")}
                      </Label>
                      <div className="mt-1 p-2 bg-green-50 rounded border">
                        <span className="text-sm font-medium text-green-700 capitalize">
                          {selectedAccountDebtor.contactPreference}
                        </span>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {t("label.database_location")}
                      </Label>
                      <div className="mt-1 p-2 bg-purple-50 rounded border">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-purple-600" />
                          <span className="text-xs font-mono text-purple-700">
                            {selectedAccountDebtor.location}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          <DialogFooter className="flex justify-between">
            <div className="flex items-center gap-4">
              {selectedAccountDebtor && (
                <div className="text-sm text-gray-500">
                  {t("label.account")} {selectedAccountDebtor.account} {t("label.days_late")}{" "}
                  {selectedAccountDebtor.daysLate}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowAccountDetails(false)}
              >
                {t("button.close")}
              </Button>
              {selectedAccountDebtor && (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      
                      // Copy account number to clipboard
                      navigator.clipboard.writeText(
                        selectedAccountDebtor?.account || "",
                      );
                      toast({
                        title: t("button.account_number_copied"),
                        description: `${selectedAccountDebtor.account} copied to clipboard`,
                      });
                    }}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    {t("button.copy_account")}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowAccountDetails(false);
                      handleViewSimilarDebtors({
                        id: "temp",
                        campaignName: "Account View",
                        debtorName: selectedAccountDebtor.name,
                        phoneNumber: selectedAccountDebtor.phoneNumber,
                        callStatus: "completed" as const,
                        priority:
                          selectedAccountDebtor.daysLate > 30
                            ? "high"
                            : selectedAccountDebtor.daysLate > 15
                              ? "medium"
                              : "low",
                        hasDebtorRecord: true,
                        debtorData: selectedAccountDebtor,
                      });
                    }}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    {t("button.view_similar")}
                  </Button>
                </>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EnhancedDialerOverview;

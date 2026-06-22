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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import apiClient from "@/lib/api.ts";
import { ApiResponse } from "@/types/api.ts";
import {
  BarChart3,
  Calendar,
  Clock,
  Copy,
  Eye,
  Filter,
  Headphones,
  Image,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneCall,
  Play,
  RefreshCw,
  Settings,
  StopCircle,
  Target,
  Timer,
  TrendingUp,
  Upload,
  Users,
  Volume2,
  XCircle
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePhoneDialer } from "../contexts/PhoneDialerContext";
// import {AgentStatus} from "@/Interfaces/Agent.interface.ts";
import AccountDetailsModal from "@/components/AccountDetailsModal.tsx";
import CampaignCallingDialog from "@/components/CampaignCallingDialog.tsx";
import SendSMSModal from "@/components/SendSMSModal.tsx";
import { SimilarPinflModal } from "@/components/SimilarPinflModal.tsx";
import { useApp } from "@/contexts/AppContext.tsx";
import { AuthContextType, useAuth } from "@/contexts/AuthContext.tsx";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSocket } from "@/contexts/SocketContext.tsx";
import {
  DebtorSearchResult,
  defaultDebtor,
} from "@/Interfaces/DebtorInterface.ts";
import {
  callRequest,
  connectUA,
  endCall,
  viciDialRequest
} from "@/lib/sip.ts";
import { BarChart } from "recharts";
import CampaignRecyclePanel from "./CampaignRecyclePanel";
import { CompletePagination } from "./ui/pagination";
import {User} from "@/types/user.ts";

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
  totalContacts: number;
  predictiveRatio: number;
  lastUpdateTime: Date;
}

export interface CampaignStats {
  id: string;
  name: string;
  totalContacts: number;
  contactsRemaining: number;
  successRate: number | string;
  avgTalkTime: number;
  priority: "high" | "medium" | "low";
  status: "active" | "paused" | "completed" | "pending" | "stopped" | "ready" | string;
  scheduleTime?: string | Date | null;
  users?: User[]
}

interface AgentStatus {
  id: string;
  name: string;
  ext: number;
  status: 'active' | "available" | "on_call" | "busy" | "offline";
  callsHandled: number;
  totalTalkTime: number;
  lastActivity: Date;
  currentCall?: {
    duration: number;
    contact: string;
    disposition?: string;
  };
}

interface DialerSettings {
  dialingMode: "progressive" | "predictive" | "preview";
  callsPerAgent: number;
  maxDialingRatio: number;
  abandonRate: number;
  retryAttempts: number;
  callTimeout: number;
  recordCalls: boolean;
  enableAMD: boolean;
  enableCallBlending: boolean;
}

interface SimilarRecord {
  id: string;
  name: string;
  account: string;
  amount: number;
  status: "Active" | "Pending" | "Completed" | "Review";
  image?: string;
}

interface CallPopupData {
  contactName: string;
  phoneNumber: string;
  account: string;
  pinfl: string;
  amount: number;
  status: string;
  lastContact?: string;
  notes?: string;
}

const DialerPageView: React.FC = () => {
  const { agents: contextAgents, agentsLoading } = useApp();
  const authContext: AuthContextType = useAuth();
  const socket = useSocket();
  const { t } = useLanguage();
  const { user, permissions } = authContext;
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
    totalContacts: 0,
    predictiveRatio: 2.5,
    lastUpdateTime: new Date(),
  });

  const [selectedCampaign, setSelectedCampaign] = useState<string>("");
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [availableCampaigns, setAvailableCampaigns] = useState<CampaignStats[]>(
    [],
  );
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([]);
  const [dialerSettings, setDialerSettings] = useState<DialerSettings>({
    dialingMode: "predictive",
    callsPerAgent: 3,
    maxDialingRatio: 3.0,
    abandonRate: 5,
    retryAttempts: 3,
    callTimeout: 30,
    recordCalls: true,
    enableAMD: true,
    enableCallBlending: false,
  });

  const [loadingCampaigns, setLoadingCampaigns] = useState<boolean>(true);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(true);
  const [loadingAgents, setLoadingAgents] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [isPausing, setIsPausing] = useState<boolean>(false);
  const [isStopping, setIsStopping] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [realTimeEnabled, setRealTimeEnabled] = useState<boolean>(true);
  // Filter states
  const [campaignStatusFilter, setCampaignStatusFilter] =
    useState<string>("all");
  const [campaignPriorityFilter, setCampaignPriorityFilter] =
    useState<string>("all");
  const [campaignSearchFilter, setCampaignSearchFilter] = useState<string>("");

  const [campaignsPage, setCampaignsPage] = useState<number>(1);
  const [campaignsPerPage, setCampaignsPerPage] = useState<number>(10);
  const [agentStatusFilter, setAgentStatusFilter] = useState<string>("all");
  const [agentSearchFilter, setAgentSearchFilter] = useState<string>("");
  const [showFilters, setShowFilters] = useState<{ [key: string]: boolean }>({
    campaigns: false,
    agents: false,
  });
  const [activeCampaignPopover, setActiveCampaignPopover] =
    useState<string | null>(null);

  // Similar records state
  const [similarRecords, setSimilarRecords] = useState<SimilarRecord[]>([]);
  const [loadingSimilarRecords, setLoadingSimilarRecords] =
    useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Similar PINFL records state
  const [similarPinflRecords, setSimilarPinflRecords] = useState<
    SimilarRecord[]
  >([]);
  const [loadingSimilarPinfl, setLoadingSimilarPinfl] =
    useState<boolean>(false);
  const [showSimilarPinfl, setShowSimilarPinfl] = useState<boolean>(false);

  // Call popup state
  const [showCallPopup, setShowCallPopup] = useState<boolean>(false);
  const [currentCallData, setCurrentCallData] = useState<CallPopupData | null>(
    null,
  );
  const [callDuration, setCallDuration] = useState<number>(0);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [callEndedTime, setCallEndedTime] = useState<number>(0);
  const [isCallEnded, setIsCallEnded] = useState<boolean>(false);

  // Call control states
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [micVolume, setMicVolume] = useState<number>(71);
  const [speakerVolume, setSpeakerVolume] = useState<number>(75);
  const [callDisposition, setCallDisposition] = useState<string>("");
  const [callRemark, setCallRemark] = useState<string>("");
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Phone call bar states
  const [currentPhoneNumber, setCurrentPhoneNumber] = useState<string>("");
  const [currentContactName, setCurrentContactName] = useState<string>(
    user?.name || "",
  );
  const [isPhoneCallBarMuted, setIsPhoneCallBarMuted] =
    useState<boolean>(false);
  const [isSimilarPinflOpen, setIsSimilarPinflOpen] = useState<boolean>(false);
  const [isOnHold, setIsOnHold] = useState<boolean>(false);
  const [phoneCallBarStatus, setPhoneCallBarStatus] = useState<string>("ready");
  const [callStatus, setCallStatus] = useState<string>("dialing");
  const audioRef = useRef<HTMLAudioElement>(null);
  const completionUpdateInFlightRef = useRef<Set<string>>(new Set());
  const completionAlreadyMarkedRef = useRef<Set<string>>(new Set());
  const { toast } = useToast();
  const { registerCallbackHandler, unregisterCallbackHandler } =
    usePhoneDialer();
  const viciDialerUser = import.meta.env.VITE_VICIDIALER_USER;
  const viciDialerPassword = import.meta.env.VITE_VICIDIALER_PASSWORD;
  const viciDialerUrl = import.meta.env.VITE_VICIDIALER_URL;
  const viciDialerPythonUrl = import.meta.env.VITE_VICIDIALER_PYTHON_URL;

  const [isCallingDialogOpen, setIsCallingDialogOpen] =
    useState<boolean>(false);
  const [isAccountDetailOpen, setIsAccountDetailOpen] =
    useState<boolean>(false);
  const [debtor, setDebtor] = useState<DebtorSearchResult>(defaultDebtor);
  // Active Calls state
  const [activeCalls, setActiveCalls] = useState<Array<{
    id: string;
    agentName: string;
    contactName: string;
    phoneNumber: string;
    duration: number;
    status: 'connected' | 'on_hold' | 'ringing';
    startTime: Date;
    isMuted: boolean;
    isRecording: boolean;
  }>>([]);
  const [loadingActiveCalls, setLoadingActiveCalls] = useState<boolean>(false);
  const mappedAgentStatuses: AgentStatus[] = useMemo(() => {
    const list = Array.isArray(contextAgents) ? contextAgents : [];
    const normalizeStatus = (raw: any): AgentStatus["status"] => {
      const s = String(raw ?? "").toLowerCase();
      if (s === "active") return "active";
      if (s === "available") return "available";
      if (s === "on call" || s === "on_call" || s === "oncall") return "on_call";
      if (s === "break" || s === "busy") return "busy";
      return "offline";
    };

    return list
        .map((a: any) => {
          const extRaw = a?.ext ?? a?.extension ?? a?.user_ext;
          const ext = Number(extRaw);
          if (!Number.isFinite(ext) || ext <= 0) return null;
          return {
            id: String(a?.id ?? ""),
            name: String(a?.name ?? a?.username ?? a?.id ?? ""),
            ext,
            status: normalizeStatus(a?.status ?? a?.liveStatus),
            callsHandled: Number(a?.callsHandled ?? 0),
            totalTalkTime: Number(a?.totalTalkTime ?? 0),
            lastActivity: a?.lastActivity ? new Date(a.lastActivity) : new Date(),
          } as AgentStatus;
        })
        .filter(Boolean) as AgentStatus[];
  }, [contextAgents]);

  useEffect(() => {
    // Simulate fetching available campaigns
    fetchCampaigns();
    fetchStatus();

    const handleBeforeUnload = () => {
      // console.log('handleBeforeUnload');
      navigator.sendBeacon(
          `${import.meta.env.VITE_VICIDIALER_URL}/vicidial/non_agent_api.php?source=test&function=update_remote_agent&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user?.ext}&status=INACTIVE`,
      );
      // socket.emit('call_update',{ callId: 'string', status: "string" })
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };

  },  []);

  useEffect(() => {
    setLoadingAgents(agentsLoading);
  }, [agentsLoading]);

  useEffect(() => {
    setAgentStatuses(mappedAgentStatuses);
    if (mappedAgentStatuses.length > 0) {
      setLoadingActiveCalls(true);
      fetchActiveCalls(mappedAgentStatuses);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mappedAgentStatuses]);
  const fetchActiveCalls = async (agents: AgentStatus[]) => {
    
    try {
      if(agents.length === 0) agents = agentStatuses;
      await new Promise((resolve) => setTimeout(resolve, 800));
      const callResponse: ApiResponse = await apiClient.get(`${API_ENDPOINTS.CAMPAIGN}/calls/active`);
      if(callResponse.success){
        agentStatuses.map(agent => {
          let callAgent = callResponse.data.find((call: { agentExt: number; }) => call.agentExt == agent.ext);
            if(callAgent){
              agent.status = callAgent.agentStatus;
            }
            return agent;
        })
        const ACalls = callResponse.data.filter( (call: { id: string; }) => call.id != null).map( (call: { agentName: string; agentExt: number; }) => {
            call.agentName = agents.find( agent => agent.ext == call.agentExt )?.name || "";
            return call
        })
        setActiveCalls(ACalls);
      }
    } catch (err) {
      setError(t("message.failed_to_fetch_active_calls"));
    } finally {
      setLoadingActiveCalls(false);
    }
  };   // Simulate fetching active calls

  const fetchCampaigns = async () => {
    
    try {
      // Fetch all campaigns so admins can see running/completed/pending at a glance.
      // Client-side filters control what the user is looking at.
      let endpoint: string = `${API_ENDPOINTS.CAMPAIGN}`;
      const params = new URLSearchParams();
      if (user?.role_slug != "director" && user?.id != null) {
        params.set("users.id", String(user.id));
      }
      const qs = params.toString();
      if (qs) endpoint += `?${qs}`;
      const response: ApiResponse = await apiClient.get(endpoint);
      if (response.success) {
        setAvailableCampaigns(response.data);
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (err) {
      setError(t("message.failed_to_fetch_campaigns"));
    } finally {
      setLoadingCampaigns(false);
    }
  };

  // Simulate fetching initial dialer status
  const fetchStatus = async () => {
    
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      setDialerStatus({
        status: "idle",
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
        totalContacts: 1250,
        predictiveRatio: 2.5,
        lastUpdateTime: new Date(),
      });
    } catch (err) {
      setError(t("message.failed_to_fetch_dialer_status"));
    } finally {
      setLoadingStatus(false);
    }
  };
  // console.log('Component rendered');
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
      if(permissions.includes("view_team_management")){
        fetchActiveCalls(agentStatuses);
      }
      getActiveCampaignStats(selectedCampaign);
    }, 5000);

    return () => clearInterval(interval);
  }, [realTimeEnabled, selectedCampaign,agentStatuses]);

  // Call timer effect
  useEffect(() => {
    if (!isCallActive) return;

    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isCallActive]);

  // Active calls real-time duration update
  useEffect(() => {
    if (activeCalls.length === 0) return;
    const interval = setInterval(() => {
      setActiveCalls(prev => prev.map(call => ({
        ...call,
        duration: call.duration + 1
      })));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeCalls.length]);
  /*
    Disable due to unstop able rendering
  // Register phone dialer callback handler
  useEffect(() => {
    registerCallbackHandler(handleNotificationCallback);

    return () => {
      unregisterCallbackHandler(handleNotificationCallback);
    };
  }, [registerCallbackHandler, unregisterCallbackHandler]);
*/

  // // Keyboard shortcuts for call popup
  useEffect(() => {
    if (!showCallPopup) return;

    const handleKeyPress = (event: KeyboardEvent) => {
      // ESC to end call or close popup
      if (event.key === "Escape") {
        if (isCallEnded) {
          handleCloseCallPopup();
        } else {
          handleEndCall();
        }
      }
      // M to toggle mute (only during active call)
      if ((event.key === "m" || event.key === "M") && !isCallEnded) {
        if (!event.ctrlKey && !event.altKey) {
          event.preventDefault();
          handleMuteCall();
        }
      }
      // T for transfer (only during active call)
      if ((event.key === "t" || event.key === "T") && !isCallEnded) {
        if (!event.ctrlKey && !event.altKey) {
          event.preventDefault();
          handleTransferCall();
        }
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [showCallPopup, isMuted]);
  // // Global keyboard shortcuts for phone call bar
  useEffect(() => {
    const handleGlobalKeyPress = (event: KeyboardEvent) => {
      // Only handle global shortcuts when call popup is not open
      if (showCallPopup) return;

      if (event.ctrlKey && event.shiftKey) {
        switch (event.key.toLowerCase()) {
          case "c":
            // Ctrl+Shift+C to connect
            if (phoneCallBarStatus === "ready") {
              event.preventDefault();
              handlePhoneCallBarCall();
            }
            break;
          case "d":
            // Ctrl+Shift+D to disconnect
            if (phoneCallBarStatus !== "ready") {
              event.preventDefault();
              handlePhoneCallBarDisconnect();
            }
            break;
          case "m":
            // Ctrl+Shift+M to mute/unmute
            if (phoneCallBarStatus !== "ready") {
              event.preventDefault();
              handlePhoneCallBarMute();
            }
            break;
          case "h":
            // Ctrl+Shift+H to hold/resume
            if (
              phoneCallBarStatus === "connected" ||
              phoneCallBarStatus === "on_hold"
            ) {
              event.preventDefault();
              handlePhoneCallBarHold();
            }
            break;
        }
      }
    };

    document.addEventListener("keydown", handleGlobalKeyPress);
    return () => document.removeEventListener("keydown", handleGlobalKeyPress);
  }, [phoneCallBarStatus, showCallPopup]);

  useEffect(() => {
    getActiveCampaignStats(selectedCampaign);
  }, [selectedCampaign]);
  const getActiveCampaignStats = async (campaignId: string) => {
    if (!campaignId) return;
    setDialerStatus((prev) => {
      const totalContacts =
        availableCampaigns.find((c) => String(c.id) === String(campaignId))
          ?.totalContacts || 0;
      return { ...prev, totalContacts };
    });

    let response: any;
    try {
      response = await viciDialRequest(
        `${viciDialerPythonUrl}/api/campaigns/${campaignId}/hopper/remaining`,
      );
    } catch {
      return;
    }

    const remainingRaw =
      response?.hopper_remaining ??
      response?.hopperRemaining ??
      response?.remaining ??
      response?.data?.hopper_remaining ??
      0;
    const remaining = Number(remainingRaw);
    const safeRemaining = Number.isFinite(remaining) ? remaining : 0;

    setDialerStatus((prev) => ({
      ...prev,
      queueSize: safeRemaining,
    }));

    // Keep UI in sync with hopper remaining
    setAvailableCampaigns((prev) =>
      prev.map((c) =>
        String(c.id) === String(campaignId)
          ? { ...c, contactsRemaining: safeRemaining }
          : c,
      ),
    );

    // When hopper indicates there is nothing left, mark the campaign completed.
    if (safeRemaining > 0) return;
    const idKey = String(campaignId);
    if (completionAlreadyMarkedRef.current.has(idKey)) return;
    if (completionUpdateInFlightRef.current.has(idKey)) return;

    const current = availableCampaigns.find(
      (c) => String(c.id) === String(campaignId),
    );
    const currentStatus = String(current?.status || "").toLowerCase();
    if (currentStatus === "completed") {
      completionAlreadyMarkedRef.current.add(idKey);
      return;
    }

    completionUpdateInFlightRef.current.add(idKey);
    try {
      const patchResponse: ApiResponse = await apiClient.patch(
        `${API_ENDPOINTS.CAMPAIGN}/${campaignId}`,
        { status: "completed" },
      );

      if (patchResponse?.success) {
        completionAlreadyMarkedRef.current.add(idKey);
        setAvailableCampaigns((prev) =>
          prev.map((c) =>
            String(c.id) === String(campaignId)
              ? { ...c, status: "completed", contactsRemaining: 0 }
              : c,
          ),
        );
      }
    } finally {
      completionUpdateInFlightRef.current.delete(idKey);
    }
  };
  const handleSelectedCampaign = (campaignId: string) => {
    console.log("handleSelectedCampaign", campaignId);
    localStorage.setItem('selectedCampaign', campaignId);
    setSelectedCampaign(campaignId);
  };
  const handleEndCall = () => {
    
    setIsCallActive(false);
    setIsCallEnded(true);
    setCallEndedTime(callDuration);
    setDialerStatus((prev) => ({ ...prev, status: "idle" }));

    // Reset call control states but keep popup open for remarks
    setIsMuted(false);
    setMicVolume(71);
    setSpeakerVolume(75);
    setShowSettings(false);

    toast({
      title: t("button.call_ended"),
      description: t("message.please_add_your_call_remarks_before_closing"),
    });
  };

  const handleCloseCallPopup = () => {
    
    setShowCallPopup(false);
    setCurrentCallData(null);
    setCallDuration(0);
    setCallEndedTime(0);
    setIsCallEnded(false);
    setCallDisposition("");
    setCallRemark("");

    toast({
      title: t("message.call_session_closed"),
      description: t("message.call_popup_has_been_closed"),
    });
  };

  const handleMuteCall = () => {
    setIsMuted(!isMuted);
    toast({
      title: isMuted ? "Call Unmuted" : "Call Muted",
      description: isMuted
        ? "Microphone has been unmuted."
        : "Microphone has been muted.",
    });
  };

  const handleTransferCall = () => {
    
    toast({
      title: t("message.transfer_initiated"),
      description: t("message.call_transfer_process_started"),
    });
  };

  // Phone call bar handlers
  const handleKeypadPress = (digit: string) => {
    
    console.log("Keypad pressed:", digit);
    // Add digit to current phone number or send DTMF tone during call
    if (phoneCallBarStatus === "ready") {
      // Modify phone number - only add if it's a digit
      if (digit !== "*" && digit !== "#") {
        setCurrentPhoneNumber((prev) => prev + digit);
      } else {
        setCurrentPhoneNumber((prev) => prev + digit);
      }
    } else if (
      phoneCallBarStatus === "connected" ||
      phoneCallBarStatus === "on_hold"
    ) {
      // Send DTMF tone
      toast({
        title: t("message.dtmf_tone"),
        description: `Sent tone: ${digit}`,
        duration: 1000,
      });
    }
  };

  const handlePhoneCallBarCall = async () => {
    
    // for test code calling modal
   setIsCallingDialogOpen(true);
    setCallStatus('connected');

    const accountResponse: ApiResponse = await apiClient.get(
                `${API_ENDPOINTS.CAMPAIGN}/11325/account/998952156003`)
    console.log(accountResponse);
    if (accountResponse.success && accountResponse.data) {

      setDebtor(accountResponse.data);
      // setIsCallingDialogOpen(true);
      setShowCallPopup(true);
      setIsCallActive(true);
      setCallDuration(0);
      setIsCallEnded(false);
    } 
    if (phoneCallBarStatus === "ready") {
      setPhoneCallBarStatus("dialing");
      toast({
        title: t("button.connecting"),
        description: `Connecting to Server`,
      });
      connectUA(
        authContext,
        async (status, session) => {
          
          console.log("server status", status, session);

          if (status === "Registered") {
            setPhoneCallBarStatus("connected");
            setCallStatus("Registered");
            toast({
              title: t("message.server_connected"),
              description: `Connected to Server. Ready for call now.`,
            });
          } else if (status == "incoming") {
            const number: string | number = session?._request?.from?.uri?._user;
            if (number != "asterisk" && user?.ext != number) {
              setIsCallingDialogOpen(true);
              setCallStatus("connected");
              socket.emit("update_user_live_status", {
                userId: user?.id,
                status: "On Call",
              });
              const campaignId = localStorage.getItem('selectedCampaign');
              const campaignResponse: ApiResponse = await apiClient.get(
                `${API_ENDPOINTS.CAMPAIGN}/${campaignId}/account/${number}`,
              );
              if (campaignResponse.success && campaignResponse.data) {
                setDebtor(campaignResponse.data);
                // setIsCallingDialogOpen(true);
                setShowCallPopup(true);
                setIsCallActive(true);
                setCallDuration(0);
                setIsCallEnded(false);
              } else {
                const accountResponse: ApiResponse = await apiClient.get(
                  `${API_ENDPOINTS.ACCOUNT}?phone1=${number}`,
                );
                if (
                  accountResponse.success &&
                  accountResponse.data.length > 0
                ) {
                  setDebtor(accountResponse.data[0]);
                  // setIsCallingDialogOpen(true);
                  setShowCallPopup(true);
                  setIsCallActive(true);
                  setCallDuration(0);
                  setIsCallEnded(false);
                }
              }
            }

            console.log("number", session?._request?.from?.uri?._user);
          } else if (status == "ended") {
            setCallStatus("ended");
            // console.log('display name V',session.remote_identity.display_name)
            // callRequest(`${viciDialerUrl}/agc/api.php?source=test&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user?.ext}&function=ra_call_control&stage=HANGUP&status=TEST88&value=${session.remote_identity.display_name}`);
          }
        },
        (stream) => {
          if (audioRef.current && stream) {
            audioRef.current.srcObject = stream;
            audioRef.current.play().catch((err) => {
              console.error("Failed to play stream:", err);
            });
          }
        },
      );
    }
  };
  console.log("Debtor",debtor);

  const handlePhoneCallBarDisconnect = async () => {
    
    if (
      phoneCallBarStatus === "connected" ||
      phoneCallBarStatus === "on_hold" ||
      phoneCallBarStatus === "dialing" ||
      phoneCallBarStatus === "ended"
    ) {
      const wasConnected = phoneCallBarStatus === "connected";
      const callDurationText = wasConnected
        ? ` Call duration: ${Math.floor(callDuration / 60)}:${(callDuration % 60).toString().padStart(2, "0")}`
        : "";
      socket.emit("update_user_live_status", {
        userId: user?.id,
        status: "Available",
      });
      const activeAgentResponse: boolean = await callRequest(
        `${viciDialerUrl}/vicidial/non_agent_api.php?source=test&function=update_remote_agent&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user?.ext}&status=INACTIVE`,
      );
      // if(!activeAgentResponse) return;
      // End the call
      setPhoneCallBarStatus("ready");
      setIsPhoneCallBarMuted(false);
      setIsOnHold(false);
      handleEndCall(); // This will handle the call popup
      toast({
        title: t("message.call_disconnected"),
        description: `Call with ${currentContactName} has been terminated.${callDurationText}`,
        variant: "destructive",
      });
    }
  };

  const handlePhoneCallBarMute = () => {
    setIsPhoneCallBarMuted(!isPhoneCallBarMuted);
    toast({
      title: isPhoneCallBarMuted ? "Unmuted" : "Muted",
      description: `Microphone ${isPhoneCallBarMuted ? "enabled" : "disabled"}.`,
    });
  };

  const handlePhoneCallBarHold = () => {
    if (phoneCallBarStatus === "connected") {
      setIsOnHold(!isOnHold);
      setPhoneCallBarStatus(isOnHold ? "connected" : "on_hold");
      toast({
        title: isOnHold ? "Call Resumed" : "Call On Hold",
        description: `Call ${isOnHold ? "resumed" : "placed on hold"}.`,
      });
    }
  };

  const handleScheduleCallback = () => {
    
    toast({
      title: t("message.schedule_callback"),
      description:
        t("message.callback_scheduling_functionality_would_be_implemented_here"),
    });
  };

  const handleCopyPhoneNumber = () => {
    
    navigator.clipboard.writeText(currentPhoneNumber);
    toast({
      title: t("button.call_log_actions_copy_title"),
      description: t("message.call_log_actions_copy_description"),
    });
  };

  const handleNotificationCallback = (
    phoneNumber: string,
    contactName: string,
  ) => {
    
    // Set the phone number and contact name from notification
    setCurrentPhoneNumber(phoneNumber);
    setCurrentContactName(contactName);

    // Show toast notification
    toast({
      title: t("message.callback_initiated"),
      description: `Ready to call ${contactName} at ${phoneNumber}`,
    });

    // Optionally auto-dial after a short delay
    setTimeout(() => {
      if (phoneCallBarStatus === "ready") {
        handlePhoneCallBarCall();
      }
    }, 1000);
  };

  const handleSettingsToggle = () => {
    setShowSettings(!showSettings);
  };

  const handleMicVolumeChange = (value: number) => {
    setMicVolume(value);
  };

  const handleSpeakerVolumeChange = (value: number) => {
    setSpeakerVolume(value);
  };

  const handleSaveRemark = () => {
    
    if (!callDisposition) {
      toast({
        title: t("message.disposition_required"),
        description: t("message.please_select_a_call_disposition_before_saving"),
        variant: "destructive",
      });
      return;
    }

    if (!callRemark.trim()) {
      toast({
        title: t("message.remark_required"),
        description: t("message.please_enter_a_remark_about_this_call"),
        variant: "destructive",
      });
      return;
    }

    // Simulate saving the remark
    toast({
      title: t("message.remark_saved"),
      description: `Call disposition: ${callDisposition}. Remark saved successfully.`,
    });

    // Close the popup after saving if call has ended
    if (isCallEnded) {
      setTimeout(() => {
        handleCloseCallPopup();
      }, 1500); // Give time to see the success message
    } else {
      // Reset form if call is still active
      setCallDisposition("");
      setCallRemark("");
    }
  };

  const formatCallDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const fetchSimilarPinflRecords = async (pinfl: string) => {
    
    setLoadingSimilarPinfl(true);
    try {
      // Simulate API call to fetch similar PINFL records
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Mock similar records based on PINFL
      const mockSimilarRecords: SimilarRecord[] = [
        {
          id: "sim1",
          name: "Alisher Karimov",
          account: "ACC-2024-001",
          amount: 2500000,
          status: "Active",
        },
        {
          id: "sim2",
          name: "Alisher Karimov",
          account: "ACC-2023-156",
          amount: 1800000,
          status: "Completed",
        },
        {
          id: "sim3",
          name: "Alisher Karimov",
          account: "ACC-2024-089",
          amount: 950000,
          status: "Pending",
        },
        {
          id: "sim4",
          name: "Alisher Karimov",
          account: "ACC-2023-234",
          amount: 3200000,
          status: "Review",
        },
      ];

      setSimilarPinflRecords(mockSimilarRecords);
      setShowSimilarPinfl(true);

      toast({
        title: t("message.pinfl_found"),
        description: `Found ${mockSimilarRecords.length} records for this PINFL.`,
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_fetch_pinfl"),
        variant: "destructive",
      });
    } finally {
      setLoadingSimilarPinfl(false);
    }
  };

  const handleCloseSimilarPinfl = () => {
    setShowSimilarPinfl(false);
    setSimilarPinflRecords([]);
  };

  const handleStartDialing = async () => {
    
    if (!selectedCampaign) {
      toast({
        title: t("message.campaign_required"),
        description: t("message.please_select_a_campaign_to_start_dialing"),
        variant: "destructive",
      });
      return;
    }

    try {
      if (phoneCallBarStatus !== "connected") {
        toast({
          title: t("message.error"),
          description: t("message.calling_sever_not_connected"),
          variant: "destructive",
        });
        return;
      }
      setIsStarting(true);
      setDialerStatus((prev) => ({
        ...prev,
        status: "connecting",
        currentCampaign: selectedCampaign,
      }));
      if (user) {
        const loginResponse: boolean = await callRequest(
          `${viciDialerUrl}/agc/vicidial.php?DB=0&action=Login&VD_login=${user.ext}&VD_pass=${user.ext}&phone_login=${user.ext}&phone_pass=${user.ext}&VD_campaign=${selectedCampaign}`,
        );
        if (!loginResponse) return;

        const callResponse: boolean = await callRequest(
          `${viciDialerUrl}/agc/api.php?source=test&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user.ext}&function=call_agent&value=CALL`,
        );
        if (!callResponse) return;

        const resumeResponse: boolean = await callRequest(
          `${viciDialerUrl}/agc/api.php?source=test&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user.ext}&function=external_pause&value=RESUME`,
        );
        if (!resumeResponse) return;

        // const pauseResponse: ApiResponse = await apiClient.get('${viciDialerUrl}/agc/api.php?source=test&user=6666&pass=12345678&agent_user=1008&function=external_pause&value=BREAK');

        const nonAgentResponse: boolean = await callRequest(
          `${viciDialerUrl}/vicidial/non_agent_api.php?source=test&function=update_remote_agent&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user.ext}&number_of_lines=1&campaign_id=${selectedCampaign}`,
        );
        if (!nonAgentResponse) return;

        const activeAgentResponse: boolean = await callRequest(
          `${viciDialerUrl}/vicidial/non_agent_api.php?source=test&function=update_remote_agent&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user.ext}&status=ACTIVE`,
        );
        if (!activeAgentResponse) return;

        setDialerStatus((prev) => ({ ...prev, status: "dialing" }));
        const campaignResponse: ApiResponse = await apiClient.patch(
          `${API_ENDPOINTS.CAMPAIGN}/${selectedCampaign}`,
          { status: "active" },
        );
        if (campaignResponse.success) {
          setAvailableCampaigns((prev) =>
            prev.map((campaign) =>
              campaign.id === selectedCampaign
                ? { ...campaign, status: "active" }
                : campaign,
            ),
          );
        }
        toast({
          title: t("message.campaign_dialing_started"),
          description: `Dialing started for campaign ${selectedCampaign}.`,
        });
      }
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

  const handleToggleDialing = async (value: "RESUME" | "PAUSE") => {
    
    setIsPausing(true);
    try {
      // Simulate API call to pause dialing
      if (!user) {
        toast({
          title: t("message.error"),
          description: t("message.agent_not_found"),
          variant: "destructive",
        });
        return;
      }
      const toggleResponse: boolean = await callRequest(
        `${viciDialerUrl}/agc/api.php?source=test&user=${viciDialerUser}&pass=${viciDialerPassword}&agent_user=${user.ext}&function=external_pause&value=${value}`,
      );
      if (toggleResponse) {
        if (value === "PAUSE") {
          endCall();
        }
        setDialerStatus((prev) => ({
          ...prev,
          status: value === "RESUME" ? "dialing" : "paused",
        }));
        toast({
          title: value === "RESUME" ? "Dialing Resumed" : "Dialing Paused",
          description:
            value === "RESUME"
              ? "Dialing has been resumed successfully."
              : "Dialing has been paused successfully.",
        });
      }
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
    
    setIsStopping(true);
    try {
      // Simulate API call to stop dialing
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setDialerStatus({
        status: "idle",
        currentCampaign: undefined, // Reset campaign
        callsAttempted: 0,
        callsConnected: 0,
        agentsActive: dialerStatus.agentsActive, // Keep active agents count
        totalAgents: dialerStatus.totalAgents, // Keep total agents count
        callsPerMinute: 0, // Reset metrics
        avgCallDuration: 0, // Reset metrics
        connectionRate: 0, // Reset metrics
        dropRate: 0, // Reset metrics
        completionRate: 0, // Reset metrics
        queueSize: 0, // Reset queue size
        totalContacts: 0, // Reset total contacts
        predictiveRatio: dialerStatus.predictiveRatio, // Keep predictive ratio
        lastUpdateTime: new Date(), // Update timestamp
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

  const refreshData = async () => {
    
    setLoadingStatus(true);
    // await new Promise(resolve => setTimeout(resolve, 1000));
    setLoadingStatus(false);
    await getActiveCampaignStats(selectedCampaign);
    toast({
      title: t("message.data_refreshed"),
      description: t("message.all_dialer_data_has_been_updated_successfully"),
    });
  };

  const exportData = () => {
    
    toast({
      title: t("message.export_started"),
      description: t("message.campaign_data_export_has_been_initiated"),
    });
  };

  // Function to handle image click and show similar accounts
  const handleImageClick = async (imageId: string) => {
    
    setSelectedImage(imageId);
    setLoadingSimilarRecords(true);

    try {
      // Simulate API call to fetch similar records based on image
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock similar records data
      const mockSimilarRecords: SimilarRecord[] = [
        {
          id: "record1",
          name: "John Doe",
          account: "ACC-2024-101",
          amount: 2500,
          status: "Active",
          image: "/api/placeholder/40/40",
        },
        {
          id: "record2",
          name: "Jane Smith",
          account: "ACC-2024-102",
          amount: 1800,
          status: "Pending",
          image: "/api/placeholder/40/40",
        },
        {
          id: "record3",
          name: "Mike Johnson",
          account: "ACC-2024-103",
          amount: 3200,
          status: "Completed",
          image: "/api/placeholder/40/40",
        },
        {
          id: "record4",
          name: "Sarah Wilson",
          account: "ACC-2024-104",
          amount: 1200,
          status: "Review",
          image: "/api/placeholder/40/40",
        },
      ];

      setSimilarRecords(mockSimilarRecords);

      toast({
        title: t("message.similar_accounts_found"),
        description: `Found ${mockSimilarRecords.length} similar accounts based on the image.`,
      });
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.failed_to_fetch_similar_accounts_please_try_again"),
        variant: "destructive",
      });
    } finally {
      setLoadingSimilarRecords(false);
    }
  };

  const handleViewRecord = (recordId: string) => {
    
    toast({
      title: t("message.view_record"),
      description: `Opening detailed view for record ${recordId}`,
    });
  };

  const handleSimilarRecord = (recordId: string) => {
    
    toast({
      title: t("message.find_similar"),
      description: `Searching for records similar to ${recordId}`,
    });
  };

  const isDialingActive =
    dialerStatus.status === "dialing" || dialerStatus.status === "on_call";
  const isDialingPaused = dialerStatus.status === "paused";
  const isIdle = dialerStatus.status === "idle";

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (String(status || "").toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "pending":
      case "ready":
        return "bg-gray-100 text-gray-800";
      case "stopped":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case "available":
      case "active":
      case "ready":
        return "bg-green-100 text-green-800";
      case "on_call":
      case "incall":
        return "bg-blue-100 text-blue-800";
      case "busy":
      case "queue":
        return "bg-yellow-100 text-yellow-800";
      case "offline":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSimilarRecordStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Completed":
        return "bg-blue-100 text-blue-800";
      case "Review":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Filter functions
  const filteredCampaigns = availableCampaigns.filter((campaign) => {
    const normalizedStatus = String(campaign.status || "").toLowerCase();
    const normalizedFilter = String(campaignStatusFilter || "all").toLowerCase();
    const matchesStatus =
      normalizedFilter === "all" ||
      normalizedStatus === normalizedFilter ||
      (normalizedFilter === "pending" && normalizedStatus === "ready");
    const matchesPriority =
      campaignPriorityFilter === "all" ||
      campaign.priority === campaignPriorityFilter;
    const matchesSearch =
      campaignSearchFilter === "" ||
      campaign.name.toLowerCase().includes(campaignSearchFilter.toLowerCase());

    return matchesStatus && matchesPriority && matchesSearch;
  });

  const selectedCampaignDetails = useMemo(() => {
    if (!selectedCampaign) return null;
    return (
      availableCampaigns.find(
        (c) => String(c.id) === String(selectedCampaign),
      ) || null
    );
  }, [availableCampaigns, selectedCampaign]);

  const campaignSummary = useMemo(() => {
    const counts: Record<string, number> = {
      active: 0,
      paused: 0,
      pending: 0,
      completed: 0,
      stopped: 0,
      other: 0,
    };
    let totalContacts = 0;
    let remainingContacts = 0;

    availableCampaigns.forEach((c) => {
      const statusKey = String(c.status || "").toLowerCase();
      if (statusKey in counts) counts[statusKey] += 1;
      else counts.other += 1;

      totalContacts += Number(c.totalContacts || 0);
      remainingContacts += Number(c.contactsRemaining || 0);
    });

    return {
      counts,
      totalContacts,
      remainingContacts,
      completedContacts: Math.max(0, totalContacts - remainingContacts),
    };
  }, [availableCampaigns]);

  const campaignQuickStatusCounts = useMemo(() => {
    const base = availableCampaigns.filter((c) => {
      const matchesPriority =
        campaignPriorityFilter === "all" || c.priority === campaignPriorityFilter;
      const matchesSearch =
        campaignSearchFilter === "" ||
        String(c.name || "")
          .toLowerCase()
          .includes(campaignSearchFilter.toLowerCase());
      return matchesPriority && matchesSearch;
    });

    const counts: Record<string, number> = {
      all: base.length,
      active: 0,
      paused: 0,
      pending: 0,
      completed: 0,
      stopped: 0,
      other: 0,
    };

    base.forEach((c) => {
      const statusKey = String(c.status || "").toLowerCase();
      if (statusKey === "ready") counts.pending += 1;
      else if (statusKey in counts) counts[statusKey] += 1;
      else counts.other += 1;
    });

    return counts;
  }, [availableCampaigns, campaignPriorityFilter, campaignSearchFilter]);

  const getCampaignProgressPercent = (campaign: CampaignStats) => {
    const total = Number(campaign.totalContacts || 0);
    const remaining = Number(campaign.contactsRemaining || 0);
    if (!Number.isFinite(total) || total <= 0) return 0;
    return ((total - remaining) / total) * 100;
  };

  const getCampaignScheduleLabel = (campaign: CampaignStats) => {
    const raw = (campaign as any)?.scheduleTime ?? (campaign as any)?.scheduledTime;
    if (!raw) return "Immediate";
    const date = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(date.getTime())) return String(raw);
    return date.toLocaleString();
  };

  const campaignsTotalRecord = filteredCampaigns.length;
  const campaignsTotalPages = Math.ceil(campaignsTotalRecord / campaignsPerPage) || 0;

  const paginatedCampaigns = useMemo(() => {
    const start = (campaignsPage - 1) * campaignsPerPage;
    return filteredCampaigns.slice(start, start + campaignsPerPage);
  }, [filteredCampaigns, campaignsPage, campaignsPerPage]);

  const campaignsPageStart = campaignsTotalRecord === 0 ? 0 : (campaignsPage - 1) * campaignsPerPage + 1;
  const campaignsPageEnd = campaignsTotalRecord === 0 ? 0 : Math.min(campaignsPage * campaignsPerPage, campaignsTotalRecord);

  useEffect(() => {
    setCampaignsPage(1);
  }, [campaignStatusFilter, campaignPriorityFilter, campaignSearchFilter, campaignsPerPage]);

  useEffect(() => {
    if (campaignsTotalPages > 0 && campaignsPage > campaignsTotalPages) {
      setCampaignsPage(campaignsTotalPages);
    }
    if (campaignsTotalPages === 0 && campaignsPage !== 1) {
      setCampaignsPage(1);
    }
  }, [campaignsTotalPages, campaignsPage]);

  const filteredAgents = agentStatuses.filter((agent) => {
    const matchesStatus =
      agentStatusFilter === "all" || agent.status === agentStatusFilter;
    const matchesSearch =
      agentSearchFilter === "" ||
      agent.name.toLowerCase().includes(agentSearchFilter.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const clearAllFilters = () => {
    setCampaignStatusFilter("all");
    setCampaignPriorityFilter("all");
    setCampaignSearchFilter("");
    setAgentStatusFilter("all");
    setAgentSearchFilter("");
  };
  
      const [openSMS, setSMSOpen] = useState(false); 
  const handleSendSMSFromAccountModal = () => {
    setSMSOpen(true); // Open the SMS modal
  };


  return (
    <>
      <div className="flex h-screen bg-card">
        {/* Main Content Area */}
        <div className="flex-1 p-4 overflow-auto">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Phone className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold">{t("label.enhanced_dialer_overview")}</h1>
                <p className="text-gray-600">
                  {t("label.advanced_management_and_monitoring_of_dialing_campaigns")}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {!realTimeEnabled && (
                <Button variant="outline" size="sm" onClick={refreshData}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t("button.refresh")}
                </Button>
              )}
              <div className="flex items-center space-x-2 mr-4">
                <Label htmlFor="realtime">{t("label.real_time_updates")}</Label>
                <Switch
                  id="realtime"
                  checked={realTimeEnabled}
                  onCheckedChange={() => setRealTimeEnabled((prev) => !prev)}
                />
              </div>
            </div>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-4"
          >
            {permissions.includes("view_team_management") && (
              <>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
                  <TabsTrigger value="activeCalls">{t("button.active_calls")}</TabsTrigger>
                  <TabsTrigger value="campaigns">{t("label.campaigns")}</TabsTrigger>
                  <TabsTrigger value="agents">{t("button.agents")}</TabsTrigger>
                </TabsList>
              </>
            )}

            <TabsContent value="overview" className="space-y-6">
              {/* At-a-glance Campaign Snapshot */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {t("label.campaign_snapshot")}
                    </CardTitle>
                    <CardDescription>
                      {t("label.single_glance_view_of_what_s_running_and_what_s_left")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {selectedCampaignDetails ? (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold">
                            {selectedCampaignDetails.name}
                          </h3>
                          <Badge className={getStatusColor(String(selectedCampaignDetails.status))}>
                            {String(selectedCampaignDetails.status).toUpperCase()}
                          </Badge>
                          <Badge className={getPriorityColor(selectedCampaignDetails.priority)}>
                            {selectedCampaignDetails.priority.toUpperCase()} {t("label.priority")}
                          </Badge>
                          {dialerStatus.status === "dialing" && (
                            <Badge className="bg-green-100 text-green-800">
                              {t("label.running")}
                            </Badge>
                          )}
                          {dialerStatus.status === "paused" && (
                            <Badge className="bg-yellow-100 text-yellow-800">
                              {t("label.paused")}
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-gray-500">{t("label.total")}</p>
                            <p className="text-xl font-bold">
                              {Number(selectedCampaignDetails.totalContacts || 0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">{t("label.remaining")}</p>
                            <p className="text-xl font-bold text-blue-600">
                              {Number(selectedCampaignDetails.contactsRemaining || 0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">{t("label.completed")}</p>
                            <p className="text-xl font-bold text-green-700">
                              {Math.max(
                                0,
                                Number(selectedCampaignDetails.totalContacts || 0) -
                                  Number(selectedCampaignDetails.contactsRemaining || 0),
                              )}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">{t("label.scheduled")}</p>
                            <p className="text-sm font-semibold">
                              {getCampaignScheduleLabel(selectedCampaignDetails)}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>{t("label.progress")}</span>
                            <span>
                              {getCampaignProgressPercent(selectedCampaignDetails).toFixed(0)}%
                            </span>
                          </div>
                          <Progress
                            value={getCampaignProgressPercent(selectedCampaignDetails)}
                            className="w-full"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-gray-600">
                        {t("label.select_a_campaign_to_see_status_remaining_numbers_and_progre")}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      {t("label.campaigns_overview")}
                    </CardTitle>
                    <CardDescription>{t("label.all_campaigns_in_one_glance")}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="p-3 rounded-lg bg-muted/40">
                        <div className="text-gray-500">{t("message.active")}</div>
                        <div className="text-lg font-bold">{campaignSummary.counts.active}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/40">
                        <div className="text-gray-500">{t("label.pending")}</div>
                        <div className="text-lg font-bold">{campaignSummary.counts.pending}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/40">
                        <div className="text-gray-500">{t("label.completed")}</div>
                        <div className="text-lg font-bold">{campaignSummary.counts.completed}</div>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/40">
                        <div className="text-gray-500">{t("label.remaining")}</div>
                        <div className="text-lg font-bold text-blue-600">
                          {campaignSummary.remainingContacts}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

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
                          <Progress
                            value={
                              ((dialerStatus.totalContacts -
                                dialerStatus.queueSize) /
                                dialerStatus.totalContacts) *
                              100
                            }
                            className="w-full"
                          />
                          <p className="text-xs text-gray-500">
                            {dialerStatus.totalContacts -
                              dialerStatus.queueSize}
                            / {dialerStatus.totalContacts} {t("label.contacts")}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{t("label.queue_size")}</Label>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {dialerStatus.queueSize}
                          </div>
                          <p className="text-xs text-gray-500">
                            {t("label.contacts_waiting")}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="campaignSelect">{t("label.select_campaign")}</Label>
                        <Select
                          value={selectedCampaign}
                          onValueChange={handleSelectedCampaign}
                          disabled={
                            isDialingActive ||
                            isDialingPaused ||
                            loadingCampaigns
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
                                  key={campaign.id}
                                  value={campaign.id}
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
                        {dialerStatus.status === "paused" && (
                          <Button
                            onClick={() => handleToggleDialing("RESUME")}
                            disabled={isPausing}
                            variant="outline"
                            className="w-full"
                          >
                            {isPausing ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Play className="h-4 w-4 mr-2" />
                            )}
                            {isPausing ? "Resuming..." : "Resume"}
                          </Button>
                        )}
                        {dialerStatus.status === "dialing" && (
                          <Button
                            onClick={() => handleToggleDialing("PAUSE")}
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
                        )}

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

              {/* Similar File Here Section */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                      {t("label.similar_file_here")}
                    </CardTitle>
                    <div className="flex gap-2">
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
                </CardHeader>
                <CardContent>
                  {/* Simple trigger button */}
                  <div className="mb-6">
                    <Button
                      onClick={() => handleImageClick("sample-image")}
                      className="w-full"
                      variant="outline"
                    >
                      {t("button.analyze_for_similar_pinfl")}
                    </Button>
                  </div>

                  {/* Loading State */}
                  {loadingSimilarRecords && (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                      <span className="ml-2 text-gray-600">
                        {t("label.analyzing_image_and_finding_similar_accounts")}
                      </span>
                    </div>
                  )}

                  {/* Similar Records Grid */}
                  {similarRecords.length > 0 && !loadingSimilarRecords && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {similarRecords.map((record) => (
                        <Card
                          key={record.id}
                          className="hover:shadow-md transition-shadow"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="flex-1">
                                <Badge
                                  className={`text-xs ${getSimilarRecordStatusColor(record.status)}`}
                                >
                                  {record.status}
                                </Badge>
                              </div>
                            </div>

                            <div className="space-y-2 mb-4">
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  {t("label.pinfl")}
                                </p>
                                <p className="text-sm font-semibold">
                                  {record.account}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  {t("label.name")}
                                </p>
                                <p className="text-sm">{record.name}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  {t("label.amount")}
                                </p>
                                <p className="text-sm font-semibold text-blue-600">
                                  {record.amount.toLocaleString()} {t("label.uzs")}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={() => handleViewRecord(record.id)}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                {t("button.hard_collection_view_label")}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                                onClick={() => handleSimilarRecord(record.id)}
                              >
                                <Copy className="h-3 w-3 mr-1" />
                                {t("button.similar")}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {similarRecords.length === 0 &&
                    !loadingSimilarRecords &&
                    selectedImage && (
                      <div className="text-center py-8">
                        <Image className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-600">
                          {t("label.no_similar_records_found_for_the_selected_image")}
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          {t("label.try_uploading_a_different_image_or_adjusting_search_criteria")}
                        </p>
                      </div>
                    )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="activeCalls" className="space-y-6">
              {/* Active Calls Header with Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">{t("button.active_calls")}</p>
                        <p className="text-2xl font-bold text-green-600">{activeCalls.length}</p>
                      </div>
                      <PhoneCall className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">{t("label.avg_duration")}</p>
                        <p className="text-2xl font-bold">
                          {activeCalls.length > 0
                              ? `${Math.floor(activeCalls.reduce((sum, call) => sum + call.duration, 0) / activeCalls.length / 60)}:${Number(String((activeCalls.reduce((sum, call) => sum + call.duration, 0) / activeCalls.length) % 60).padStart(2, '0')).toFixed(0)}`
                              : '0:00'
                          }
                        </p>
                      </div>
                      <Clock className="h-8 w-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">{t("label.recording")}</p>
                        <p className="text-2xl font-bold text-red-600">{activeCalls.filter(c => c.isRecording).length}</p>
                      </div>
                      <Headphones className="h-8 w-8 text-red-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>
              {/* Active Calls List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PhoneCall className="h-5 w-5 text-green-600" />
                    {t("label.active_calls_list")}
                  </CardTitle>
                  <CardDescription>{t("label.real_time_view_of_all_ongoing_calls")}</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingActiveCalls ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary mr-3" />
                        <p className="text-gray-600">{t("label.loading_active_calls")}</p>
                      </div>
                  ) : activeCalls.length === 0 ? (
                      <div className="text-center py-12">
                        <Phone className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-600 font-medium">{t("label.no_active_calls_at_the_moment")}</p>
                        <p className="text-sm text-gray-500 mt-2">{t("label.calls_will_appear_here_when_agents_are_connected")}</p>
                      </div>
                  ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t("button.agent")}</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t("label.contact")}</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t("label.phone")}</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t("button.duration")}</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t("label.status")}</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm text-gray-700">{t("button.actions")}</th>
                          </tr>
                          </thead>
                          <tbody>
                          {activeCalls.map((call) => (
                              <tr key={call.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                                <td className="py-3 px-4">
                                  <div className="font-medium text-sm text-gray-900">{call.agentName}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="font-medium text-sm text-gray-900">{call.contactName}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="text-sm text-gray-600 font-mono">{call.phoneNumber}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="text-sm font-semibold text-primary">
                                    {Math.floor(call.duration / 60)}:{String(call.duration % 60).padStart(2, '0')}
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <Badge className={
                                    call.status === 'connected' ? 'bg-green-100 text-green-800' :
                                        call.status === 'on_hold' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-primary/10 text-primary/800'
                                  }>
                                    {call.status === 'connected' && <span className="inline-block h-2 w-2 bg-green-600 rounded-full mr-2"></span>}
                                    {call.status.replace('_', ' ').toUpperCase()}
                                  </Badge>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        title={t("button.view_details")}
                                        onClick={() => {
                                          setCurrentCallData({
                                            contactName: call.contactName,
                                            phoneNumber: call.phoneNumber,
                                            account: 'ACC-' + call.id,
                                            pinfl: '12345678901234',
                                            amount: 1500000,
                                            status: 'Active'
                                          });
                                          setShowCallPopup(true);
                                        }}
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        title={call.isMuted ? "Unmute" : "Mute"}
                                        onClick={() => {
                                          setActiveCalls(prev => prev.map(c =>
                                              c.id === call.id ? {...c, isMuted: !c.isMuted} : c
                                          ));
                                          toast({
                                            title: call.isMuted ? "Unmuted" : "Muted",
                                            description: `Call with ${call.contactName} ${call.isMuted ? 'unmuted' : 'muted'}`,
                                          });
                                        }}
                                    >
                                      {call.isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        title={t("button.hold")}
                                        onClick={() => {
                                          setActiveCalls(prev => prev.map(c =>
                                              c.id === call.id ? {...c, status: c.status === 'on_hold' ? 'connected' : 'on_hold'} : c
                                          ));
                                          toast({
                                            title: call.status === 'on_hold' ? "Resumed" : "On Hold",
                                            description: `Call with ${call.contactName} ${call.status === 'on_hold' ? 'resumed' : 'placed on hold'}`,
                                          });
                                        }}
                                    >
                                      <Pause className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        title={t("button.transfer")}
                                        onClick={() => {
                                          
                                          toast({
                                            title: t("button.transfer"),
                                            description: `Initiating transfer for ${call.contactName}...`,
                                          });
                                        }}
                                    >
                                      <Users className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        title={t("button.calls_actions_end_call")}
                                        onClick={() => {
                                          
                                          setActiveCalls(prev => prev.filter(c => c.id !== call.id));
                                          toast({
                                            title: t("button.call_ended"),
                                            description: `Call with ${call.contactName} has been ended`,
                                          });
                                        }}
                                    >
                                      <StopCircle className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                          ))}
                          </tbody>
                        </table>
                      </div>
                  )}
                </CardContent>
              </Card>
              {/* Call Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    {t("label.call_statistics")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-600">{t("label.connected_calls")}</p>
                      <p className="text-2xl font-bold text-green-600">{activeCalls.filter(c => c.status === 'connected').length}</p>
                      <p className="text-xs text-gray-500">{((activeCalls.filter(c => c.status === 'connected').length / Math.max(activeCalls.length, 1)) * 100).toFixed(0)}{t("label.of_total")}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-600">{t("label.on_hold")}</p>
                      <p className="text-2xl font-bold text-yellow-600">{activeCalls.filter(c => c.status === 'on_hold').length}</p>
                      <p className="text-xs text-gray-500">{((activeCalls.filter(c => c.status === 'on_hold').length / Math.max(activeCalls.length, 1)) * 100).toFixed(0)}{t("label.of_total")}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-600">{t("label.ringing")}</p>
                      <p className="text-2xl font-bold text-primary">{activeCalls.filter(c => c.status === 'ringing').length}</p>
                      <p className="text-xs text-gray-500">{((activeCalls.filter(c => c.status === 'ringing').length / Math.max(activeCalls.length, 1)) * 100).toFixed(0)}{t("label.of_total")}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-600">{t("label.recording")}</p>
                      <p className="text-2xl font-bold text-red-600">{activeCalls.filter(c => c.isRecording).length}</p>
                      <p className="text-xs text-gray-500">{((activeCalls.filter(c => c.isRecording).length / Math.max(activeCalls.length, 1)) * 100).toFixed(0)}{t("label.recording")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="campaigns" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">{t("label.campaign_management")}</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setShowFilters((prev) => ({
                        ...prev,
                        campaigns: !prev.campaigns,
                      }))
                    }
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    {t("button.filter")}
                  </Button>
                  <Button size="sm">
                    <Upload className="h-4 w-4 mr-2" />
                    {t("button.new_campaign")}
                  </Button>
                </div>
              </div>

              {/* Campaign Filters */}
              {showFilters.campaigns && (
                <Card className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="campaign-search">{t("label.search_campaigns")}</Label>
                      <Input
                        id="campaign-search"
                        placeholder={t("label.search_by_name")}
                        value={campaignSearchFilter}
                        onChange={(e) =>
                          setCampaignSearchFilter(e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="campaign-status">{t("label.status")}</Label>
                      <Select
                        value={campaignStatusFilter}
                        onValueChange={setCampaignStatusFilter}
                      >
                        <SelectTrigger id="campaign-status">
                          <SelectValue placeholder={t("label.label_all_statuses")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t("label.label_all_statuses")}</SelectItem>
                          <SelectItem value="pending">{t("label.pending")}</SelectItem>
                          <SelectItem value="active">{t("message.active")}</SelectItem>
                          <SelectItem value="paused">{t("label.paused")}</SelectItem>
                          <SelectItem value="completed">{t("label.completed")}</SelectItem>
                          <SelectItem value="stopped">{t("label.stopped")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="campaign-priority">{t("label.priority")}</Label>
                      <Select
                        value={campaignPriorityFilter}
                        onValueChange={setCampaignPriorityFilter}
                      >
                        <SelectTrigger id="campaign-priority">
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
                        onClick={clearAllFilters}
                        className="w-full"
                      >
                        {t("button.clear_filters")}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* Quick Status Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground mr-1">{t("label.quick_filter")}</span>
                {[
                  { value: "all", label: "All", count: campaignQuickStatusCounts.all },
                  { value: "active", label: "Active", count: campaignQuickStatusCounts.active },
                  { value: "pending", label: "Pending", count: campaignQuickStatusCounts.pending },
                  { value: "paused", label: "Paused", count: campaignQuickStatusCounts.paused },
                  { value: "completed", label: "Completed", count: campaignQuickStatusCounts.completed },
                  { value: "stopped", label: "Stopped", count: campaignQuickStatusCounts.stopped },
                ].map((chip) => (
                  <Button
                    key={chip.value}
                    type="button"
                    size="sm"
                    variant={campaignStatusFilter === chip.value ? "default" : "outline"}
                    onClick={() => setCampaignStatusFilter(chip.value)}
                    className="h-8"
                  >
                    {chip.label}
                    <span className="ml-2 text-xs opacity-80">({chip.count})</span>
                  </Button>
                ))}
              </div>

              {/* Campaign Results Summary */}
              <div className="flex justify-between items-center text-sm text-gray-600">
                <span>
                  {t("label.showing")} {paginatedCampaigns.length} {t("label.of")} {filteredCampaigns.length} {t("label.campaigns")}
                </span>
                {(campaignStatusFilter !== "all" ||
                  campaignPriorityFilter !== "all" ||
                  campaignSearchFilter !== "") && (
                  <span className="text-blue-600">{t("label.filters_active")}</span>
                )}
              </div>

              <div className="grid gap-4">
                {filteredCampaigns.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <p className="text-gray-500">
                        {t("label.no_campaigns_match_the_current_filters")}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearAllFilters}
                        className="mt-2"
                      >
                        {t("button.clear_filters")}
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  paginatedCampaigns.map((campaign: CampaignStats) => {
                    
                    const isSelected = String(campaign.id) === String(selectedCampaign);
                    const progressPercent = getCampaignProgressPercent(campaign);
                    const total = Number(campaign.totalContacts || 0);
                    const remaining = Number(campaign.contactsRemaining || 0);
                    const completed = Math.max(0, total - remaining);
                    return (
                    <Card
                      key={campaign.id}
                      className={isSelected ? "border-blue-300 ring-1 ring-blue-200" : undefined}
                    >
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-3">
                              <h4 className="font-semibold">{campaign.name}</h4>
                              <Badge
                                className={getPriorityColor(campaign.priority)}
                              >
                                {campaign.priority}
                              </Badge>
                              <Badge
                                className={getStatusColor(campaign.status)}
                              >
                                {campaign.status}
                              </Badge>
                              {isSelected && (
                                <Badge variant="outline">{t("label.selected")}</Badge>
                              )}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600">{t("label.progress")}</p>
                                <Progress
                                  value={progressPercent}
                                  className="w-full mt-1"
                                />
                                <p className="text-xs mt-1">
                                  {completed} / {total}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">{t("label.remaining")}</p>
                                <p className="font-semibold text-blue-600">
                                  {remaining}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">{t("label.total")}</p>
                                <p className="font-semibold">{total}</p>
                              </div>
                              <div>
                                <p className="text-gray-600">{t("label.scheduled")}</p>
                                <p className="font-semibold">
                                  {getCampaignScheduleLabel(campaign)}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2 ml-4">
                            <Popover
                              open={
                                activeCampaignPopover === String(campaign.id)
                              }
                              onOpenChange={(open) =>
                                setActiveCampaignPopover(
                                  open ? String(campaign.id) : null,
                                )
                              }
                            >
                              <PopoverTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Settings className="h-4 w-4" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[320px] p-4">
                                <CampaignRecyclePanel
                                  campaign={campaign}
                                  onCampaign={setAvailableCampaigns}

                                />
                              </PopoverContent>
                            </Popover>
                            <Button variant="outline" size="sm">
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
                )}
              </div>

              <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center pt-4 border-t">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">{t("label.per_page")}</span>
                  <Select
                    value={String(campaignsPerPage)}
                    onValueChange={(value) => {
                      setCampaignsPerPage(Number(value));
                      setCampaignsPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue placeholder={t("label.items")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-sm text-muted-foreground">
                    {t("label.show", {
                      start: campaignsPageStart,
                      end: campaignsPageEnd,
                      total: campaignsTotalRecord,
                    })}
                  </div>
                <CompletePagination
                  currentPage={campaignsPage}
                  totalPages={campaignsTotalPages}
                  paginate={setCampaignsPage}
                />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="agents" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">{t("label.agent_status_monitor")}</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setShowFilters((prev) => ({
                        ...prev,
                        agents: !prev.agents,
                      }))
                    }
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    {t("button.filter")}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Users className="h-4 w-4 mr-2" />
                    {t("button.manage_agents")}
                  </Button>
                </div>
              </div>

              {/* Agent Filters */}
              {showFilters.agents && (
                <Card className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="agent-search">{t("label.search_agents")}</Label>
                      <Input
                        id="agent-search"
                        placeholder={t("label.search_by_name")}
                        value={agentSearchFilter}
                        onChange={(e) => setAgentSearchFilter(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="agent-status">{t("label.status")}</Label>
                      <Select
                        value={agentStatusFilter}
                        onValueChange={setAgentStatusFilter}
                      >
                        <SelectTrigger id="agent-status">
                          <SelectValue placeholder={t("label.label_all_statuses")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t("label.label_all_statuses")}</SelectItem>
                          <SelectItem value="available">{t("label.available")}</SelectItem>
                          <SelectItem value="on_call">{t("label.on_call")}</SelectItem>
                          <SelectItem value="busy">{t("label.busy")}</SelectItem>
                          <SelectItem value="offline">{t("label.offline")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearAllFilters}
                        className="w-full"
                      >
                        {t("button.clear_filters")}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* Agent Results Summary */}
              <div className="flex justify-between items-center text-sm text-gray-600">
                <span>
                  {t("label.showing")} {filteredAgents.length} {t("label.of")} {agentStatuses.length}{" "}
                  {t("label.agents_nh92ia")}
                </span>
                {(agentStatusFilter !== "all" || agentSearchFilter !== "") && (
                  <span className="text-blue-600">{t("label.filters_active")}</span>
                )}
              </div>

              <div className="grid gap-4">
                {filteredAgents.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <p className="text-gray-500">
                        {t("label.no_agents_match_the_current_filters")}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearAllFilters}
                        className="mt-2"
                      >
                        {t("button.clear_filters")}
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  filteredAgents.map((agent) => (
                    <Card key={agent.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                <Headphones className="h-4 w-4" />
                                <h4 className="font-semibold">{agent.name}</h4>
                              </div>
                              <Badge
                                className={getAgentStatusColor(agent.status.toLowerCase() === 'active'? "offline":agent.status.toLowerCase())}
                              >
                                {agent.status === 'active' ? 'OFFLINE' :agent.status.replace("_", " ")}
                              </Badge>
                              {agent.currentCall && (
                                <Badge variant="outline">
                                  <PhoneCall className="h-3 w-3 mr-1" />
                                  {Math.floor(agent.currentCall.duration / 60)}:
                                  {(agent.currentCall.duration % 60)
                                    .toString()
                                    .padStart(2, "0")}
                                </Badge>
                              )}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600">{t("label.calls_handled")}</p>
                                <p className="font-semibold">
                                  {agent.callsHandled}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">{t("label.total_talk_time")}</p>
                                <p className="font-semibold">
                                  {Math.floor(agent.totalTalkTime / 60)}{t("message.m")}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">{t("label.last_activity")}</p>
                                <p className="font-semibold">
                                  {Math.floor(
                                    (Date.now() -
                                      new Date(agent.lastActivity).getTime()) /
                                      60000,
                                  )}
                                  {t("label.m_ago")}
                                </p>
                              </div>
                              {agent.currentCall && (
                                <div>
                                  <p className="text-gray-600">
                                    {t("label.current_contact")}
                                  </p>
                                  <p className="font-semibold">
                                    {agent.currentCall.contact}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2 ml-4">
                            {agent.status === "on_call" && (
                              <>
                                <Button variant="outline" size="sm">
                                  <Mic className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="sm">
                                  <Volume2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            <Button variant="outline" size="sm">
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/*<TabsContent value="settings" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Dialer Configuration</CardTitle>
                    <CardDescription>Configure dialing behavior and system settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="dialingMode">Dialing Mode</Label>
                          <Select
                              value={dialerSettings.dialingMode}
                              onValueChange={(value: 'progressive' | 'predictive' | 'preview') =>
                                  setDialerSettings(prev => ({...prev, dialingMode: value}))
                              }
                          >
                            <SelectTrigger id="dialingMode">
                              <SelectValue/>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="progressive">Progressive</SelectItem>
                              <SelectItem value="predictive">Predictive</SelectItem>
                              <SelectItem value="preview">Preview</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="callsPerAgent">Calls Per Agent</Label>
                          <Input
                              id="callsPerAgent"
                              type="number"
                              value={dialerSettings.callsPerAgent}
                              onChange={(e) => setDialerSettings(prev => ({
                                ...prev,
                                callsPerAgent: parseInt(e.target.value) || 1
                              }))}
                              min="1"
                              max="10"
                          />
                        </div>

                        <div>
                          <Label htmlFor="maxDialingRatio">Max Dialing Ratio</Label>
                          <Input
                              id="maxDialingRatio"
                              type="number"
                              step="0.1"
                              value={dialerSettings.maxDialingRatio}
                              onChange={(e) => setDialerSettings(prev => ({
                                ...prev,
                                maxDialingRatio: parseFloat(e.target.value) || 1
                              }))}
                              min="1"
                              max="5"
                          />
                        </div>

                        <div>
                          <Label htmlFor="abandonRate">Target Abandon Rate (%)</Label>
                          <Input
                              id="abandonRate"
                              type="number"
                              value={dialerSettings.abandonRate}
                              onChange={(e) => setDialerSettings(prev => ({
                                ...prev,
                                abandonRate: parseInt(e.target.value) || 0
                              }))}
                              min="0"
                              max="20"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="retryAttempts">Retry Attempts</Label>
                          <Input
                              id="retryAttempts"
                              type="number"
                              value={dialerSettings.retryAttempts}
                              onChange={(e) => setDialerSettings(prev => ({
                                ...prev,
                                retryAttempts: parseInt(e.target.value) || 0
                              }))}
                              min="0"
                              max="10"
                          />
                        </div>

                        <div>
                          <Label htmlFor="callTimeout">Call Timeout (seconds)</Label>
                          <Input
                              id="callTimeout"
                              type="number"
                              value={dialerSettings.callTimeout}
                              onChange={(e) => setDialerSettings(prev => ({
                                ...prev,
                                callTimeout: parseInt(e.target.value) || 10
                              }))}
                              min="10"
                              max="120"
                          />
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="recordCalls">Record Calls</Label>
                            <Switch
                                id="recordCalls"
                                checked={dialerSettings.recordCalls}
                                onCheckedChange={(checked) => setDialerSettings(prev => ({
                                  ...prev,
                                  recordCalls: checked
                                }))}
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <Label htmlFor="enableAMD">Enable AMD (Answering Machine Detection)</Label>
                            <Switch
                                id="enableAMD"
                                checked={dialerSettings.enableAMD}
                                onCheckedChange={(checked) => setDialerSettings(prev => ({
                                  ...prev,
                                  enableAMD: checked
                                }))}
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <Label htmlFor="enableCallBlending">Enable Call Blending</Label>
                            <Switch
                                id="enableCallBlending"
                                checked={dialerSettings.enableCallBlending}
                                onCheckedChange={(checked) => setDialerSettings(prev => ({
                                  ...prev,
                                  enableCallBlending: checked
                                }))}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
                      <Button variant="outline">Reset to Defaults</Button>
                      <Button>Save Settings</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>*/}
          </Tabs>

          {/* Call Popup */}
          {showCallPopup && currentCallData && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <Card className="w-full max-w-md mx-4 bg-white rounded-3xl shadow-2xl border-0 overflow-hidden">
                {/* Header */}
                <div className="relative p-6 pb-4">
                  <button
                    onClick={isCallEnded ? handleCloseCallPopup : handleEndCall}
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600"
                    title={isCallEnded ? `${t("button.close")} (ESC)` : `${t("button.calls_actions_end_call")} (ESC)`}
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                  <div className="text-center">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">
                      {isCallEnded ? t("button.call_ended") : t("label.calling")}
                    </h2>

                    {/* Avatar */}
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl font-semibold text-gray-600">
                        {currentCallData.contactName
                          ? currentCallData.contactName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                          : "N/A"}
                      </span>
                    </div>

                    {/* Contact Info */}
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                      {currentCallData.contactName}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {currentCallData.phoneNumber}
                    </p>

                    {/* PINFL - Primary Identifier */}
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="bg-blue-50 px-3 py-1 rounded-lg">
                        <p className="text-sm font-medium text-blue-900">
                          {t("label.pinfl")} {currentCallData.pinfl}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          fetchSimilarPinflRecords(currentCallData.pinfl)
                        }
                        disabled={loadingSimilarPinfl}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md transition-colors disabled:opacity-50"
                        title={t("button.view_pinfl_records")}
                      >
                        {loadingSimilarPinfl ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Users className="h-3 w-3" />
                        )}
                        {t("button.similar")}
                      </button>
                    </div>

                    {/* Account Details */}
                    <div className="text-center space-y-1 mb-4">
                      <p className="text-sm text-gray-500">
                        {t("label.account")} {currentCallData.account}
                      </p>
                      <p className="text-sm font-medium text-gray-700">
                        {t("label.amount")} {currentCallData.amount.toLocaleString()} {t("label.uzs")}
                      </p>
                    </div>

                    {/* Status */}
                    <div
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                        isCallEnded
                          ? "bg-gray-100 text-gray-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {isCallEnded ? "Call Ended" : "Connected"}
                    </div>

                    {/* Timer */}
                    <div className="flex items-center justify-center gap-2 text-gray-600 mb-6">
                      <Clock className="h-4 w-4" />
                      <span className="font-mono">
                        {isCallEnded
                          ? `Duration: ${formatCallDuration(callEndedTime)}`
                          : formatCallDuration(callDuration)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Call Controls - Only show during active call */}
                {!isCallEnded && (
                  <div className="px-6 pb-4">
                    <div className="flex items-center justify-center gap-8 mb-6">
                      {/* Mute Button */}
                      <button
                        onClick={handleMuteCall}
                        title={isMuted ? "Unmute (M)" : "Mute (M)"}
                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                          isMuted
                            ? "bg-red-100 hover:bg-red-200"
                            : "bg-gray-100 hover:bg-gray-200"
                        }`}
                      >
                        {isMuted ? (
                          <MicOff className="h-6 w-6 text-red-600" />
                        ) : (
                          <Mic className="h-6 w-6 text-gray-600" />
                        )}
                      </button>

                      {/* End Call Button */}
                      <button
                        onClick={handleEndCall}
                        title={`${t("button.calls_actions_end_call")} (ESC)`}
                        className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                      >
                        <PhoneCall className="h-7 w-7 text-white" />
                      </button>

                      {/* Settings Button */}
                      <button
                        onClick={handleSettingsToggle}
                        title={t("button.audio_settings")}
                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                          showSettings
                            ? "bg-blue-100 hover:bg-blue-200"
                            : "bg-gray-100 hover:bg-gray-200"
                        }`}
                      >
                        <Settings
                          className={`h-6 w-6 ${showSettings ? "text-blue-600" : "text-gray-600"}`}
                        />
                      </button>
                    </div>

                    {/* Transfer Button */}
                    <div className="text-center mb-6">
                      <button
                        onClick={handleTransferCall}
                        title={t("button.transfer_call_t")}
                        className="inline-flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <RefreshCw className="h-4 w-4" />
                        <span className="text-sm font-medium">{t("button.transfer")}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Audio Controls - Only show during active call */}
                {!isCallEnded && (
                  <div className="px-6 pb-4 space-y-4">
                    {/* Mic Volume */}
                    <div className="flex items-center gap-3">
                      <Mic
                        className={`h-4 w-4 ${isMuted ? "text-red-600" : "text-gray-600"}`}
                      />
                      <span className="text-sm text-gray-600 w-16">
                        {t("label.mic")} {micVolume}%
                      </span>
                      <div className="flex-1 relative">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={micVolume}
                          onChange={(e) =>
                            handleMicVolumeChange(parseInt(e.target.value))
                          }
                          className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer slider"
                          style={{
                            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${micVolume}%, #e5e7eb ${micVolume}%, #e5e7eb 100%)`,
                          }}
                          disabled={isMuted}
                        />
                      </div>
                      <button
                        onClick={handleSettingsToggle}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        <Settings className="h-4 w-4 text-gray-600" />
                      </button>
                    </div>

                    {/* Speaker Volume */}
                    <div className="flex items-center gap-3">
                      <Volume2 className="h-4 w-4 text-gray-600" />
                      <span className="text-sm text-gray-600 w-16">
                        {t("label.speaker")} {speakerVolume}%
                      </span>
                      <div className="flex-1 relative">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={speakerVolume}
                          onChange={(e) =>
                            handleSpeakerVolumeChange(parseInt(e.target.value))
                          }
                          className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer slider"
                          style={{
                            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${speakerVolume}%, #e5e7eb ${speakerVolume}%, #e5e7eb 100%)`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Call Remarks Section - Only show after call ends */}
                {isCallEnded && (
                  <div className="px-6 pb-6">
                    <div className="text-center mb-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <div className="w-6 h-6 border-2 border-orange-500 rounded"></div>
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-1">
                        {t("label.call_completed_add_remarks")}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {t("label.please_complete_your_call_documentation_before_closing")}
                      </p>
                    </div>

                    {/* Call Disposition */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t("label.call_disposition")}
                      </label>
                      <Select
                        value={callDisposition}
                        onValueChange={setCallDisposition}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t("label.select_disposition")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="payment_promise">
                            {t("label.payment_promise")}
                          </SelectItem>
                          <SelectItem value="no_answer">{t("label.no_answer")}</SelectItem>
                          <SelectItem value="busy">{t("label.busy")}</SelectItem>
                          <SelectItem value="callback_requested">
                            {t("label.callback_requested")}
                          </SelectItem>
                          <SelectItem value="wrong_number">
                            {t("label.wrong_number")}
                          </SelectItem>
                          <SelectItem value="not_interested">
                            {t("label.not_interested")}
                          </SelectItem>
                          <SelectItem value="payment_made">
                            {t("label.payment_made")}
                          </SelectItem>
                          <SelectItem value="dispute">{t("label.dispute")}</SelectItem>
                          <SelectItem value="other">{t("label.other")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Remark */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t("label.remark")}
                      </label>
                      <textarea
                        value={callRemark}
                        onChange={(e) => {
                          if (e.target.value.length <= 500) {
                            setCallRemark(e.target.value);
                          }
                        }}
                        className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={3}
                        placeholder={t("label.enter_call_details_customer_response_next_steps_etc")}
                        maxLength={500}
                      />
                      <div className="text-right text-xs text-gray-500 mt-1">
                        {callRemark.length}{t("label.500_characters")}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      <Button
                        onClick={handleSaveRemark}
                        className="w-full bg-gray-900 hover:bg-gray-800 text-white py-3 rounded-lg font-medium"
                        disabled={!callDisposition || !callRemark.trim()}
                      >
                        {isCallEnded ? "Save & Close" : "Save Remark"}
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* PINFL Popup */}
          {showSimilarPinfl && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <Card className="w-full max-w-2xl mx-4 bg-white rounded-lg shadow-2xl border-0 overflow-hidden max-h-[80vh] overflow-y-auto">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg font-semibold text-gray-900">
                        {t("label.pinfl")}
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600">
                        {t("label.all_records_for_pinfl")} {currentCallData?.pinfl}
                      </CardDescription>
                    </div>
                    <button
                      onClick={handleCloseSimilarPinfl}
                      className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                      title={t("button.close")}
                    >
                      <XCircle className="h-5 w-5" />
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  {similarPinflRecords.length > 0 ? (
                    <div className="space-y-3">
                      {similarPinflRecords.map((record) => (
                        <div
                          key={record.id}
                          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-medium text-gray-900">
                                {record.name}
                              </h4>
                              <Badge
                                variant={
                                  record.status === "Active"
                                    ? "default"
                                    : record.status === "Completed"
                                      ? "secondary"
                                      : record.status === "Pending"
                                        ? "outline"
                                        : "destructive"
                                }
                                className="text-xs"
                              >
                                {record.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              {t("label.account")} {record.account}
                            </p>
                            <p className="text-sm font-medium text-gray-900">
                              {t("label.amount")} {record.amount.toLocaleString()} {t("label.uzs")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                
                                navigator.clipboard.writeText(record.account);
                                toast({
                                  title: t("button.call_log_actions_copy_title"),
                                  description:
                                    t("button.account_number_copied_to_clipboard"),
                                });
                              }}
                              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                              title={t("button.copy_account_number")}
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                              title={t("button.view_details")}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {t("label.no_records_found")}
                      </h3>
                      <p className="text-gray-600">
                        {t("label.no_records_found_for_this_pinfl")}
                      </p>
                    </div>
                  )}

                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <span>{t("label.total_records")} {similarPinflRecords.length}</span>
                      <Button
                        onClick={handleCloseSimilarPinfl}
                        variant="outline"
                        size="sm"
                      >
                        {t("button.close")}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Phone Call Bar - Right Sidebar */}
        <div className="w-80 bg-white border-l border-gray-200 shadow-lg flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PhoneCall className="h-5 w-5 text-white" />
                <h3 className="font-semibold text-white">{t("label.phone_dialer")}</h3>
              </div>
              <div className="flex items-center gap-1">
                <div
                  className={`w-2 h-2 rounded-full ${
                    phoneCallBarStatus === "ready"
                      ? "bg-green-400 animate-pulse"
                      : phoneCallBarStatus === "dialing"
                        ? "bg-yellow-400 animate-pulse"
                        : phoneCallBarStatus === "connected"
                          ? "bg-blue-400"
                          : "bg-orange-400"
                  }`}
                ></div>
                <span className="text-xs text-blue-100">
                  {phoneCallBarStatus === "ready"
                    ? "Ready"
                    : phoneCallBarStatus === "dialing"
                      ? "Dialing"
                      : phoneCallBarStatus === "connected"
                        ? "Connected"
                        : "On Hold"}
                </span>
              </div>
            </div>
          </div>

          {/* Phone Number Input */}
          <audio ref={audioRef} style={{ display: "none" }} autoPlay controls />
          <div className="p-4 border-b border-gray-200">
            <div className="space-y-3">
              <div>
                <Label htmlFor="phoneNumber" className="text-xs text-gray-500">
                  {t("label.phone_number")}
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="phoneNumber"
                    type="tel"
                    value={currentPhoneNumber}
                    onChange={(e) => setCurrentPhoneNumber(e.target.value)}
                    placeholder={t("message.998_90_123_45_67")}
                    className="font-mono text-lg flex-1"
                    disabled={phoneCallBarStatus !== "ready"}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPhoneNumber("")}
                    disabled={phoneCallBarStatus !== "ready"}
                    className="px-3"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">
                  {t("label.contact")} {currentContactName}
                </span>
                <Badge
                  variant={
                    phoneCallBarStatus === "connected" ? "default" : "outline"
                  }
                  className={`text-xs ${
                    phoneCallBarStatus === "connected"
                      ? "bg-green-100 text-green-800"
                      : phoneCallBarStatus === "dialing"
                        ? "bg-yellow-100 text-yellow-800"
                        : phoneCallBarStatus === "on_hold"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {phoneCallBarStatus === "ready"
                    ? "Ready"
                    : phoneCallBarStatus === "dialing"
                      ? "Dialing..."
                      : phoneCallBarStatus === "connected"
                        ? "Connected"
                        : "On Hold"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Keypad */}
          <div className="p-4 border-b border-gray-200">
            <div className="grid grid-cols-3 gap-3">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
                (digit) => (
                  <Button
                    key={digit}
                    variant="outline"
                    className="h-12 text-lg font-semibold hover:bg-blue-50 hover:border-blue-300 transition-colors"
                    onClick={() => handleKeypadPress(digit)}
                  >
                    {digit}
                  </Button>
                ),
              )}
            </div>
          </div>

          {/* Call Controls */}
          <div className="p-4 border-b border-gray-200">
            <div className="space-y-3">
              {/* Connect/Disconnect Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  className={`h-14 font-bold text-white transition-all duration-200 shadow-lg ${
                    phoneCallBarStatus === "ready"
                      ? "bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 hover:shadow-xl transform hover:scale-105"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                  onClick={handlePhoneCallBarCall}
                  disabled={phoneCallBarStatus !== "ready"}
                >
                  {phoneCallBarStatus === "dialing" ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {t("button.connecting")}
                    </>
                  ) : (
                    <>
                      <PhoneCall className="h-5 w-5 mr-2" />
                      {t("button.connect")}
                    </>
                  )}
                </Button>

                <Button
                  className={`h-14 font-bold text-white transition-all duration-200 shadow-lg ${
                    phoneCallBarStatus !== "ready"
                      ? "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 hover:shadow-xl transform hover:scale-105"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                  onClick={handlePhoneCallBarDisconnect}
                  disabled={phoneCallBarStatus === "ready"}
                >
                  <Phone className="h-5 w-5 mr-2" />
                  {t("button.disconnect")}
                </Button>
              </div>

              {/* Call Status Indicator */}
              {phoneCallBarStatus !== "ready" && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border">
                  <div className="flex items-center">
                    <div
                      className={`w-3 h-3 rounded-full mr-2 ${
                        phoneCallBarStatus === "dialing"
                          ? "bg-yellow-400 animate-pulse"
                          : phoneCallBarStatus === "connected"
                            ? "bg-green-400 animate-pulse"
                            : "bg-orange-400"
                      }`}
                    ></div>
                    <span className="text-sm font-medium text-gray-700">
                      {phoneCallBarStatus === "dialing"
                        ? "Connecting..."
                        : phoneCallBarStatus === "connected"
                          ? "Call Active"
                          : "Call On Hold"}
                    </span>
                  </div>
                  {phoneCallBarStatus === "connected" && (
                    <div className="text-xs text-gray-500 font-mono">
                      {Math.floor(callDuration / 60)
                        .toString()
                        .padStart(2, "0")}
                      :{(callDuration % 60).toString().padStart(2, "0")}
                    </div>
                  )}
                </div>
              )}

              {/* Secondary Controls */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePhoneCallBarMute}
                  className={`transition-colors ${isPhoneCallBarMuted ? "bg-red-50 border-red-200 text-red-700 hover:bg-red-100" : "hover:bg-gray-50"}`}
                  disabled={phoneCallBarStatus === "ready"}
                >
                  {isPhoneCallBarMuted ? (
                    <MicOff className="h-4 w-4 mr-1" />
                  ) : (
                    <Mic className="h-4 w-4 mr-1" />
                  )}
                  {isPhoneCallBarMuted ? "Unmute" : "Mute"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePhoneCallBarHold}
                  className={`transition-colors ${isOnHold ? "bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100" : "hover:bg-gray-50"}`}
                  disabled={
                    phoneCallBarStatus !== "connected" &&
                    phoneCallBarStatus !== "on_hold"
                  }
                >
                  <Headphones className="h-4 w-4 mr-1" />
                  {isOnHold ? "Resume" : "Hold"}
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-4 border-b border-gray-200">
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700 mb-2">
                {t("label.quick_actions")}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={handleScheduleCallback}
                >
                  <Calendar className="h-3 w-3 mr-1" />
                  {t("button.hard_collection_tabs_schedule")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={handleScheduleCallback}
                >
                  <Timer className="h-3 w-3 mr-1" />
                  {t("button.callback")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={handleTransferCall}
                >
                  <Users className="h-3 w-3 mr-1" />
                  {t("button.transfer")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs"
                  onClick={handleCopyPhoneNumber}
                >
                  <Copy className="h-3 w-3 mr-1" />
                  {t("button.call_log_actions_copy_button")}
                </Button>
              </div>
            </div>
          </div>

          {/* Call History */}
          <div className="flex-1 p-4 overflow-auto">
            <div className="text-sm font-medium text-gray-700 mb-3">
              {t("label.recent_calls")}
            </div>
            <div className="space-y-2">
              {[
                {
                  name: "Alice Johnson",
                  number: "+998 90 111 22 33",
                  time: "2 min ago",
                  status: "completed",
                },
                {
                  name: "Bob Smith",
                  number: "+998 90 444 55 66",
                  time: "5 min ago",
                  status: "missed",
                },
                {
                  name: "Carol Davis",
                  number: "+998 90 777 88 99",
                  time: "8 min ago",
                  status: "completed",
                },
              ].map((call, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {call.name}
                    </div>
                    <div className="text-xs text-gray-500">{call.number}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500">{call.time}</div>
                    <div
                      className={`text-xs ${
                        call.status === "completed"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {call.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Keyboard Shortcuts Help */}
          <div className="p-4 border-t border-gray-200">
            <div className="text-sm font-medium text-gray-700 mb-3">
              {t("label.keyboard_shortcuts")}
            </div>
            <div className="space-y-1 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>{t("label.connect_call")}</span>
                <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">
                  {t("label.ctrl_shift_c")}
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>{t("label.disconnect_call")}</span>
                <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">
                  {t("label.ctrl_shift_d")}
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>{t("label.mute_unmute")}</span>
                <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">
                  {t("label.ctrl_shift_m")}
                </kbd>
              </div>
              <div className="flex justify-between">
                <span>{t("label.hold_resume")}</span>
                <kbd className="px-1 py-0.5 bg-gray-100 rounded text-xs">
                  {t("label.ctrl_shift_h")}
                </kbd>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="p-3 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>{t("label.online")}</span>
              </div>
              <div>{t("label.calls_today_23")}</div>
            </div>
          </div>
        </div>
      </div>
      {/*Calling Dialog*/}
      <CampaignCallingDialog
        callStatus={callStatus}
        setCallStatus={setCallStatus}
        onDetailView={setIsAccountDetailOpen}
        onSimilarView={setIsSimilarPinflOpen}
        isOpen={isCallingDialogOpen}
        onClose={() => {
          setIsCallingDialogOpen(false);
          setSelectedAccounts([]);
        }}
        contactName={debtor?.name || ""}
        phoneNumber={debtor?.phoneNumber || ""}
        campaignId={selectedCampaign}
        accountId={debtor?.recordNo || ""}
        contactInfo={{
          email: debtor?.email,
          company: debtor?.client || "",
          pinfl: debtor?.pinfl || "",
        }}
        selectedAccounts={selectedAccounts}
      />
      {/*Account Details Modal*/}
      {isAccountDetailOpen && (
        <AccountDetailsModal
          isOpen={isAccountDetailOpen}
          onClose={() => setIsAccountDetailOpen(false)}
          customer={debtor}
          onSendSMS={handleSendSMSFromAccountModal}   // ⭐ New callback
          totalDebtAmount={debtor?.totalAmount || 0}
          riskInfo={{
            level: "Low",
            color: "success",
          }}
        />
      )}

      {/*Account Details Modal*/}
      {isSimilarPinflOpen && (
        <SimilarPinflModal
          isOpen={isSimilarPinflOpen}
          onClose={(accounts) => {
            setSelectedAccounts(accounts)
            setIsSimilarPinflOpen(false)
          }}
          pinfl={debtor?.pinfl || ""}
          selectedAccounts={selectedAccounts}
        />
      )}

      {/* Send SMS Modal */}
      {openSMS && (
        <SendSMSModal
          isOpen={openSMS}
          onClose={() => setSMSOpen(false)}
          recordNo={Number(debtor?.recordNo)}
          debtorName={debtor?.name}
          clientName={debtor?.client}
          debtAmount={debtor?.totalAmount || 0}
          phoneNumber={debtor?.phoneNumber}
        />
      )}
    </>
  );
};

export default DialerPageView;

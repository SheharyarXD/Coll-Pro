import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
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

const DialerPageViewEnhanced: React.FC = () => {
  const { t } = useLanguage();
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
  const { toast } = useToast();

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

    // Simulate fetching agent statuses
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
              contact: "John Doe",
              disposition: "payment_promise",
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
    fetchStatus();
  }, []);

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
    }, 5000);

    return () => clearInterval(interval);
  }, [realTimeEnabled]);

  const handleStartDialing = async () => {
    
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
    
    setIsPausing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      setDialerStatus((prev) => ({ ...prev, status: "paused" }));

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
    
    setIsStopping(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setDialerStatus((prev) => ({
        ...prev,
        status: "idle",
        currentCampaign: undefined,
      }));
      setSelectedCampaign("");

      toast({
        title: t("message.dialing_stopped"),
        description: t("message.dialing_has_been_stopped_successfully"),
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
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setLoadingStatus(false);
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

  return (
    <div className="p-4">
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
          <div className="flex items-center space-x-2 mr-4">
            <Label htmlFor="realtime">{t("label.real_time_updates")}</Label>
            <Switch
              id="realtime"
              checked={realTimeEnabled}
              onCheckedChange={setRealTimeEnabled}
            />
          </div>
          <Button variant="outline" size="sm" onClick={refreshData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("button.refresh")}
          </Button>
          <Button variant="outline" size="sm" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            {t("button.hard_collection_actions_export_data")}
          </Button>
          <Button variant="outline" size="sm">
            <List className="h-4 w-4 mr-2" />
            {t("button.active_calls")}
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="campaigns">{t("label.campaigns")}</TabsTrigger>
          <TabsTrigger value="agents">{t("button.agents")}</TabsTrigger>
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

        <TabsContent value="campaigns" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">{t("label.campaign_management")}</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                {t("button.filter")}
              </Button>
              <Button size="sm">
                <Upload className="h-4 w-4 mr-2" />
                {t("button.new_campaign")}
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {availableCampaigns.map((campaign, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold">{campaign.name}</h4>
                        <Badge className={getPriorityColor(campaign.priority)}>
                          {campaign.priority}
                        </Badge>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">{t("label.progress")}</p>
                          <Progress
                            value={
                              ((campaign.totalContacts -
                                campaign.contactsRemaining) /
                                campaign.totalContacts) *
                              100
                            }
                            className="w-full mt-1"
                          />
                          <p className="text-xs mt-1">
                            {campaign.totalContacts -
                              campaign.contactsRemaining}{" "}
                            / {campaign.totalContacts}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t("label.success_rate")}</p>
                          <p className="font-semibold">
                            {campaign.successRate}%
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t("label.avg_talk_time")}</p>
                          <p className="font-semibold">
                            {Math.floor(campaign.avgTalkTime / 60)}:
                            {(campaign.avgTalkTime % 60)
                              .toString()
                              .padStart(2, "0")}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t("label.scheduled")}</p>
                          <p className="font-semibold">
                            {campaign.scheduledTime || "Immediate"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <BarChart3 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="agents" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">{t("label.agent_status_monitor")}</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Users className="h-4 w-4 mr-2" />
                {t("button.manage_agents")}
              </Button>
            </div>
          </div>

          <div className="grid gap-4">
            {agentStatuses.map((agent) => (
              <Card key={agent.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Headphones className="h-4 w-4" />
                          <h4 className="font-semibold">{agent.name}</h4>
                        </div>
                        <Badge className={getAgentStatusColor(agent.status)}>
                          {agent.status.replace("_", " ")}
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
                          <p className="font-semibold">{agent.callsHandled}</p>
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
                              (Date.now() - agent.lastActivity.getTime()) /
                                60000,
                            )}
                            {t("label.m_ago")}
                          </p>
                        </div>
                        {agent.currentCall && (
                          <div>
                            <p className="text-gray-600">{t("label.current_contact")}</p>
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
            ))}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.dialer_configuration")}</CardTitle>
              <CardDescription>
                {t("label.configure_dialing_behavior_and_system_settings")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="dialingMode">{t("label.dialing_mode")}</Label>
                    <Select
                      value={dialerSettings.dialingMode}
                      onValueChange={(
                        value: "progressive" | "predictive" | "preview",
                      ) =>
                        setDialerSettings((prev) => ({
                          ...prev,
                          dialingMode: value,
                        }))
                      }
                    >
                      <SelectTrigger id="dialingMode">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="progressive">{t("label.progressive")}</SelectItem>
                        <SelectItem value="predictive">{t("label.predictive")}</SelectItem>
                        <SelectItem value="preview">{t("button.preview")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="callsPerAgent">{t("label.calls_per_agent")}</Label>
                    <Input
                      id="callsPerAgent"
                      type="number"
                      value={dialerSettings.callsPerAgent}
                      onChange={(e) =>
                        setDialerSettings((prev) => ({
                          ...prev,
                          callsPerAgent: parseInt(e.target.value) || 1,
                        }))
                      }
                      min="1"
                      max="10"
                    />
                  </div>

                  <div>
                    <Label htmlFor="maxDialingRatio">{t("label.max_dialing_ratio")}</Label>
                    <Input
                      id="maxDialingRatio"
                      type="number"
                      step="0.1"
                      value={dialerSettings.maxDialingRatio}
                      onChange={(e) =>
                        setDialerSettings((prev) => ({
                          ...prev,
                          maxDialingRatio: parseFloat(e.target.value) || 1,
                        }))
                      }
                      min="1"
                      max="5"
                    />
                  </div>

                  <div>
                    <Label htmlFor="abandonRate">{t("label.target_abandon_rate")}</Label>
                    <Input
                      id="abandonRate"
                      type="number"
                      value={dialerSettings.abandonRate}
                      onChange={(e) =>
                        setDialerSettings((prev) => ({
                          ...prev,
                          abandonRate: parseInt(e.target.value) || 0,
                        }))
                      }
                      min="0"
                      max="20"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="retryAttempts">{t("label.retry_attempts")}</Label>
                    <Input
                      id="retryAttempts"
                      type="number"
                      value={dialerSettings.retryAttempts}
                      onChange={(e) =>
                        setDialerSettings((prev) => ({
                          ...prev,
                          retryAttempts: parseInt(e.target.value) || 0,
                        }))
                      }
                      min="0"
                      max="10"
                    />
                  </div>

                  <div>
                    <Label htmlFor="callTimeout">{t("label.call_timeout_seconds")}</Label>
                    <Input
                      id="callTimeout"
                      type="number"
                      value={dialerSettings.callTimeout}
                      onChange={(e) =>
                        setDialerSettings((prev) => ({
                          ...prev,
                          callTimeout: parseInt(e.target.value) || 10,
                        }))
                      }
                      min="10"
                      max="120"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="recordCalls">{t("label.record_calls")}</Label>
                      <Switch
                        id="recordCalls"
                        checked={dialerSettings.recordCalls}
                        onCheckedChange={(checked) =>
                          setDialerSettings((prev) => ({
                            ...prev,
                            recordCalls: checked,
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="enableAMD">
                        {t("label.enable_amd_answering_machine_detection")}
                      </Label>
                      <Switch
                        id="enableAMD"
                        checked={dialerSettings.enableAMD}
                        onCheckedChange={(checked) =>
                          setDialerSettings((prev) => ({
                            ...prev,
                            enableAMD: checked,
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="enableCallBlending">
                        {t("label.enable_call_blending")}
                      </Label>
                      <Switch
                        id="enableCallBlending"
                        checked={dialerSettings.enableCallBlending}
                        onCheckedChange={(checked) =>
                          setDialerSettings((prev) => ({
                            ...prev,
                            enableCallBlending: checked,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline">{t("button.reset_to_defaults")}</Button>
                <Button>{t("button.save_settings")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DialerPageViewEnhanced;

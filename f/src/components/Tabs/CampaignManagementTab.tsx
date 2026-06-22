// Professional Campaign Management & Predictive Dialer Tab
// Simplified, intuitive interface for managing calling campaigns

import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { useToast } from "@/components/ui/use-toast.ts";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import { campaignManagementService } from "@/services/campaignManagementService";
import { Campaign } from "@/types/debtCollection.enhanced";
import {
  Activity,
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Copy,
  Edit,
  Filter,
  Pause,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  Square,
  Target,
  Trash2,
  XCircle,
  Zap
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext.tsx";

interface CampaignFormData {
  name: string;
  description: string;
  campaignType: "manual" | "predictive" | "progressive" | "preview";
  timezone: string;
  callWindowStart: string;
  callWindowEnd: string;
  allowedDays: number[];
  maxAttempts: number;
  retryIntervalMinutes: number;
  retryEscalationFactor: number;
  dialRatio: number;
  maxConcurrentCalls: number;
  answerMachineDetection: boolean;
  minAmount?: number;
  maxAmount?: number;
  targetRegions: string[];
  targetCollectionStages: string[];
  targetPriorities: string[];
}

export const CampaignManagementTab: React.FC = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const {
    campaigns: contextCampaigns,
    activeCampaign,
    state,
    startCampaign,
    pauseCampaign,
    stopCampaign,
    getCurrentCampaignStats,
  } = useHardCollectionContext();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(
    null,
  );
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("campaigns");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [formData, setFormData] = useState<CampaignFormData>({
    name: "",
    description: "",
    campaignType: "predictive",
    timezone: "Asia/Tashkent",
    callWindowStart: "09:00",
    callWindowEnd: "20:00",
    allowedDays: [1, 2, 3, 4, 5, 6],
    maxAttempts: 3,
    retryIntervalMinutes: 60,
    retryEscalationFactor: 1.5,
    dialRatio: 1.5,
    maxConcurrentCalls: 10,
    answerMachineDetection: true,
    targetRegions: [],
    targetCollectionStages: [],
    targetPriorities: [],
  });

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const timezones = [
    "Asia/Tashkent",
    "Asia/Almaty",
    "Asia/Bishkek",
    "Asia/Dushanbe",
    "Asia/Ashgabat",
  ];

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    
    try {
      setIsLoading(true);
      const response = await fetch(API_ENDPOINTS.CAMPAIGN);
      if (response.ok) {
        const campaignsData = await response.json();
        setCampaigns(campaignsData);
      }
    } catch (error) {
      console.error("Error loading campaigns:", error);
      toast({
        title: t("message.error"),
        description: t("message.load_failed"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCampaign = async () => {
    
    try {
      const newCampaign = await campaignManagementService.createCampaign({
        ...formData,
        createdBy: "current-user-id",
      });

      setCampaigns((prev) => [...prev, newCampaign]);
      setIsCreateDialogOpen(false);
      resetForm();

      toast({
        title: t("message.campaigns_toast_create_success"),
      });
    } catch (error) {
      console.error("Error creating campaign:", error);
      toast({
        title: t("message.error"),
        description: t("message.failed"),
        variant: "destructive",
      });
    }
  };

  const handleUpdateCampaign = async () => {
    
    if (!selectedCampaign) return;

    try {
      const updatedCampaign = await campaignManagementService.updateCampaign(
        selectedCampaign.id,
        formData,
      );

      setCampaigns((prev) =>
        prev.map((c) => (c.id === selectedCampaign.id ? updatedCampaign : c)),
      );
      setIsEditDialogOpen(false);
      setSelectedCampaign(null);
      resetForm();

      toast({
        title: t("message.campaigns_toast_update_success"),
      });
    } catch (error) {
      console.error("Error updating campaign:", error);
      toast({
        title: t("message.error"),
        description: t("message.campaigns_toast_update_failed"),
        variant: "destructive",
      });
    }
  };

  const handleStartCampaign = async (campaignId: string) => {
    
    try {
      await startCampaign(campaignId);
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId ? { ...c, status: "active" } : c)),
      );

      toast({
        title: t("message.campaign_started"),
        description: t("button.campaigns_form_description"),
      });
    } catch (error) {
      console.error("Error starting campaign:", error);
      toast({
        title: t("message.error"),
        description: t("message.campaigns_toast_start_failed"),
        variant: "destructive",
      });
    }
  };

  const handlePauseCampaign = async (campaignId: string) => {
    
    try {
      await pauseCampaign(campaignId);
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId ? { ...c, status: "paused" } : c)),
      );

      toast({
        title: t("message.campaigns_toast_pause_success"),
        description: t("message.campaigns_toast_pause_description"),
      });
    } catch (error) {
      console.error("Error pausing campaign:", error);
      toast({
        title: t("message.error"),
        description: t("message.campaigns_toast_pause_failed"),
        variant: "destructive",
      });
    }
  };

  const handleStopCampaign = async (campaignId: string) => {
    
    try {
      await stopCampaign(campaignId);
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId ? { ...c, status: "cancelled" as const } : c,
        ),
      );

      toast({
        title: t("message.campaigns_toast_stop_success"),
        description: t("message.campaigns_toast_stop_description"),
      });
    } catch (error) {
      console.error("Error stopping campaign:", error);
      toast({
        title: t("message.error"),
        description: t("message.campaigns_toast_stop_failed"),
        variant: "destructive",
      });
    }
  };

  const handleDuplicateCampaign = async (campaign: Campaign) => {
    setFormData({
      name: `${campaign.name} (Copy)`,
      description: campaign.description || "",
      campaignType: campaign.campaignType,
      timezone: campaign.timezone,
      callWindowStart: campaign.callWindowStart,
      callWindowEnd: campaign.callWindowEnd,
      allowedDays: campaign.allowedDays,
      maxAttempts: campaign.maxAttempts,
      retryIntervalMinutes: campaign.retryIntervalMinutes,
      retryEscalationFactor: campaign.retryEscalationFactor,
      dialRatio: campaign.dialRatio,
      maxConcurrentCalls: campaign.maxConcurrentCalls,
      answerMachineDetection: campaign.answerMachineDetection,
      minAmount: campaign.minAmount,
      maxAmount: campaign.maxAmount,
      targetRegions: campaign.targetRegions || [],
      targetCollectionStages: campaign.targetCollectionStages || [],
      targetPriorities: campaign.targetPriorities || [],
    });
    setIsCreateDialogOpen(true);
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    
  if (!confirm(t("button.delete"))) return;

    try {
      await campaignManagementService.deleteCampaign(campaignId);
      setCampaigns((prev) => prev.filter((c) => c.id !== campaignId));

      toast({
        title: t("message.campaigns_toast_delete_success"),
        description: t("message.campaigns_toast_delete_description"),
      });
    } catch (error) {
      console.error("Error deleting campaign:", error);
      toast({
        title: t("message.error"),
        description: t("message.campaigns_toast_delete_failed"),
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      campaignType: "predictive",
      timezone: "Asia/Tashkent",
      callWindowStart: "09:00",
      callWindowEnd: "20:00",
      allowedDays: [1, 2, 3, 4, 5, 6],
      maxAttempts: 3,
      retryIntervalMinutes: 60,
      retryEscalationFactor: 1.5,
      dialRatio: 1.5,
      maxConcurrentCalls: 10,
      answerMachineDetection: true,
      targetRegions: [],
      targetCollectionStages: [],
      targetPriorities: [],
    });
  };

  const openEditDialog = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setFormData({
      name: campaign.name,
      description: campaign.description || "",
      campaignType: campaign.campaignType,
      timezone: campaign.timezone,
      callWindowStart: campaign.callWindowStart,
      callWindowEnd: campaign.callWindowEnd,
      allowedDays: campaign.allowedDays,
      maxAttempts: campaign.maxAttempts,
      retryIntervalMinutes: campaign.retryIntervalMinutes,
      retryEscalationFactor: campaign.retryEscalationFactor,
      dialRatio: campaign.dialRatio,
      maxConcurrentCalls: campaign.maxConcurrentCalls,
      answerMachineDetection: campaign.answerMachineDetection,
      minAmount: campaign.minAmount,
      maxAmount: campaign.maxAmount,
      targetRegions: campaign.targetRegions || [],
      targetCollectionStages: campaign.targetCollectionStages || [],
      targetPriorities: campaign.targetPriorities || [],
    });
    setIsEditDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500 text-white";
      case "paused":
        return "bg-yellow-500 text-white";
      case "completed":
        return "bg-blue-500 text-white";
      case "stopped":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Activity className="h-3 w-3" />;
      case "paused":
        return <Pause className="h-3 w-3" />;
      case "completed":
        return <CheckCircle className="h-3 w-3" />;
      case "stopped":
        return <XCircle className="h-3 w-3" />;
      default:
        return <AlertCircle className="h-3 w-3" />;
    }
  };

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch =
      campaign.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      campaign.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || campaign.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Simplified Campaign Form Component
  const CampaignForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">{t("label.basic_info")}</TabsTrigger>
          <TabsTrigger value="schedule">{t("label.schedule")}</TabsTrigger>
          <TabsTrigger value="dialer">{t("label.dialer_settings")}</TabsTrigger>
        </TabsList>

        {/* Basic Info Tab */}
        <TabsContent value="basic" className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t("label.campaigns_form_name")}</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder={t("label.campaigns_form_name_placeholder")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("label.description")}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder={t("label.campaigns_form_description_placeholder")}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="campaignType">{t("label.campaign_type")}</Label>
              <Select
                value={formData.campaignType}
                onValueChange={(value: any) =>
                  setFormData((prev) => ({ ...prev, campaignType: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">{t("label.campaigns_form_campaign_type_manual")}</SelectItem>
                  <SelectItem value="preview">{t("label.preview")}</SelectItem>
                  <SelectItem value="progressive">{t("label.campaigns_form_campaign_type_progressive")}</SelectItem>
                  <SelectItem value="predictive">{t("label.campaigns_form_campaign_type_predictive")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">{t("label.timezone")}</Label>
              <Select
                value={formData.timezone}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, timezone: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz} value={tz}>
                      {tz}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        {/* Schedule & Rules Tab */}
        <TabsContent value="schedule" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="callWindowStart">{t("label.call_window_start")}</Label>
              <Input
                id="callWindowStart"
                type="time"
                value={formData.callWindowStart}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    callWindowStart: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="callWindowEnd">{t("label.call_window_end")}</Label>
              <Input
                id="callWindowEnd"
                type="time"
                value={formData.callWindowEnd}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    callWindowEnd: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("label.allowed_days")}</Label>
            <div className="flex gap-2">
              {dayNames.map((day, index) => (
                <Button
                  key={index}
                  variant={
                    formData.allowedDays.includes(index) ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => {
                    const newDays = formData.allowedDays.includes(index)
                      ? formData.allowedDays.filter((d) => d !== index)
                      : [...formData.allowedDays, index];
                    setFormData((prev) => ({ ...prev, allowedDays: newDays }));
                  }}
                >
                  {[
                    t("button.sun"),
                    t("button.mon"),
                    t("button.tue"),
                    t("button.wed"),
                    t("button.thu"),
                    t("button.fri"),
                    t("button.sat"),
                  ][index]}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxAttempts">{t("label.max_attempts")}</Label>
              <Input
                id="maxAttempts"
                type="number"
                min="1"
                max="10"
                value={formData.maxAttempts}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    maxAttempts: parseInt(e.target.value),
                  }))
                }
              />
              <p className="text-xs text-gray-500">{t("label.hint")}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="retryInterval">{t("label.retry_interval")}</Label>
              <Input
                id="retryInterval"
                type="number"
                min="1"
                value={formData.retryIntervalMinutes}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    retryIntervalMinutes: parseInt(e.target.value),
                  }))
                }
              />
              <p className="text-xs text-gray-500">{t("label.campaigns_form_retry_interval_hint")}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="escalationFactor">{t("label.escalation_factor")}</Label>
              <Input
                id="escalationFactor"
                type="number"
                step="0.1"
                min="1"
                max="5"
                value={formData.retryEscalationFactor}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    retryEscalationFactor: parseFloat(e.target.value),
                  }))
                }
              />
              <p className="text-xs text-gray-500">{t("label.campaigns_form_escalation_factor_hint")}</p>
            </div>
          </div>
        </TabsContent>

        {/* Dialer Settings Tab */}
        <TabsContent value="dialer" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dialRatio">{t("label.dial_ratio")}</Label>
              <Select
                value={formData.dialRatio.toString()}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    dialRatio: parseFloat(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1.0">{t("label.campaigns_form_dial_ratio_option_1_0")}</SelectItem>
                  <SelectItem value="1.2">{t("label.2")}</SelectItem>
                  <SelectItem value="1.5">{t("label.5")}</SelectItem>
                  <SelectItem value="2.0">{t("label.campaigns_form_dial_ratio_option_2_0")}</SelectItem>
                  <SelectItem value="2.5">{t("label.campaigns_form_dial_ratio_option_2_5")}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">{t("label.campaigns_form_dial_ratio_hint")}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxConcurrentCalls">{t("label.max_concurrent_calls")}</Label>
              <Input
                id="maxConcurrentCalls"
                type="number"
                min="1"
                max="100"
                value={formData.maxConcurrentCalls}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    maxConcurrentCalls: parseInt(e.target.value),
                  }))
                }
              />
              <p className="text-xs text-gray-500">{t("label.campaigns_form_max_concurrent_calls_hint")}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 p-4 bg-gray-50 rounded-lg">
            <Switch
              id="answerMachineDetection"
              checked={formData.answerMachineDetection}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  answerMachineDetection: checked,
                }))
              }
            />
            <div className="flex-1">
              <Label
                htmlFor="answerMachineDetection"
                className="cursor-pointer"
              >
                {t("label.amd")}
              </Label>
              <p className="text-xs text-gray-500">{t("label.campaigns_form_amd_hint")}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label>{t("label.amount_range")}</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Input
                  type="number"
                  step="0.01"
                  value={formData.minAmount || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      minAmount: parseFloat(e.target.value) || undefined,
                    }))
                  }
                  placeholder={t("label.campaigns_form_min_amount_placeholder")}
                />
              </div>
              <div className="space-y-2">
                <Input
                  type="number"
                  step="0.01"
                  value={formData.maxAmount || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maxAmount: parseFloat(e.target.value) || undefined,
                    }))
                  }
                  placeholder={t("label.campaigns_form_max_amount_placeholder")}
                />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => {
            if (isEdit) {
              setIsEditDialogOpen(false);
            } else {
              setIsCreateDialogOpen(false);
            }
            resetForm();
          }}
        >
          {t("button.cancel")}
        </Button>
        <Button onClick={isEdit ? handleUpdateCampaign : handleCreateCampaign}>
          {isEdit ? t("button.campaigns_form_update") : t("button.create_campaign")}
        </Button>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-gray-600">{t("label.campaigns_loading")}</p>
        </div>
      </div>
    );
  }

  const campaignStats = getCurrentCampaignStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Target className="h-8 w-8 text-blue-600" />
            {t("label.campaign_management")}
          </h2>
          <p className="text-gray-600 mt-1">{t("label.subtitle")}</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              {t("button.new_campaign")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t("label.campaigns_create_dialog_title")}</DialogTitle>
              <DialogDescription>
                {t("label.campaigns_create_dialog_description")}
              </DialogDescription>
            </DialogHeader>
            <CampaignForm />
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Campaign Banner */}
      {activeCampaign && (
        <Card className="border-2 border-blue-500 bg-gradient-to-r from-blue-50 to-green-50">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center space-x-2">
                <div className="relative">
                  <Activity className="h-6 w-6 text-blue-600 animate-pulse" />
                  <span className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-ping"></span>
                </div>
                <span className="text-xl">{t("label.label")} {activeCampaign.name}</span>
                <Badge className="ml-2 bg-green-500 text-white gap-1">
                  <Zap className="h-3 w-3" />
                  {t("label.live")}
                </Badge>
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePauseCampaign(activeCampaign.id)}
                  className="gap-2"
                >
                  <Pause className="h-4 w-4" />
                  {t("button.pause")}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleStopCampaign(activeCampaign.id)}
                  className="gap-2"
                >
                  <Square className="h-4 w-4" />
                  {t("button.stop")}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-blue-600">
                  {campaignStats?.callsToday || 0}
                </div>
                <div className="text-sm text-gray-600 mt-1">{t("label.campaigns_stats_today_calls")}</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-green-600">
                  {campaignStats?.successRate || 0}%
                </div>
                <div className="text-sm text-gray-600 mt-1">{t("label.success_rate")}</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-purple-600">
                  {campaignStats?.activeAgents || 0}
                </div>
                <div className="text-sm text-gray-600 mt-1">{t("label.active_agents")}</div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                <div className="text-3xl font-bold text-orange-600">
                  {campaignStats?.averageWaitTime || 0}{t("label.s")}
                </div>
                <div className="text-sm text-gray-600 mt-1">{t("label.avg_wait")}</div>
              </div>
            </div>

            <div className="bg-white p-3 rounded-lg shadow-sm">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">{t("label.campaign_progress")}</span>
                <span className="font-bold text-blue-600">
                  {campaignStats?.progress || 0}%
                </span>
              </div>
              <Progress value={campaignStats?.progress || 0} className="h-3" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t("label.placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_status")}</SelectItem>
                <SelectItem value="active">{t("message.active")}</SelectItem>
                <SelectItem value="paused">{t("label.paused")}</SelectItem>
                <SelectItem value="ready">{t("label.ready")}</SelectItem>
                <SelectItem value="completed">{t("label.completed")}</SelectItem>
                <SelectItem value="stopped">{t("label.stopped")}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadCampaigns} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              {t("button.refresh")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Campaigns Grid */}
      {filteredCampaigns.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {t("label.campaigns_empty_title")}
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery || statusFilter !== "all"
                ? t("label.campaigns_empty_hint_filters")
                : t("label.create")}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                {t("button.new_campaign")}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign) => (
            <Card
              key={campaign.id}
              className="hover:shadow-xl transition-all duration-200 hover:-translate-y-1"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {campaign.name}
                      {campaign.campaignType === "predictive" && (
                        <Zap className="h-4 w-4 text-yellow-500" />
                      )}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {campaign.description || t("label.no_description")}
                    </p>
                  </div>
                  <Badge
                    className={`${getStatusColor(campaign.status)} gap-1 ml-2`}
                  >
                    {getStatusIcon(campaign.status)}
                    {t(`campaigns.status.${campaign.status}`) || campaign.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">
                      {campaign.callWindowStart} - {campaign.callWindowEnd}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">
                      {campaign?.allowedDays?.length || 0} {t("label.days")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600 capitalize">
                      {campaign.campaignType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">
                      {campaign.maxAttempts}
                      {t("label.attempts_suffix")}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    {campaign.status === "active" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePauseCampaign(campaign.id)}
                        className="gap-1"
                      >
                        <Pause className="h-3 w-3" />
                        {t("button.pause")}
                      </Button>
                    ) : campaign.status === "paused" ? (
                      <Button
                        size="sm"
                        onClick={() => handleStartCampaign(campaign.id)}
                        className="gap-1 bg-green-600 hover:bg-green-700"
                      >
                        <Play className="h-3 w-3" />
                        {t("button.resume")}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleStartCampaign(campaign.id)}
                        className="gap-1"
                      >
                        <Play className="h-3 w-3" />
                        {t("button.start")}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditDialog(campaign)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDuplicateCampaign(campaign)}
                      title={t("button.duplicate")}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      title={t("button.label_delete")}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("label.campaigns_edit_dialog_title")}</DialogTitle>
            <DialogDescription>{t("label.campaigns_edit_dialog_description")}</DialogDescription>
          </DialogHeader>
          <CampaignForm isEdit />
        </DialogContent>
      </Dialog>
    </div>
  );
};

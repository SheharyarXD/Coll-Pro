import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api";
import React, { useEffect, useMemo, useState } from "react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";
import {MultiSelect} from "@/components/ui/multi-select.tsx";
import {useApp} from "@/contexts/AppContext.tsx";
import {CampaignStats} from "@/components/DialerPageView.tsx";
import {ApiResponse} from "@/types/api.ts";

type RecycleStatus = "ALL" | "NA" | "BUSY";

interface CampaignRecyclePanelProps {
  campaign: CampaignStats;
  onCampaign: React.Dispatch<React.SetStateAction<CampaignStats[]>>;
}

const statusOptions: { value: RecycleStatus; labelKey: string }[] = [
  { value: "ALL", labelKey: "systemSettings.campaignRecycle.option.all" },
  { value: "NA", labelKey: "systemSettings.campaignRecycle.option.na" },
  { value: "BUSY", labelKey: "systemSettings.campaignRecycle.option.busy" },
];

const CampaignRecyclePanel: React.FC<CampaignRecyclePanelProps> = ({campaign,onCampaign}) => {
  const {agents} = useApp();
  const [selectedAgent, setSelectedAgent] = useState<string[]>(campaign?.users?.map(u => String(u.id)) || []);
  const [activeTab, setActiveTab] = useState<string>("recycle");
  const [listId, setListId] = useState<string>(
      campaign?.id ? String(campaign?.id) : "",
  );
  const [recycleStatus, setRecycleStatus] = useState<RecycleStatus>("ALL");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    setListId(campaign?.id ? String(campaign?.id) : "");
    setMessage(null);
    setError(null);
  }, [campaign?.id]);

  const statusLabel = useMemo(
    () =>
      statusOptions.find((option) => option.value === recycleStatus)?.labelKey ||
      recycleStatus,
    [recycleStatus],
  );

  const handleRecycle = async () => {
    
    if (!listId.trim()) {
      const validationMessage = t("label.list_id",
      );
      setError(validationMessage);
      setMessage(null);
      toast({
        title: t("message.system_settings_campaign_recycle_title"),
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    const listIdNumber = Number(listId);
    if (!Number.isInteger(listIdNumber) || listIdNumber <= 0) {
      const validationMessage = t("label.list_id_invalid",
      );
      setError(validationMessage);
      setMessage(null);
      toast({
        title: t("message.system_settings_campaign_recycle_title"),
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.VICIDIAL_RECYCLE_CAMPAIGN,
        {
          listId: listIdNumber,
          status: recycleStatus,
        },
      );
      if (!response.success) {
        throw new Error(response.error || t("label.system_settings_campaign_recycle_error"));
      }
      const localizedStatus = t(statusLabel as string);
      const successMessage = t("label.system_settings_campaign_recycle_success", {
        statuses: localizedStatus,
      });
      setMessage(successMessage);
      toast({
        title: t("message.system_settings_campaign_recycle_title"),
        description: successMessage,
      });
    } catch (err: any) {
      const serverMessage = err?.message || t("label.system_settings_campaign_recycle_error");
      setError(serverMessage);
      toast({
        title: t("message.system_settings_campaign_recycle_title"),
        description: serverMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  const handleAssign = async () => {
    
    if (!listId.trim()) {
      const validationMessage = t("label.list_id",
      );
      setError(validationMessage);
      setMessage(null);
      toast({
        title: t("message.system_settings_campaign_recycle_title"),
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    const listIdNumber = Number(listId);
    if (!Number.isInteger(listIdNumber) || listIdNumber <= 0) {
      const validationMessage = t("label.list_id_invalid",
      );
      setError(validationMessage);
      setMessage(null);
      toast({
        title: t("button.assign_agent"),
        description: validationMessage,
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse = await apiClient.post(
        API_ENDPOINTS.ASSIGN_CAMPAIGN_AGENT(listIdNumber),
        {
          agentIds: selectedAgent,
        },
      );
      if (!response.success) {
        throw new Error(response.error || t("message.something_went_wrong"));
      }
      onCampaign(prev =>
          prev.map(p =>
              p.id === campaign.id
                  ? { ...p, users: response.data.users }
                  : p
          )
      );
      setMessage(t("message.campaign_agent_updated"));
      toast({
        title: t("button.assign_agent"),
        description: t("message.campaign_agent_updated"),
      });
    } catch (err: any) {
      const serverMessage = err?.message || t("message.something_went_wrong");
      setError(serverMessage);
      toast({
        title: t("button.assign_agent"),
        description: serverMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  return (
      <>
        <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-4"
        >
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="recycle">{t("label.recycle")}</TabsTrigger>
              <TabsTrigger value="agents">{t("button.agents")}</TabsTrigger>
            </TabsList>

          <TabsContent value="recycle" className="space-y-6">
            <div className="space-y-3">
              {/*<div>*/}
              {/*  <Label htmlFor="recycleListId">*/}
              {/*    {t("label.list_id_label")}*/}
              {/*  </Label>*/}
              {/*  <Input*/}
              {/*    id="recycleListId"*/}
              {/*    value={listId}*/}
              {/*    onChange={(event) => setListId(event.target.value)}*/}
              {/*    placeholder={t("label.list_id_placeholder")}*/}
              {/*  />*/}
              {/*</div>*/}
              <div>
                <Label htmlFor="recycleStatus">
                  {t("label.status_label")}
                </Label>
                <p className="text-xs text-muted-foreground">
                  {t("label.status_description")}
                </p>
                <Select
                    value={recycleStatus}
                    onValueChange={(value) => setRecycleStatus(value as RecycleStatus)}
                >
                  <SelectTrigger id="recycleStatus">
                    <SelectValue placeholder={t("label.status_label")}/>
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {t(option.labelKey)}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {message && (
                  <Alert className="border-blue-200 bg-blue-50">
                    <AlertDescription>{message}</AlertDescription>
                  </Alert>
              )}
              {error && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
              )}
              <Button
                  onClick={handleRecycle}
                  disabled={loading}
                  className="w-full"
              >
                {loading
                    ? `${t("button.system_settings_campaign_recycle_button")}...`
                    : t("button.system_settings_campaign_recycle_button")}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="agents" className="space-y-6">
            <div className="space-y-3">
              <div>
                <Label htmlFor="recycleListId">
                  {t("button.agents")}
                </Label>
                <MultiSelect options={agents}
                             selected={selectedAgent}
                             onChange={(value) => {
                              console.log(value);
                              setSelectedAgent(value)
                            }}
                             labelKey={t("label.name")}
                             valueKey={t("label.id")}
                             placeholder={t("label.select_agent")}/>
              </div>
              {message && (
                  <Alert className="border-blue-200 bg-blue-50">
                    <AlertDescription>{message}</AlertDescription>
                  </Alert>
              )}
              {error && (
                  <Alert className="border-red-200 bg-red-50">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
              )}
              <Button
                  onClick={handleAssign}
                  disabled={loading}
                  className="w-full"
              >
                {t("button.assign_agent")}
                {loading && `...`}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </>

  );
};

export default CampaignRecyclePanel;

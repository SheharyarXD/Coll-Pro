import React, { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  RefreshCw,
  Save,
  Download,
  Upload,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import GeneralSettings from "./GeneralSettings";
import StatusSettings from "./StatusSettings";
import ApiSettings from "./ApiSettings";
import IvrSettings from "./IVRSettings";
import SMSSettings from "./SMSSettingsNew";
import AIDialerSettings from "./AIDialerSettings";
import SipSettings from "./SipSettings";
import SmsForAiApiRegistration from "./SmsForAiApiRegistration";
import ClientInformationView from "./ClientInformationView";
import BranchSettings from "./BranchSettings";
import { StatusCode, SystemSettingsData } from "@/types/system-settings";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { ApiResponse } from "@/types/api.ts";
import { useAuth } from "@/contexts/AuthContext.tsx";
const SystemSettings: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { settings, statuses } = useAuth();
  const [data, setData] = useState<SystemSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<string>("general");

  const fetchData = async (
    businessSettings: Record<any, any> | null,
    statusCodes: StatusCode[],
    refresh: boolean = false,
  ) => {
    
    try {
      setLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const branchResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.BRANCH,
      );
      let branches = [];
      if (branchResponse.success) {
        branches = branchResponse.data;
      }
      let ivrSettings = {
        mainGreeting: "Welcome to our service.",
        menuOptions: ["Sales", "Support", "Billing"],
      };
      const ivrSettingResponse: ApiResponse = await apiClient.get(
          API_ENDPOINTS.IVR_SETTING,
      );

      if (ivrSettingResponse.success) {
        ivrSettings = ivrSettingResponse.data;
      }
      let settings: Record<string, any> = {};
      if (refresh) {
        const settingResponse: ApiResponse = await apiClient.get(
          API_ENDPOINTS.BUSINESS_SETTING,
        );
        if (settingResponse.success) {
          businessSettings = settingResponse.data;
        }
        const statusResponse: ApiResponse = await apiClient.get(
          API_ENDPOINTS.STATUS,
        );
        if (statusResponse.success) {
          statusCodes = statusResponse.data;
        }

      }
      setData({
        systemName: businessSettings?.systemName || "",
        timezone: businessSettings?.timezone || "",
        dateFormat: businessSettings?.dateFormat || "",
        systemStatus: {
          database: "Online",
          telephony: "Connected",
          crmSync: "Active",
        },
        clientSettings: {
          clientName: "Default Client",
          clientCode: "DC001",
          clientIndustry: "Financial Services",
          clientContactPerson: "John Doe",
          clientContactEmail: "john.doe@example.com",
          clientContactPhone: "+1234567890",
          clientActive: true,
        },
        branchSettings: {
          branches: branches,
          autoAssignDefault: settings["auto_assign_default_branch"] == 1,
          requireBranchSelection: settings["required_branch_for_user"] == 1,
          showBranchInUserList: settings["show_branch_in_user_list"] == 1,
        },
        statusCodes: statusCodes,
        apiSettings: {
          apiKey: "sk_example_12345",
          apiEndpoint: "https://api.example.com/v1",
          webhookUrl: "https://your-app.com/webhook",
          oauthClientId: "client_123",
          oauthClientSecret: "secret_abc",

          apiVersion: '1.0.0',
          environment: 'development',
          authMethod: 'api-key' ,
          bearerToken: "string",
          requestTimeout: 30,
          maxRetries: 1,
          rateLimitPerMinute: 60,
          enableLogging: true,
          enableCaching: true,
          cacheExpiryMinutes: 3600
        },
        ivrSettings: ivrSettings,
        smsSettings: {
          defaultSenderId: "CollPro",
          autoReplyEnabled: true,
          autoReplyMessage:
            "Thank you for your message. We will get back to you soon.",
          maxMessageLength: 160,
          deliveryReports: true,
          scheduleEnabled: false,
        },
        aiDialerSettings: {
          dialingMode: "predictive",
          maxAttempts: 3,
          callTimeout: 60,
          predictiveRatio: 1.5,
          enableAI: true,
          aiModel: "balanced",
          voiceSpeed: 1.0,
          retryInterval: 300,
          maxConcurrentCalls: 10,
          abandonmentThreshold: 5,
        },
        voiceBroadcast: {
          enabled: false,
          maxConcurrentCalls: 50,
          voiceMessage: "Important announcement.",
          callTimeout: 30,
          retryAttempts: 2,
          retryDelay: 600,
          timeZoneHandling: true,
          callWindowStart: "09:00",
          callWindowEnd: "18:00",
          daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          callRecording: true,
          deliveryReports: true,
        },
        predictiveDialer: {
          enabled: true,
          algorithmType: "advanced",
          callRatio: 1.5,
          maxWaitTime: 10,
          abandonedCallThreshold: 3,
          agentAvailabilityThreshold: 80,
          callPacing: "automatic",
          predictiveAccuracy: 90,
          callDistribution: "skill-based",
          callRecording: true,
          realTimeMonitoring: true,
        },
      });
      setError(null);
    } catch (err) {
      setError(t("message.failed_to_fetch"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (settings) {
      fetchData(settings, statuses);
    }
  }, [settings]);

  const handleSaveAll = async () => {
    
    setSaving(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setLastSaved(new Date());
    } catch (err) {
      setError(t("message.failed_to_save"));
    } finally {
      setSaving(false);
    }
  };

  const handleExportSettings = () => {
    
    if (data) {
      const dataStr = JSON.stringify(data, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
      const exportFileDefaultName = "system-settings.json";
      const linkElement = document.createElement("a");
      linkElement.setAttribute("href", dataUri);
      linkElement.setAttribute("download", exportFileDefaultName);
      linkElement.click();
    }
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        
        try {
          const importedData = JSON.parse(e.target?.result as string);
          setData(importedData);
        } catch (err) {
          setError(t("message.failed_to_import"));
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            {t("button.system_settings")}
          </h1>
          <p className="text-gray-600">{t("label.system_settings_description")}</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchData(settings, statuses, true)}
            disabled={loading}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            {t("button.refresh")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportSettings}
            disabled={!data}
          >
            <Download className="h-4 w-4 mr-2" />
            {t("button.export")}
          </Button>
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".json"
              onChange={handleImportSettings}
              className="hidden"
            />
            <Button variant="outline" size="sm" type="button">
              <Upload className="h-4 w-4 mr-2" />
              {t("button.import")}
            </Button>
          </label>
          <Button
            onClick={handleSaveAll}
            disabled={saving || !data}
            className="bg-green-600 hover:bg-green-700"
          >
            {saving ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                {t("button.saving")}
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {t("button.save_all")}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Status Bar */}
      {lastSaved && (
        <Alert className="mb-6 border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            {t("label.last_saved")} {lastSaved.toLocaleTimeString()}
          </AlertDescription>
        </Alert>
      )}

      {/* Error Alert */}
      {error && (
        <Alert className="mb-6 border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="mb-6">
          <CardContent className="p-8">
            <div className="flex items-center justify-center space-x-4">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-lg">{t("label.loading_settings")}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* System Overview */}
      {data && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>{t("label.system_overview")}</span>
              <Badge variant="outline">{data.systemName}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {t("label.database")}:
                </span>
                <Badge
                  variant={
                    data.systemStatus.database === "Online"
                      ? "default"
                      : "destructive"
                  }
                >
                  {data.systemStatus.database === "Online"
                    ? t("label.online")
                    : data.systemStatus.database}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {t("label.telephony")}:
                </span>
                <Badge
                  variant={
                    data.systemStatus.telephony === "Connected"
                      ? "default"
                      : "destructive"
                  }
                >
                  {data.systemStatus.telephony === "Connected"
                    ? t("label.connected")
                    : data.systemStatus.telephony}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {t("label.crm_sync")}:
                </span>
                <Badge
                  variant={
                    data.systemStatus.crmSync === "Active"
                      ? "default"
                      : "destructive"
                  }
                >
                  {data.systemStatus.crmSync === "Active"
                    ? t("message.active")
                    : data.systemStatus.crmSync}
                </Badge>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  
                  setActiveTab("client");
                  toast({
                    title: t("button.create_new_client"),
                    description: t("button.opening_client_settings_tab"),
                  });
                }}
              >
                {t("button.create_new_client")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings Tabs */}
      {data && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-10 lg:grid-cols-10">
            <TabsTrigger value="general">
              {t("label.general")}
            </TabsTrigger>
            <TabsTrigger value="client">{t("label.client")}</TabsTrigger>
            <TabsTrigger value="branch">{t("label.branch")}</TabsTrigger>
            <TabsTrigger value="status">
              {t("label.status")}
            </TabsTrigger>
            <TabsTrigger value="api">
              {t("label.api")}
            </TabsTrigger>
            <TabsTrigger value="ivr">
              {t("label.ivr")}
            </TabsTrigger>
            <TabsTrigger value="sms">
              {t("button.sms")}
            </TabsTrigger>
            <TabsTrigger value="dialer">
              {t("label.ai_dialer")}
            </TabsTrigger>
            <TabsTrigger value="sip">
              {t("label.sip")}
            </TabsTrigger>
            <TabsTrigger value="sms-for-ai-api">
              {t("label.sms_for_ai_api")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="mt-6">
            <GeneralSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="client" className="mt-6">
            <ClientInformationView data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="branch" className="mt-6">
            <BranchSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="status" className="mt-6">
            <StatusSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="api" className="mt-6">
            <ApiSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="ivr" className="mt-6">
            <IvrSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="sms" className="mt-6">
            <SMSSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="dialer" className="mt-6">
            <AIDialerSettings data={data} onDataChange={setData} />
          </TabsContent>
          <TabsContent value="sip" className="mt-6">
            <SipSettings />
          </TabsContent>
          <TabsContent value="sms-for-ai-api" className="mt-6">
            <SmsForAiApiRegistration />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default SystemSettings;

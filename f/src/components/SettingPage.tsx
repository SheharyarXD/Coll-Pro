import React from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import DialerSettingsPage from "./DialerSettingsPage";
import BackCallsSettingPage from "./BackCallsSettingPage";
import SipSettings from "./SipSettings";
import SystemSettings from "./SystemSettings";
import SMSSettings from "./SMSSettings";
import AIDialerSettings from "./AIDialerSettings";
import AIDialogOperationSystemSettings from "./AIDialogOperationSystemSettings";
import { useLanguage } from "../contexts/LanguageContext";

const SettingPage = () => {
    const { t } = useLanguage();
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">{t("button.settings_title")}</h1>
      <Tabs defaultValue="dialer" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="dialer">{t("label.dialer")}</TabsTrigger>
          <TabsTrigger value="back-calls">{t("label.back_calls")}</TabsTrigger>
          <TabsTrigger value="sip">{t("label.sip")}</TabsTrigger>
          <TabsTrigger value="system">{t("label.system")}</TabsTrigger>
          <TabsTrigger value="sms">{t("button.sms")}</TabsTrigger>
          <TabsTrigger value="ai-dialer">{t("label.ai_dialer")}</TabsTrigger>
          <TabsTrigger value="ai-dialog">{t("label.ai_dialog")}</TabsTrigger>
        </TabsList>
        <TabsContent value="dialer">
          <DialerSettingsPage />
        </TabsContent>
        <TabsContent value="back-calls">
          <BackCallsSettingPage />
        </TabsContent>
        <TabsContent value="sip">
          <SipSettings />
        </TabsContent>
        <TabsContent value="system">
          <SystemSettings />
        </TabsContent>
        <TabsContent value="sms">
          <SMSSettings />
        </TabsContent>
        <TabsContent value="ai-dialer">
          <AIDialerSettings
            data={{
              systemName: "Demo System",
              timezone: "UTC",
              dateFormat: "MM/DD/YYYY",
              systemStatus: {
                database: "Online",
                telephony: "Connected",
                crmSync: "Active",
              },
              aiDialerSettings: {
                dialingMode: "automatic",
                maxAttempts: 3,
                callTimeout: 30,
                predictiveRatio: 1.2,
                enableAI: true,
                aiModel: "gpt-4",
                voiceSpeed: 1.0,
                retryInterval: 300,
                maxConcurrentCalls: 10,
                abandonmentThreshold: 3,
              },
              ivrSettings: { mainGreeting: "", menuOptions: [] },
              smsSettings: {
                defaultSenderId: "",
                autoReplyEnabled: false,
                autoReplyMessage: "",
                maxMessageLength: 160,
                deliveryReports: false,
                scheduleEnabled: false,
              },
              apiSettings: {
                  apiKey: "",
                  apiEndpoint: "",
                  webhookUrl: "",
                  oauthClientId: "",
                  oauthClientSecret: "",

                  apiVersion: '1.0.0',
                  environment: 'development',
                  authMethod: 'api-key',
                  bearerToken: "string",
                  requestTimeout: 30,
                  maxRetries: 1,
                  rateLimitPerMinute: 60,
                  enableLogging: true,
                  enableCaching: true,
                  cacheExpiryMinutes: 3600
              },
              statusCodes: [],
            }}
            onDataChange={() => {}}
          />
        </TabsContent>
        <TabsContent value="ai-dialog">
          <AIDialogOperationSystemSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingPage;

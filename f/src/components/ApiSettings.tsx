import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { SystemSettingsData } from "@/types/system-settings";
import { useLanguage } from "../contexts/LanguageContext";

interface ApiSettingsProps {
  data: SystemSettingsData;
  onDataChange: (data: SystemSettingsData) => void;
}

const ApiSettings: React.FC<ApiSettingsProps> = ({ data, onDataChange }) => {
    const { t } = useLanguage();
  const [apiSettings, setApiSettings] = useState({
    apiKey: "",
    apiEndpoint: "",
    webhookUrl: "",
    oauthClientId: "",
    oauthClientSecret: "",
  });

  useEffect(() => {
    if (data && data.apiSettings) {
      setApiSettings(data.apiSettings);
    }
  }, [data]);

  const handleUpdateAPISettings = () => {
    // In a real application, you would make an API call here to save the settings.
    console.log("Update API Settings:", apiSettings);
  };

  return (
    <Card className="lg:col-span-1">
      <CardHeader>
        <CardTitle>{t("label.api_settings")}</CardTitle>
        <p className="text-sm text-gray-500">
          {t("label.configure_api_keys_and_endpoints_for_external_services")}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="apiKey">{t("label.api_key")}</Label>
          <Input
            id="apiKey"
            type="password"
            value={apiSettings.apiKey}
            onChange={(e) =>
              setApiSettings((prev) => ({ ...prev, apiKey: e.target.value }))
            }
          />
        </div>
        <div>
          <Label htmlFor="apiEndpoint">{t("label.api_endpoint")}</Label>
          <Input
            id="apiEndpoint"
            type="url"
            value={apiSettings.apiEndpoint}
            onChange={(e) =>
              setApiSettings((prev) => ({
                ...prev,
                apiEndpoint: e.target.value,
              }))
            }
          />
        </div>
        <div>
          <Label htmlFor="webhookUrl">{t("label.webhook_url")}</Label>
          <Input
            id="webhookUrl"
            type="url"
            value={apiSettings.webhookUrl}
            onChange={(e) =>
              setApiSettings((prev) => ({
                ...prev,
                webhookUrl: e.target.value,
              }))
            }
          />
        </div>
        <div>
          <Label htmlFor="oauthClientId">{t("label.oauth_client_id")}</Label>
          <Input
            id="oauthClientId"
            type="text"
            value={apiSettings.oauthClientId}
            onChange={(e) =>
              setApiSettings((prev) => ({
                ...prev,
                oauthClientId: e.target.value,
              }))
            }
          />
        </div>
        <div>
          <Label htmlFor="oauthClientSecret">{t("label.oauth_client_secret")}</Label>
          <Input
            id="oauthClientSecret"
            type="password"
            value={apiSettings.oauthClientSecret}
            onChange={(e) =>
              setApiSettings((prev) => ({
                ...prev,
                oauthClientSecret: e.target.value,
              }))
            }
          />
        </div>
        <Button onClick={handleUpdateAPISettings}>{t("button.save_settings")}</Button>
      </CardContent>
    </Card>
  );
};

export default ApiSettings;

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useLanguage } from "../contexts/LanguageContext";

interface VoiceBroadcastSettingsData {
  broadcastEnabled: boolean;
  defaultMessage: string;
}

const VoiceBroadcastSettings: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<VoiceBroadcastSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({
          broadcastEnabled: true,
          defaultMessage: "Hello, this is an important announcement.",
        });
      } catch (err) {
        setError(t("message.failed_to_fetch_voice_broadcast_settings"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.voice_broadcast_settings")}</CardTitle>
        <CardDescription>
          {t("label.this_is_a_simplified_voice_broadcast_settings_page")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_voice_broadcast_settings")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {data && (
          <div className="space-y-4">
            <p>{t("label.broadcast_enabled")} {data.broadcastEnabled ? "Yes" : "No"}</p>
            <p>{t("label.default_message")} {data.defaultMessage}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VoiceBroadcastSettings;

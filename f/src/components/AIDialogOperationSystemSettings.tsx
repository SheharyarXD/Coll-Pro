import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useLanguage } from "../contexts/LanguageContext";

interface AIDialogSettingsData {
  dialogFlow: string;
  language: string;
}

const AIDialogOperationSystemSettings: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<AIDialogSettingsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ dialogFlow: "Standard", language: "English" });
      } catch (err) {
        setError(t("message.failed_to_fetch_ai_dialog_operation_system_settings"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.ai_dialog_operation_system_settings")}</CardTitle>
        <CardDescription>
          {t("label.this_is_a_simplified_ai_dialog_operation_system_settings_pag")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_ai_dialog_operation_system_settings")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {data && (
          <div className="space-y-4">
            <p>{t("label.dialog_flow")} {data.dialogFlow}</p>
            <p>{t("label.language")} {data.language}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIDialogOperationSystemSettings;

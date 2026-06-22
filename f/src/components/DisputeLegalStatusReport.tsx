import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

interface DisputeLegalStatusData {
  totalDisputes: number;
  pendingLegalCases: number;
}

export const DisputeLegalStatusReport: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<DisputeLegalStatusData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ totalDisputes: 15, pendingLegalCases: 3 });
      } catch (err) {
        setError(t("message.failed_to_fetch_dispute_and_legal_status_report"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.dispute_legal_status_report_title")}</CardTitle>
        <CardDescription>
          {t("label.dispute_legal_status_report_description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_dispute_and_legal_status_report")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {data && (
          <div className="space-y-4">
            <p>{t("label.total_disputes")} {data.totalDisputes}</p>
            <p>{t("label.pending_legal_cases")} {data.pendingLegalCases}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

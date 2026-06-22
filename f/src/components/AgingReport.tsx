import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

interface AgingReportData {
  totalAccounts: number;
  overdueAmount: string;
}

export const AgingReport: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<AgingReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ totalAccounts: 500, overdueAmount: "$250,000" });
      } catch (err) {
        setError(t("message.failed_to_fetch_aging_report_data"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.aging_report_title")}</CardTitle>
        <CardDescription>{t("label.aging_report_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_aging_report")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {data && (
          <div className="space-y-4">
            <p>{t("label.total_accounts")} {data.totalAccounts}</p>
            <p>{t("label.overdue_amount")} {data.overdueAmount}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

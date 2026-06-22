import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "./ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

interface NonPerformingAccountsData {
  totalNPA: number;
  npaValue: string;
}

export const NonPerformingAccountsReport: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<NonPerformingAccountsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ totalNPA: 75, npaValue: "$75,000" });
      } catch (err) {
        setError(t("message.failed_to_fetch_non_performing_accounts_report"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.non_performing_accounts_report_title")}</CardTitle>
        <CardDescription>
          {t("label.non_performing_accounts_report_description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_non_performing_accounts_report")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {data && (
          <div className="space-y-4">
            <p>{t("label.total_non_performing_accounts")} {data.totalNPA}</p>
            <p>{t("label.value_of_non_performing_accounts")} {data.npaValue}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

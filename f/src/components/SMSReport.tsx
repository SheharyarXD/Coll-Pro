import React, { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface SMSReportData {
  totalSent: number;
  deliveryRate: string;
  failedMessages: number;
}

const SMSReport: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<SMSReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ totalSent: 1500, deliveryRate: "98%", failedMessages: 30 });
      } catch (err) {
        setError(t("message.failed_to_fetch_sms_report"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h1>{t("label.sms_report")}</h1>
      {loading && <p>{t("label.loading_sms_report")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {data && (
        <div>
          <p>{t("label.total_sms_sent")} {data.totalSent}</p>
          <p>{t("label.delivery_rate")} {data.deliveryRate}</p>
          <p>{t("label.failed_messages")} {data.failedMessages}</p>
        </div>
      )}
    </div>
  );
};

export default SMSReport;

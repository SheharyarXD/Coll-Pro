import React, { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface LegalReportData {
  totalCases: number;
  openCases: number;
  closedCases: number;
}

const LegalReport: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<LegalReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ totalCases: 25, openCases: 8, closedCases: 17 });
      } catch (err) {
        setError(t("message.failed_to_fetch_legal_report_data"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h1>{t("message.legal_report")}</h1>
      {loading && <p>{t("label.loading_legal_report")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {data && (
        <div>
          <p>{t("label.total_cases")} {data.totalCases}</p>
          <p>{t("label.open_cases")} {data.openCases}</p>
          <p>{t("label.closed_cases")} {data.closedCases}</p>
        </div>
      )}
    </div>
  );
};

export default LegalReport;

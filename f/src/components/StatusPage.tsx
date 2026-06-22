import React, { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface SystemStatus {
  overallStatus: string;
  uptime: string;
  activeUsers: number;
}

export default function StatusPage() {
  const { t } = useLanguage();
  const [statusData, setStatusData] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Simulate API call to fetch system status
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setStatusData({
          overallStatus: "Operational",
          uptime: "99.9%",
          activeUsers: 120,
        });
      } catch (err) {
        setError(t("message.failed_to_fetch_system_status"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h1>{t("label.status_page")}</h1>
      {loading && <p>{t("label.loading_system_status")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {statusData && (
        <div>
          <p>{t("label.overall_status")} {statusData.overallStatus}</p>
          <p>{t("label.system_uptime")} {statusData.uptime}</p>
          <p>{t("label.active_users")} {statusData.activeUsers}</p>
        </div>
      )}
    </div>
  );
}

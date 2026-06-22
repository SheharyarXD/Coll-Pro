import React, { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface OptOutEntry {
  id: string;
  contact: string;
  reason: string;
  date: string;
}

const OptOutManagement: React.FC = () => {
  const { t } = useLanguage();
  const [optOutList, setOptOutList] = useState<OptOutEntry[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call to fetch opt-out list
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setOptOutList([
          {
            id: "opt-001",
            contact: "john.doe@example.com",
            reason: "Unsubscribed",
            date: "2025-06-15",
          },
          {
            id: "opt-002",
            contact: "+1234567890",
            reason: "Do Not Call",
            date: "2025-06-20",
          },
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_opt_out_list"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddOptOut = async (newEntry: OptOutEntry) => {
    
    setLoading(true);
    setError(null);
    try {
      // Simulate API call to add new opt-out entry
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setOptOutList((prev) => (prev ? [...prev, newEntry] : [newEntry]));
      alert("Opt-out entry added successfully!");
    } catch (err) {
      setError(t("message.failed_to_add_opt_out_entry"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>{t("label.opt_out_management")}</h1>
      {loading && <p>{t("label.loading_opt_out_list")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {optOutList && (
        <div>
          <p>{t("label.opt_out_list")}</p>
          <ul>
            {optOutList.map((entry) => (
              <li key={entry.id}>
                {entry.contact} - {entry.reason} ({entry.date})
              </li>
            ))}
          </ul>
          <button
            onClick={() =>
              handleAddOptOut({
                id: `opt-${Date.now()}`,
                contact: "new@example.com",
                reason: "Manual Add",
                date: new Date().toISOString().split("T")[0],
              })
            }
            disabled={loading}
          >
            {t("button.add_new_opt_out_simulated")}
          </button>
        </div>
      )}
    </div>
  );
};

export default OptOutManagement;

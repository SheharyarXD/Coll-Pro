import React, { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface SimpleData {
  item: string;
  quantity: number;
}

const AddSimple: React.FC = () => {
  const { t } = useLanguage();
  const [data, setData] = useState<SimpleData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call for adding a simple item
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setData({ item: "New Item", quantity: 1 });
      } catch (err) {
        setError(t("message.failed_to_add_simple_item"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      <h1>{t("label.add_simple")}</h1>
      {loading && <p>{t("label.adding_simple_item")}</p>}
      {error && <p className="text-red-500">{error}</p>}
      {data && (
        <div>
          <p>{t("label.item")} {data.item}</p>
          <p>{t("label.quantity")} {data.quantity}</p>
        </div>
      )}
    </div>
  );
};

export default AddSimple;

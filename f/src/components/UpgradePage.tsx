import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useLanguage } from "../contexts/LanguageContext";

interface UpgradePlan {
  name: string;
  price: string;
  features: string[];
}

const UpgradePage: React.FC = () => {
  const { t } = useLanguage();
  const [plans, setPlans] = useState<UpgradePlan[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        // Simulate API call to fetch upgrade plans
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setPlans([
          {
            name: "Basic",
            price: "$10/month",
            features: ["Feature A", "Feature B"],
          },
          {
            name: "Pro",
            price: "$50/month",
            features: ["All Basic Features", "Feature C", "Feature D"],
          },
        ]);
      } catch (err) {
        setError(t("message.failed_to_fetch_upgrade_plans"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.upgrade_your_plan")}</CardTitle>
        <CardDescription>{t("label.this_is_a_simplified_upgrade_page")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && <p>{t("label.loading_upgrade_plans")}</p>}
        {error && <p className="text-red-500">{error}</p>}
        {plans && (
          <div className="space-y-4">
            {plans.map((plan, index) => (
              <div key={index} className="border p-4 rounded-md">
                <h3 className="font-bold text-lg">{plan.name}</h3>
                <p className="text-primary">{plan.price}</p>
                <ul className="list-disc list-inside">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex}>{feature}</li>
                  ))}
                </ul>
                <button className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md">
                  {t("button.select_plan")}
                </button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UpgradePage;

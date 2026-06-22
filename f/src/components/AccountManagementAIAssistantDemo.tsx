import React from "react";
import AccountManagementAIAssistantSettings from "./AccountManagementAIAssistantSettings";
import { useLanguage } from "../contexts/LanguageContext";

const Demo: React.FC = () => {
  const {t} = useLanguage();
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("label.enhanced_ai_assistant_settings")}
          </h1>
          <p className="text-gray-600">
            {t("label.comprehensive_configuration_options_for_account_management_a")}
          </p>
        </div>
        <AccountManagementAIAssistantSettings />
      </div>
    </div>
  );
};

export default Demo;

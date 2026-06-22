import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ActiveCallsView from "./ActiveCallsView";
import BatchUploadView from "./BatchUploadView";
import DebtorSearchUploadView from "./DebtorSearchUploadView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, Upload, BarChart3, Settings, Users } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

const BatchUploadIntegration: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>("calls");

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="bg-white shadow-sm border-b">
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {t("label.call_center_management")}
                  </h1>
                  <p className="text-gray-600">
                    {t("label.manage_active_calls_batch_upload_contract_data_and_search_de")}
                  </p>
                </div>
              </div>

              <TabsList className="grid w-full grid-cols-5 max-w-2xl">
                <TabsTrigger value="calls" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {t("label.calls")}
                </TabsTrigger>
                <TabsTrigger value="upload" className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  {t("label.upload")}
                </TabsTrigger>
                <TabsTrigger
                  value="debtors"
                  className="flex items-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  {t("label.debtors")}
                </TabsTrigger>
                <TabsTrigger
                  value="reports"
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  {t("label.reports")}
                </TabsTrigger>
                <TabsTrigger
                  value="settings"
                  className="flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  {t("button.settings_title")}
                </TabsTrigger>
              </TabsList>
            </div>
          </div>

          <div className="container mx-auto px-6 py-6">
            <TabsContent value="calls" className="mt-0">
              <ActiveCallsView />
            </TabsContent>

            <TabsContent value="upload" className="mt-0">
              <BatchUploadView />
            </TabsContent>

            <TabsContent value="debtors" className="mt-0">
              <DebtorSearchUploadView />
            </TabsContent>

            <TabsContent value="reports" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>{t("label.reports_and_analytics")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>{t("label.reports_functionality_coming_soon")}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>{t("button.system_settings")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>{t("label.settings_functionality_coming_soon")}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default BatchUploadIntegration;

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import {
  RefreshCw,
  Database,
  Search,
  Users,
  FileText,
  Activity,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRightLeft,
} from "lucide-react";
import { useMaintenanceDebtorSync } from "../hooks/useMaintenanceDebtorSync";
import { useLanguage } from "../contexts/LanguageContext";

interface MaintenanceDebtorSyncDemoProps {
  pageType: "maintenance" | "debtor-search";
}

const MaintenanceDebtorSyncDemo: React.FC<MaintenanceDebtorSyncDemoProps> = ({
  pageType,
}) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [demoData, setDemoData] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const {
    currentPageSync,
    crossPageBridge,
    operationStatus,
    syncImportedDataToSearch,
    syncSearchResultsToMaintenance,
    syncSelectedDebtorsForBatch,
    handleExportRequest,
    getCrossPageStatus,
    getSearchResults,
    getSelectedDebtors,
    getImportResults,
    pageType: currentPageType,
  } = useMaintenanceDebtorSync(pageType);

  const crossPageStatus = getCrossPageStatus();

  // Demo operations for maintenance page
  const runMaintenanceDemo = async () => {
    
    setIsRunning(true);
    try {
      // Simulate batch import
      const mockImportData = [
        { id: "demo1", name: "Demo User 1", amount: 1500, type: "imported" },
        { id: "demo2", name: "Demo User 2", amount: 2500, type: "imported" },
        { id: "demo3", name: "Demo User 3", amount: 3500, type: "imported" },
      ];

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Sync to debtor search
      syncImportedDataToSearch(mockImportData, "demo-import");
      setDemoData(mockImportData);

      toast({
        title: t("message.demo_import_complete"),
        description: `${mockImportData.length} demo records imported and synced to Debtor Search`,
      });
    } catch (error) {
      toast({
        title: t("message.demo_failed"),
        description: t("message.failed_to_run_maintenance_demo"),
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Demo operations for debtor search page
  const runDebtorSearchDemo = async () => {
    
    setIsRunning(true);
    try {
      // Simulate search results
      const mockSearchResults = [
        {
          id: "search1",
          name: "Search Result 1",
          amount: 1200,
          status: "active",
        },
        {
          id: "search2",
          name: "Search Result 2",
          amount: 1800,
          status: "pending",
        },
        {
          id: "search3",
          name: "Search Result 3",
          amount: 2200,
          status: "overdue",
        },
      ];

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Sync to maintenance
      syncSearchResultsToMaintenance(mockSearchResults, { demoFilter: true });
      setDemoData(mockSearchResults);

      toast({
        title: t("message.demo_search_complete"),
        description: `${mockSearchResults.length} demo search results synced to Maintenance`,
      });

      // Demo bulk operation
      setTimeout(() => {
        
        syncSelectedDebtorsForBatch(
          ["search1", "search3"],
          "demo-batch-operation",
        );
        toast({
          title: t("message.demo_batch_operation"),
          description: t("message.2_records_queued_for_batch_processing_in_maintenance"),
        });
      }, 2000);
    } catch (error) {
      toast({
        title: t("message.demo_failed"),
        description: t("message.failed_to_run_debtor_search_demo"),
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Demo export operation
  const runExportDemo = () => {
    
    if (demoData.length === 0) {
      toast({
        title: t("message.no_data"),
        description: t("message.run_a_demo_first_to_generate_data_for_export"),
        variant: "destructive",
      });
      return;
    }

    handleExportRequest(demoData, "csv", { demo: true });
    toast({
      title: t("button.demo_export"),
      description: `Export request for ${demoData.length} demo records sent to Maintenance`,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            {t("label.synchronization_demo")}{" "}
            {pageType === "maintenance" ? "Maintenance" : "Debtor Search"} {t("label.page")}
          </CardTitle>
          <CardDescription>
            {t("label.test_the_synchronization_functionality_between_pages")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <RefreshCw className="h-4 w-4" />
                <span className="font-medium">{t("label.sync_status")}</span>
              </div>
              <Badge
                variant={crossPageStatus.isConnected ? "default" : "secondary"}
              >
                {crossPageStatus.isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4" />
                <span className="font-medium">{t("label.last_update")}</span>
              </div>
              <p className="text-sm">
                {crossPageStatus.lastUpdate
                  ? new Date(crossPageStatus.lastUpdate).toLocaleTimeString()
                  : "Never"}
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Database className="h-4 w-4" />
                <span className="font-medium">{t("label.demo_data")}</span>
              </div>
              <p className="text-lg font-bold">{demoData.length}</p>
            </div>
          </div>

          <Tabs defaultValue="operations" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="operations">{t("label.demo_operations")}</TabsTrigger>
              <TabsTrigger value="status">{t("label.sync_status")}</TabsTrigger>
              <TabsTrigger value="data">{t("label.cross_page_data")}</TabsTrigger>
            </TabsList>

            <TabsContent value="operations" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pageType === "maintenance" ? (
                  <>
                    <Button
                      onClick={runMaintenanceDemo}
                      disabled={isRunning}
                      className="flex items-center gap-2"
                    >
                      {isRunning ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Database className="h-4 w-4" />
                      )}
                      {t("button.run_import_demo")}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        
                        const searchResults = getSearchResults();
                        if (searchResults.length > 0) {
                          toast({
                            title: t("button.search_results_available"),
                            description: `${searchResults.length} search results available from Debtor Search page`,
                          });
                        } else {
                          toast({
                            title: t("button.no_search_results"),
                            description:
                              t("button.no_search_results_available_run_demo_on_debtor_search_page_f"),
                            variant: "destructive",
                          });
                        }
                      }}
                      className="flex items-center gap-2"
                    >
                      <Search className="h-4 w-4" />
                      {t("button.check_search_results")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={runDebtorSearchDemo}
                      disabled={isRunning}
                      className="flex items-center gap-2"
                    >
                      {isRunning ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      {t("button.run_search_demo")}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={runExportDemo}
                      disabled={demoData.length === 0}
                      className="flex items-center gap-2"
                    >
                      <FileText className="h-4 w-4" />
                      {t("button.demo_export")}
                    </Button>
                  </>
                )}
              </div>

              {/* Import Results Display for Debtor Search */}
              {pageType === "debtor-search" &&
                getImportResults().length > 0 && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">
                      {t("label.available_import_results")}{getImportResults().length}{" "}
                      {t("label.records")}
                    </h4>
                    <div className="space-y-2">
                      {getImportResults()
                        .slice(0, 3)
                        .map((item: any, index: number) => (
                          <div key={index} className="text-sm text-blue-700">
                            • {item.name || item.id} - ${item.amount || "N/A"}
                          </div>
                        ))}
                    </div>
                  </div>
                )}

              {/* Search Results Display for Maintenance */}
              {pageType === "maintenance" && getSearchResults().length > 0 && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">
                    {t("label.available_search_results")}{getSearchResults().length}{" "}
                    {t("label.records")}
                  </h4>
                  <div className="space-y-2">
                    {getSearchResults()
                      .slice(0, 3)
                      .map((item: any, index: number) => (
                        <div key={index} className="text-sm text-green-700">
                          • {item.name || item.id} {t("label.status")}{" "}
                          {item.status || "N/A"}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="status" className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">
                    {t("label.cross_page_connection")}
                  </span>
                  <Badge
                    variant={
                      crossPageStatus.isConnected ? "default" : "secondary"
                    }
                  >
                    {crossPageStatus.isConnected ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">{t("label.real_time_updates")}</span>
                  <Badge
                    variant={
                      currentPageSync.isReceiving ? "default" : "outline"
                    }
                  >
                    {currentPageSync.isReceiving ? "Receiving" : "Idle"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">{t("label.operation_status")}</span>
                  <Badge variant="outline">
                    {operationStatus.length} {t("button.operations")}
                  </Badge>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="data" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">{t("label.current_page_data")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="font-medium">{t("label.demo_records")}</span>{" "}
                        {demoData.length}
                      </div>
                      <div className="text-sm">
                        <span className="font-medium">{t("label.page_type")}</span>{" "}
                        {currentPageType}
                      </div>
                      {currentPageSync.syncData.lastUpdated && (
                        <div className="text-sm">
                          <span className="font-medium">{t("label.last_sync")}</span>{" "}
                          {new Date(
                            currentPageSync.syncData.lastUpdated,
                          ).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">{t("label.cross_page_data")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {pageType === "maintenance" ? (
                        <>
                          <div className="text-sm">
                            <span className="font-medium">{t("label.search_results")}</span>{" "}
                            {getSearchResults().length}
                          </div>
                          <div className="text-sm">
                            <span className="font-medium">
                              {t("label.selected_debtors")}
                            </span>{" "}
                            {getSelectedDebtors().length}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-sm">
                            <span className="font-medium">{t("label.import_results")}</span>{" "}
                            {getImportResults().length}
                          </div>
                          <div className="text-sm">
                            <span className="font-medium">{t("label.system_status")}</span>{" "}
                            {crossPageBridge.systemStatus ? "Available" : "N/A"}
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default MaintenanceDebtorSyncDemo;

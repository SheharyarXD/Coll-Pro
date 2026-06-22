import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext.tsx";
import apiClient from "@/lib/api";
import { ApiResponse } from "@/types/api";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  Download,
  FileText,
  HardDrive,
  Link,
  MemoryStick,
  RefreshCw,
  Search,
  Server,
  Upload,
  Users,
} from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useMaintenanceDebtorSync } from "../hooks/useMaintenanceDebtorSync";
import AddBatch from "./AddBatch";
import ExportData from "./ExportData";
import ImportContact from "./ImportContact";
import ImportNewExpiry from "./ImportNewExpiry";
import ImportNewOS from "./ImportNewOS";
import ImportPayment from "./ImportPayment";
import SystemLogs from "./SystemLogs";

interface SystemHealthData {
  cpu: number;
  memory: number;
  disk: number;
  status: "healthy" | "warning" | "critical";
  timestamp?: string;
  cpuModel?: string;
  cpuCores?: number;
  loadAverage?: number[];
  totalMemory?: number;
  usedMemory?: number;
  freeMemory?: number;
  totalDisk?: number;
  usedDisk?: number;
  diskCount?: number;
  uptime?: number;
}

interface RecentActivity {
  id: string;
  action: string;
  timestamp: string;
  status: "success" | "error" | "pending";
  user: string;
}

const METRICS_POLL_INTERVAL = 30000; // 30 seconds

const MaintenancePage: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const {
    currentPageSync,
    crossPageBridge,
    operationStatus,
    syncImportedDataToSearch,
    syncSearchResultsToMaintenance,
    updateOperationStatus,
    getAvailableOperations,
    getCrossPageStatus,
    getSearchResults,
    getSelectedDebtors,
    enableAutoSync,
  } = useMaintenanceDebtorSync("maintenance");

  const [systemHealth, setSystemHealth] = useState<SystemHealthData | null>(
    null,
  );
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [syncEnabled] = useState(true);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);
  const { clients } = useApp();
  const currentPageSyncRef = useRef(currentPageSync);
  const syncEnabledRef = useRef(syncEnabled);
  const toastRef = useRef(toast);
  const systemHealthRef = useRef<SystemHealthData | null>(null);
  const isFetchingMetricsRef = useRef(false);

  useEffect(() => {
    currentPageSyncRef.current = currentPageSync;
  }, [currentPageSync]);

  useEffect(() => {
    syncEnabledRef.current = syncEnabled;
  }, [syncEnabled]);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  useEffect(() => {
    systemHealthRef.current = systemHealth;
  }, [systemHealth]);

  useEffect(() => {
    const baseActivity = [
      {
        id: "1",
        action: "Batch import completed",
        timestamp: "2 minutes ago",
        status: "success" as const,
        user: "admin",
      },
      {
        id: "2",
        action: "Payment data export",
        timestamp: "15 minutes ago",
        status: "success" as const,
        user: "manager",
      },
      {
        id: "3",
        action: "System backup",
        timestamp: "1 hour ago",
        status: "pending" as const,
        user: "system",
      },
    ];

    const syncActivity = operationStatus.slice(0, 5).map((op) => ({
      id: op.operationId,
      action: `${op.type} operation - ${op.message}`,
      timestamp: new Date(op.timestamp).toLocaleString(),
      status:
        op.status === "completed"
          ? ("success" as const)
          : op.status === "error"
            ? ("error" as const)
            : ("pending" as const),
      user: "sync",
    }));

    setRecentActivity([...syncActivity, ...baseActivity]);
  }, [operationStatus]);

  const fetchSystemHealth = useCallback(
    async (options?: { forceSpinner?: boolean }) => {
      if (isFetchingMetricsRef.current) {
        return;
      }

      const shouldShowSpinner = options?.forceSpinner || !systemHealthRef.current;
      if (shouldShowSpinner) {
        setMetricsLoading(true);
      }

      isFetchingMetricsRef.current = true;

      try {
        const response: ApiResponse<SystemHealthData> = await apiClient.get(
          `${API_ENDPOINTS.SYSTEM_HEALTH}`,
        );

        if (!response.success || !response.data) {
          throw new Error(
            response.error || response.message || "Failed to fetch system health",
          );
        }

        setSystemHealth(response.data);
        setLastUpdated(response.data.timestamp || new Date().toISOString());
        setMetricsError(null);

        if (syncEnabledRef.current) {
          currentPageSyncRef.current?.syncStatus(response.data, {
            broadcast: false,
          });
        }
      } catch (error) {
        const isAbortError =
          error instanceof DOMException && error.name === "AbortError";
        const message = isAbortError
          ? "System health request timed out. Please try again shortly."
          : error instanceof Error
            ? error.message
            : "Failed to fetch system health";

        console.error("System health fetch failed", error);

        setMetricsError((prev) => {
          if (prev !== message) {
            toastRef.current({
              title: "System health unavailable",
              description: message,
              variant: "destructive",
            });
          }
          return message;
        });
      } finally {
        isFetchingMetricsRef.current = false;
        setMetricsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchSystemHealth({ forceSpinner: true });
    const interval = setInterval(() => {
      fetchSystemHealth();
    }, METRICS_POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchSystemHealth]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "text-green-600";
      case "warning":
        return "text-yellow-600";
      case "critical":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatBytes = (bytes?: number) => {
    if (bytes == null) return "N/A";
    if (bytes === 0) return "0 B";
    const units = ["B", "KB", "MB", "GB", "TB", "PB"];
    let value = bytes;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }
    return `${value.toFixed(1)} ${units[unitIndex]}`;
  };

  const formatUptime = (seconds?: number) => {
    if (!seconds) return "N/A";
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const parts = [];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    return parts.length ? parts.join(" ") : `${seconds}s`;
  };

  // Handle sync operations
  const handleSyncToDebtorSearch = () => {
    
    const searchResults = getSearchResults();
    if (searchResults.length > 0) {
      syncImportedDataToSearch(searchResults, "maintenance-sync");
      toast({
        title: t("message.data_synchronized"),
        description: `${searchResults.length} records synced to Debtor Search`,
      });
    } else {
      toast({
        title: t("message.no_data_to_sync"),
        description: t("message.no_search_results_available_from_debtor_search_page"),
        variant: "destructive",
      });
    }
  };

  const handleToggleAutoSync = () => {
    const newAutoSync = !autoSyncEnabled;
    setAutoSyncEnabled(newAutoSync);
    enableAutoSync(newAutoSync);
  };

  const crossPageStatus = getCrossPageStatus();
  const cpuUsage = systemHealth?.cpu ?? 0;
  const memoryUsage = systemHealth?.memory ?? 0;
  const diskUsage = systemHealth?.disk ?? 0;
  const statusLabel = (systemHealth?.status ?? "healthy").toUpperCase();
  const loadAverageLabel = systemHealth?.loadAverage
    ? systemHealth.loadAverage.map((value) => value.toFixed(2)).join(" / ")
    : "N/A";
  const usedMemoryLabel = formatBytes(systemHealth?.usedMemory);
  const totalMemoryLabel = formatBytes(systemHealth?.totalMemory);
  const usedDiskLabel = formatBytes(systemHealth?.usedDisk);
  const totalDiskLabel = formatBytes(systemHealth?.totalDisk);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            {t("label.maintenance_title")}
          </CardTitle>
          <CardDescription>{t("label.maintenance_description")}</CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="operations" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="operations">
            {t("label.data_operations")}
          </TabsTrigger>
          <TabsTrigger value="monitoring">
            {t("label.system_monitoring")}
          </TabsTrigger>
          <TabsTrigger value="sync" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            {t("label.synchronization")}
          </TabsTrigger>
          <TabsTrigger value="logs">{t("label.system_logs")}</TabsTrigger>
        </TabsList>

        <TabsContent value="operations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Data Import Operations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  {t("label.import_operations")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="add-batch">
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        {t("label.add_batch")}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <AddBatch clients={clients} />
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="import-payment">
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        {t("label.import_payment")}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ImportPayment />
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="import-contact">
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        {t("label.import_contact")}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ImportContact />
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="import-expiry">
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        {t("label.import_new_expiry")}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ImportNewExpiry />
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="import-os">
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        {t("label.import_new_os")}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ImportNewOS />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>

            {/* Data Export Operations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  {t("label.export_and_backup_operations")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="export-data">
                    <AccordionTrigger className="text-sm">
                      <div className="flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        {t("button.hard_collection_actions_export_data")}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ExportData />
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                {t("label.recent_activity")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getStatusIcon(activity.status)}
                      <div>
                        <p className="text-sm font-medium">{activity.action}</p>
                        <p className="text-xs text-muted-foreground">
                          {t("label.by")} {activity.user}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={
                          activity.status === "success"
                            ? "default"
                            : activity.status === "error"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {activity.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          {/* System Health Overview */}
          <Card>
            <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                {t("label.system_health")}
                <Badge className={getStatusColor(systemHealth?.status ?? "healthy")}>
                  {statusLabel}
                </Badge>
              </CardTitle>
              <div className="flex flex-col items-start gap-2 md:items-end">
                {lastUpdated && (
                  <span className="text-xs text-muted-foreground">
                    {t("label.last_updated")} {new Date(lastUpdated).toLocaleTimeString()}
                  </span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchSystemHealth({ forceSpinner: true })}
                  disabled={metricsLoading}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${metricsLoading ? "animate-spin" : ""}`} />
                  {t("button.refresh")}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4" />
                    <span className="text-sm font-medium">{t("label.cpu_usage")}</span>
                  </div>
                  <Progress value={cpuUsage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {cpuUsage.toFixed(1)}%
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MemoryStick className="h-4 w-4" />
                    <span className="text-sm font-medium">{t("label.memory_usage")}</span>
                  </div>
                  <Progress value={memoryUsage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {memoryUsage.toFixed(1)}%
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4" />
                    <span className="text-sm font-medium">{t("label.disk_usage")}</span>
                  </div>
                  <Progress value={diskUsage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {diskUsage.toFixed(1)}%
                  </p>
                </div>
              </div>

              {!systemHealth && !metricsLoading && (
                <p className="mt-4 text-sm text-muted-foreground">
                  {t("label.collecting_real_time_metrics")}
                </p>
              )}

              {metricsError && (
                <p className="mt-4 text-sm text-destructive">{metricsError}</p>
              )}

              <Separator className="my-6" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4 space-y-1">
                  <p className="text-xs uppercase text-muted-foreground">
                    {t("label.cpu_details")}
                  </p>
                  <p className="text-sm font-medium">
                    {systemHealth?.cpuModel ?? "Detecting..."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {systemHealth?.cpuCores ?? "-"} {t("label.cores_load_avg")} {loadAverageLabel}
                  </p>
                </div>
                <div className="border rounded-lg p-4 space-y-1">
                  <p className="text-xs uppercase text-muted-foreground">
                    {t("label.memory")}
                  </p>
                  <p className="text-sm font-medium">
                    {usedMemoryLabel} / {totalMemoryLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("label.free")} {formatBytes(systemHealth?.freeMemory)}
                  </p>
                </div>
                <div className="border rounded-lg p-4 space-y-1">
                  <p className="text-xs uppercase text-muted-foreground">
                    {t("label.disk")}
                  </p>
                  <p className="text-sm font-medium">
                    {usedDiskLabel} / {totalDiskLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("label.monitoring")} {systemHealth?.diskCount ?? 0} {t("label.volumes")}
                  </p>
                </div>
                <div className="border rounded-lg p-4 space-y-1">
                  <p className="text-xs uppercase text-muted-foreground">
                    {t("label.uptime")}
                  </p>
                  <p className="text-sm font-medium">
                    {formatUptime(systemHealth?.uptime)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("label.since")} {lastUpdated ? new Date(lastUpdated).toLocaleDateString() : "N/A"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync" className="space-y-6">
          {/* Sync Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                {t("label.cross_page_synchronization")}
                <Badge
                  variant={
                    crossPageStatus.isConnected ? "default" : "secondary"
                  }
                >
                  {crossPageStatus.isConnected ? "Connected" : "Disconnected"}
                </Badge>
              </CardTitle>
              <CardDescription>
                {t("label.manage_data_synchronization_between_maintenance_and_advanced")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sync Controls */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <RefreshCw
                    className={`h-5 w-5 ${currentPageSync.isReceiving ? "animate-spin" : ""}`}
                  />
                  <div>
                    <p className="font-medium">{t("label.auto_synchronization")}</p>
                    <p className="text-sm text-muted-foreground">
                      {t("label.automatically_sync_data_between_pages")}
                    </p>
                  </div>
                </div>
                <Button
                  variant={autoSyncEnabled ? "default" : "outline"}
                  size="sm"
                  onClick={handleToggleAutoSync}
                >
                  {autoSyncEnabled ? "Enabled" : "Enable"}
                </Button>
              </div>

              {/* Available Data from Debtor Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Search className="h-4 w-4" />
                    {t("label.available_from_debtor_search")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-4 w-4" />
                        <span className="font-medium">{t("label.search_results")}</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {getSearchResults().length}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("label.records_available")}
                      </p>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">{t("label.selected_debtors")}</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {getSelectedDebtors().length}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("label.selected_for_operations")}
                      </p>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">{t("label.last_update")}</span>
                      </div>
                      <p className="text-sm font-bold">
                        {crossPageStatus.lastUpdate
                          ? new Date(
                              crossPageStatus.lastUpdate,
                            ).toLocaleTimeString()
                          : "Never"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("label.data_timestamp")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={handleSyncToDebtorSearch}
                      disabled={getSearchResults().length === 0}
                      className="flex items-center gap-2"
                    >
                      <RefreshCw className="h-4 w-4" />
                      {t("button.sync_to_maintenance")}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => window.open("/debtor-search", "_blank")}
                      className="flex items-center gap-2"
                    >
                      <Search className="h-4 w-4" />
                      {t("button.open_debtor_search")}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Sync Operations Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Activity className="h-4 w-4" />
                    {t("label.sync_operations")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {operationStatus.length > 0 ? (
                    <div className="space-y-3">
                      {operationStatus.slice(0, 5).map((operation) => (
                        <div
                          key={operation.operationId}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            {getStatusIcon(operation.status)}
                            <div>
                              <p className="text-sm font-medium">
                                {operation.message}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {operation.type} • {operation.affectedRecords}{" "}
                                {t("label.records")}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge
                              variant={
                                operation.status === "completed"
                                  ? "default"
                                  : operation.status === "error"
                                    ? "destructive"
                                    : "secondary"
                              }
                            >
                              {operation.status}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(
                                operation.timestamp,
                              ).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <RefreshCw className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>{t("label.no_sync_operations_yet")}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {t("label.system_logs")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SystemLogs />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MaintenancePage;

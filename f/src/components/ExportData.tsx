import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Download,
  FileText,
  Database,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Settings,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import axios from "axios";
import {API_ENDPOINTS} from "@/constants";
import {MultiSelect} from "@/components/ui/multi-select.tsx";
import {useApp} from "@/contexts/AppContext.tsx";
import DatePickerWithRange from "@/components/ui/date-picker-with-range.tsx";
import {DateRange} from "react-day-picker";
import {useLanguage} from "@/contexts/LanguageContext.tsx";

interface ExportDataStatus {
  status: "idle" | "processing" | "completed" | "failed";
  lastExportDate: string;
  progress: number;
  fileName?: string;
  recordCount?: number;
}

interface ExportHistory {
  id: string;
  fileName: string;
  exportType: string;
  date: string;
  status: string;
  recordCount: number;
  fileSize: string;
}

const ExportData: React.FC = () => {
  const {clients} = useApp();
  const {t} = useLanguage();
  const [exportStatus, setExportStatus] = useState<ExportDataStatus>({
    status: "idle",
    lastExportDate: "2025-01-15",
    progress: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [exportType, setExportType] = useState("");
  const [exportFormat, setExportFormat] = useState("csv");
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [exportHistory, setExportHistory] = useState<ExportHistory[]>([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const handleChangeClient = (value: string[]) => {
    setSelectedClients(value)
  }
  const availableTables = [
    {
      id: "debtors",
      name: "Debtor Records",
      description: "All debtor information and accounts",
    },
    {
      id: "payments",
      name: "Payment History",
      description: "Payment transactions and records",
    },
    {
      id: "contacts",
      name: "Contact Information",
      description: "Contact details and communication logs",
    },
    {
      id: "accounts",
      name: "Account Data",
      description: "Account balances and status information",
    },
    {
      id: "users",
      name: "User Management",
      description: "System users and permissions",
    },
    {
      id: "logs",
      name: "System Logs",
      description: "Application and system activity logs",
    },
  ];

  useEffect(() => {
    // Simulate fetching export history
    setExportHistory([
      {
        id: "1",
        fileName: "debtor_export_2025-01-15.csv",
        exportType: "Debtor Records",
        date: "2025-01-15 14:30:00",
        status: "completed",
        recordCount: 15420,
        fileSize: "2.3 MB",
      },
      {
        id: "2",
        fileName: "payment_export_2025-01-14.xlsx",
        exportType: "Payment History",
        date: "2025-01-14 09:15:00",
        status: "completed",
        recordCount: 8765,
        fileSize: "1.8 MB",
      },
      {
        id: "3",
        fileName: "full_export_2025-01-13.csv",
        exportType: "Full Database",
        date: "2025-01-13 16:45:00",
        status: "failed",
        recordCount: 0,
        fileSize: "0 MB",
      },
    ]);
  }, []);

  const handleTableSelection = (tableId: string, checked: boolean) => {
    if (checked) {
      setSelectedTables((prev) => [...prev, tableId]);
    } else {
      setSelectedTables((prev) => prev.filter((id) => id !== tableId));
    }
  };

  const handleExport = async () => {
    
    // // if (!exportType || selectedTables.length === 0) {
    // //   setError("Please select export type and at least one table.");
    // //   return;
    // // }
    // //
    // // setLoading(true);
    // // setError(null);
    // // setExportStatus({
    // //   status: "processing",
    // //   lastExportDate: new Date().toISOString().split("T")[0],
    // //   progress: 0,
    // //   fileName: `${exportType}_export_${new Date().toISOString().split("T")[0]}.${exportFormat}`,
    // //   recordCount: Math.floor(Math.random() * 10000) + 1000,
    // // });
    // //
    // // try {
    // //   // Simulate export progress
    // //   for (let i = 0; i <= 100; i += 10) {
    // //     await new Promise((resolve) => setTimeout(resolve, 300));
    // //     setExportStatus((prev) => ({ ...prev, progress: i }));
    // //   }
    // //
    // //   setExportStatus((prev) => ({ ...prev, status: "completed" }));
    // //
    // //   // Add to history
    // //   const newExport: ExportHistory = {
    // //     id: Date.now().toString(),
    // //     fileName: `${exportType}_export_${new Date().toISOString().split("T")[0]}.${exportFormat}`,
    // //     exportType,
    // //     date: new Date().toISOString(),
    // //     status: "completed",
    // //     recordCount: Math.floor(Math.random() * 10000) + 1000,
    // //     fileSize: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`,
    // //   };
    // //
    // //   setExportHistory((prev) => [newExport, ...prev]);
    // // } catch (err) {
    // //   setError("Failed to export data. Please try again.");
    // //   setExportStatus((prev) => ({ ...prev, status: "failed" }));
    // // } finally {
    // //   setLoading(false);
    // }
    try {
      setLoading(true);
      setError(null);
      const payload: Record<any, any> = { exportFormat, exportType, clients: selectedClients };
      if(dateRange && dateRange.from && dateRange.to){
        payload.toDate = dateRange.to;
        payload.fromDate = dateRange.from;
      }
      const res = await axios.post(
          `${API_ENDPOINTS.EXPORT_DATA}`,
          payload,
          { responseType: "blob" } // IMPORTANT
      );

      // try to get filename from headers
      const cd = res.headers["content-disposition"] || "";
      const match = cd.match(/filename="(.+?)"/);
      const filename = match?.[1];

      const blobUrl = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
        setError(t("message.failed_to_export_data_please_try_again"));
        // setExportStatus((prev) => ({ ...prev, status: "failed" }));
      } finally {
        setLoading(false);
      }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "processing":
        return <Clock className="h-4 w-4 text-blue-600" />;
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            {t("label.data_export_configuration")}
          </CardTitle>
          <CardDescription>
            {t("label.configure_and_initiate_data_export_operations")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="exportType">{t("label.clients")}</Label>
              <MultiSelect
                  options={clients as Record<any, any>[]}
                  selected={selectedClients}
                  onChange={(value) => handleChangeClient(value)}
                  showSelectAll={true}
                  valueKey={'id'}
                  labelKey={'clientname'}
                  placeholder={t("label.select_clients")}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label>{t("label.select_date_range")}</Label>
              <DatePickerWithRange date={dateRange} setDate={setDateRange}/>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="exportType">{t("label.export_type")}</Label>
              <Select value={exportType} onValueChange={setExportType}>
                <SelectTrigger>
                  <SelectValue placeholder={t("label.select_export_type")}/>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">{t("label.full_database_export")}</SelectItem>
                  <SelectItem value="debtor">{t("label.debtor_records_only")}</SelectItem>
                  <SelectItem value="payment">{t("label.payment_data_only")}</SelectItem>
                  <SelectItem value="custom">{t("label.custom_selection")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="exportFormat">{t("label.export_format")}</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue/>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">{t("button.csv")}</SelectItem>
                  <SelectItem value="xlsx">{t("label.excel_xlsx")}</SelectItem>
                  <SelectItem value="json">{t("label.json")}</SelectItem>
                  <SelectItem value="xml">{t("label.xml")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {exportType === "custom" && (
              <div className="space-y-3">
                <Label>{t("label.select_tables_to_export")}</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availableTables.map((table) => (
                      <div
                          key={table.id}
                          className="flex items-start space-x-2 p-3 border rounded-lg"
                      >
                        <Checkbox
                            id={table.id}
                            checked={selectedTables.includes(table.id)}
                            onCheckedChange={(checked) =>
                                handleTableSelection(table.id, checked as boolean)
                            }
                        />
                        <div className="flex-1">
                          <Label
                              htmlFor={table.id}
                              className="font-medium cursor-pointer"
                          >
                            {table.name}
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            {table.description}
                          </p>
                        </div>
                      </div>
                  ))}
                </div>
              </div>
          )}

          {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4"/>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
          )}

          <Button
              onClick={handleExport}
              disabled={loading || exportStatus.status === "processing"}
              className="w-full"
          >
            {loading ? "Initiating Export..." : "Start Export"}
          </Button>
        </CardContent>
      </Card>

      {/* Export Status */}
      {exportStatus.status !== "idle" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-4 w-4"/>
                {t("label.export_status")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{t("label.current_export")}</p>
                  {exportStatus.fileName && (
                      <p className="text-sm text-muted-foreground">
                        {exportStatus.fileName}
                      </p>
                  )}
                </div>
                <Badge className={getStatusColor(exportStatus.status)}>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(exportStatus.status)}
                    {exportStatus.status.toUpperCase()}
                  </div>
                </Badge>
              </div>

              {exportStatus.status === "processing" && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{t("label.export_progress")}</span>
                      <span>{exportStatus.progress}%</span>
                    </div>
                    <Progress value={exportStatus.progress} className="h-2"/>
                  </div>
              )}

              {exportStatus.recordCount && (
              <div className="text-sm">
                <span className="text-muted-foreground">{t("label.records")}</span>
                <span className="ml-2 font-medium">
                  {exportStatus.recordCount.toLocaleString()}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {t("label.export_history")}
          </CardTitle>
          <CardDescription>
            {t("label.recent_export_operations_and_their_status")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {exportHistory.map((export_, index) => (
              <div key={export_.id}>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(export_.status)}
                    <div>
                      <p className="text-sm font-medium">{export_.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {export_.exportType} •{" "}
                        {new Date(export_.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="outline"
                      className={getStatusColor(export_.status)}
                    >
                      {export_.status}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      {export_.recordCount.toLocaleString()} {t("label.records")}{" "}
                      {export_.fileSize}
                    </div>
                  </div>
                </div>
                {index < exportHistory.length - 1 && (
                  <Separator className="my-2" />
                )}
              </div>
            ))}
            {exportHistory.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                {t("label.no_export_history_available")}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExportData;

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  CheckCircle,
  Upload,
  FileText,
  Clock,
  Calendar,
  Hash,
  Users,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "../contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";

interface ImportExpiryStatus {
  status: "idle" | "processing" | "completed" | "failed";
  lastImportDate: string;
  recordsUpdated: number;
  progress: number;
  fileName?: string;
}

const ImportNewExpiry: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [importStatus, setImportStatus] = useState<ImportExpiryStatus>({
    status: "idle",
    lastImportDate: "2024-12-30",
    recordsUpdated: 542,
    progress: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Client selection state
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [availableClients] = useState<string[]>([
    "Client A",
    "Client B",
    "Client C",
    "Client D",
    "Client E",
  ]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    
    const allowedTypes = [
      "text/csv",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(selectedFile.type)) {
      setError(t("message.please_select_a_valid_csv_or_excel_file"));
      return;
    }

    if (selectedFile.size > maxSize) {
      setError(t("message.file_size_must_be_less_than_10mb_8dw7xb"));
      return;
    }

    setFile(selectedFile);
    setError(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleImport = async () => {
    
    if (!file) {
      setError(t("message.please_select_a_file_to_import"));
      return;
    }

    if (selectedClient === "") {
      setError(t("message.please_select_at_least_one_client_for_the_import"));
      return;
    }

    setLoading(true);
    setError(null);
    setImportStatus((prev) => ({
      ...prev,
      status: "processing",
      progress: 0,
      fileName: file.name,
    }));

    try {
      // Simulate progressive import with progress updates
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        setImportStatus((prev) => ({ ...prev, progress: i }));
      }

      setImportStatus((prev) => ({
        ...prev,
        status: "completed",
        lastImportDate: new Date().toISOString().split("T")[0],
        recordsUpdated:
          prev.recordsUpdated + Math.floor(Math.random() * 200) + 50,
        progress: 100,
      }));

      toast({
        title: t("message.import_completed"),
        description: `Expiry data imported successfully for ${selectedClient} client(s)`,
      });

      setFile(null);
    } catch (err) {
      setError(t("message.failed_to_import_expiry_data_please_try_again"));
      setImportStatus((prev) => ({ ...prev, status: "failed", progress: 0 }));
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    
    switch (importStatus.status) {
      case "processing":
        return (
          <Badge variant="secondary" className="animate-pulse">
            {t("button.processing")}
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            {t("label.completed")}
          </Badge>
        );
      case "failed":
        return <Badge variant="destructive">{t("message.dashboard_status_failed")}</Badge>;
      default:
        return <Badge variant="outline">{t("label.ready")}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5" />
            {t("label.expiry_date_import_status")}
            {getStatusBadge()}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{t("label.last_import")}</p>
                <p className="text-xs text-muted-foreground">
                  {importStatus.lastImportDate}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{t("label.records_updated")}</p>
                <p className="text-xs text-muted-foreground">
                  {importStatus.recordsUpdated.toLocaleString()} {t("label.records")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{t("label.status")}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {importStatus.status}
                </p>
              </div>
            </div>
          </div>

          {importStatus.status === "processing" && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t("label.import_progress")}</span>
                <span className="text-sm text-muted-foreground">
                  {importStatus.progress}%
                </span>
              </div>
              <Progress value={importStatus.progress} className="h-2" />
              {importStatus.fileName && (
                <p className="text-xs text-muted-foreground">
                  {t("button.processing")} {importStatus.fileName}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* File Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            {t("label.upload_expiry_date_file")}
          </CardTitle>
          <CardDescription>
            {t("label.upload_a_csv_or_excel_file_containing_updated_expiry_dates_m")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Client Selection */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>{t("label.select_clients")}</span>
              <span className="text-red-500">*</span>
            </Label>
            <Select
              value={selectedClient}
              onValueChange={setSelectedClient}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder={t("label.select_batch_type")} />
              </SelectTrigger>
              <SelectContent>
                {availableClients.map((client) => (
                  <SelectItem value={client}>{client}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-muted-foreground/50"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm font-medium mb-1">
              {file ? file.name : "Drop your file here or click to browse"}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {t("label.supports_csv_xls_xlsx_files_up_to_10mb")}
            </p>
            <Input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
              id="expiry-file-input"
              disabled={loading}
            />
            <Label htmlFor="expiry-file-input">
              <Button
                variant="outline"
                className="cursor-pointer"
                disabled={loading}
              >
                <Upload className="h-4 w-4 mr-2" />
                {t("label.select_file")}
              </Button>
            </Label>
          </div>

          {file && (
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} {t("label.mb")}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFile(null)}
                disabled={loading}
              >
                {t("button.remove")}
              </Button>
            </div>
          )}

          <Separator />

          <div className="flex gap-2">
            <Button
              onClick={handleImport}
              disabled={
                !file ||
                selectedClient === "" ||
                loading ||
                importStatus.status === "processing"
              }
              className="flex-1"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t("button.processing")}
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  {t("button.import_expiry_dates")}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImportNewExpiry;

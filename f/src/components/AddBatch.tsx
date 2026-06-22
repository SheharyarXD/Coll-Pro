import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  CheckCircle,
  Upload,
  FileText,
  Users,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { toast } from "@/components/ui/use-toast.ts";
import { useLanguage } from "../contexts/LanguageContext";

interface BatchData {
  batchId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  recordCount: number;
  fileName: string;
}

interface AddBatchProps {
  clients?: Record<any, any>[];
}
const AddBatch: React.FC<AddBatchProps> = ({ clients }) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [batchName, setBatchName] = useState("");
  const [batchType, setBatchType] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [batchData, setBatchData] = useState<BatchData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Client selection state
  const [selectedClient, setSelectedClient] = useState<number>(0);
  const [availableClients] = useState<Record<any, any>[]>(clients || []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    
    e.preventDefault();

    if (!batchName || !batchType || !file) {
      setError(t("message.please_fill_in_all_required_fields_and_select_a_file"));
      return;
    }

    if (selectedClient === 0) {
      setError(t("message.please_select_at_least_one_client_for_the_batch"));
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      let CHUNK_SIZE = 1024 * 1024; // 1MB
      const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
      if (CHUNK_SIZE > file.size) {
        CHUNK_SIZE = file.size;
      }
      console.log('totalChunk value:',totalChunks);
      
      // Simulate progress updates
      for (let i = 0; i < totalChunks; i++) {
        const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        const formData = new FormData();

        formData.append("chunk", chunk);
        formData.append("index", i.toString());
        formData.append("totalChunks", totalChunks.toString());
        formData.append("fileName", file.name);

        const response = await fetch(API_ENDPOINTS.UPLOAD_FILE_CHUNK, {
          method: "POST",
          body: formData,
        });
        console.log("chunk", response);
        setBatchData((prev) => (prev ? { ...prev, progress: i } : null));
      }

      const response = await apiClient.post(API_ENDPOINTS.BATCH_IMPORT, {
        fileName: file.name,
        batchName,
        batchType,
        description,
        clientId: selectedClient,
      });

      console.log('response from AddBatch function :',response);
      
      if (response.success) {
        // setBatchData(prev => prev ? { ...prev, status: 'completed' } : null);
        setBatchData((prev) =>
          prev ? { ...prev, status: "processing" } : null,
        );
        toast({
          title: t("message.the_batch_is_currently_in_progress"),
          description: t("message.please_check_back_in_a_few_moments"),
          variant: "default",
        });
      } else {
        toast({
          title: t("message.sometime_went_wrong"),
          description: response.message || "Please try again later.",
          variant: "destructive",
        });
        setBatchData((prev) => (prev ? { ...prev, status: "failed" } : null));
        // setError('The batch is currently in progress. Please check back in a few moments.');
      }
      // // Simulate batch processing
      // const batchId = `BATCH-${Date.now()}`;
      // setBatchData({
      //   batchId,
      //   status: 'processing',
      //   progress: 0,
      //   recordCount: Math.floor(Math.random() * 1000) + 100,
      //   fileName: file.name
      // });
      // // Simulate progress updates
      // for (let i = 0; i <= 100; i += 10) {
      //   await new Promise(resolve => setTimeout(resolve, 200));
      //   setBatchData(prev => prev ? { ...prev, progress: i } : null);
      // }
    } catch (err) {
      setError(t("message.failed_to_process_batch_please_try_again"));
      setBatchData((prev) => (prev ? { ...prev, status: "failed" } : null));
    } finally {
      setIsProcessing(false);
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "failed":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Upload className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            {t("label.add_new_batch")}
          </CardTitle>
          <CardDescription>
            {t("label.upload_and_process_a_new_data_batch_for_the_system")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batchName">{t("label.batch_name")}</Label>
                <Input
                  id="batchName"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder={t("label.enter_batch_name")}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="batchType">{t("label.batch_type")}</Label>
                <Select value={batchType} onValueChange={setBatchType} required>
                  <SelectTrigger>
                    <SelectValue placeholder={t("label.select_batch_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="debtor">{t("label.debtor_data")}</SelectItem>
                    <SelectItem value="payment">{t("label.payment_records")}</SelectItem>
                    <SelectItem value="contact">{t("label.contact_information")}</SelectItem>
                    <SelectItem value="account">{t("label.account_updates")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Client Selection */}
            <div className="space-y-2">
              <Label className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>{t("label.select_clients")}</span>
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={String(selectedClient)}
                onValueChange={(id) => setSelectedClient(Number(id))}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.select_batch_type")} />
                </SelectTrigger>
                <SelectContent>
                  {availableClients.map((client) => (
                    <SelectItem value={String(client?.id)}>
                      {client?.clientName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">{t("label.description")}</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("label.optional_description_for_this_batch")}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="file">{t("label.data_file")}</Label>
              <Input
                id="file"
                type="file"
                onChange={handleFileChange}
                accept=".csv,.xlsx,.xls"
                required
              />
              <p className="text-xs text-muted-foreground">
                {t("label.supported_formats_csv_excel_xlsx_xls")}
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={isProcessing || selectedClient === 0}
              className="w-full"
            >
              {isProcessing ? "Processing..." : "Upload and Process Batch"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {batchData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {t("label.batch_status")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{t("label.batch_id")} {batchData.batchId}</p>
                <p className="text-sm text-muted-foreground">
                  {t("label.file")} {batchData.fileName}
                </p>
              </div>
              <Badge className={getStatusColor(batchData.status)}>
                <div className="flex items-center gap-1">
                  {getStatusIcon(batchData.status)}
                  {batchData.status.toUpperCase()}
                </div>
              </Badge>
            </div>

            {batchData.status === "processing" && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{t("label.processing_progress")}</span>
                  <span>{batchData.progress}%</span>
                </div>
                <Progress value={batchData.progress} className="h-2" />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">{t("label.records")}</span>
                <span className="ml-2 font-medium">
                  {batchData.recordCount.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">{t("label.status_3uenq0")}</span>
                <span className="ml-2 font-medium capitalize">
                  {batchData.status}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AddBatch;

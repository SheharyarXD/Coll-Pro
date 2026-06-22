import React, { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Trash2,
  Eye,
  FileSpreadsheet,
  RefreshCw,
  Save,
  X,
  Plus,
  Filter,
  Search,
  Calendar,
  User,
  Phone,
  MapPin,
  CreditCard,
  Building,
  Package,
  Clock,
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "../contexts/LanguageContext";

interface ContractData {
  id?: string;
  contractNumber: string;
  date: string;
  agreementType: string;
  counterparty: string;
  code: string;
  gender: string;
  birthDate: string;
  age: number;
  generation: string;
  pinfl: string;
  seriesAndNumber: string;
  phone: string;
  products: string;
  brand: string;
  type: string;
  vintageNomenclature: string;
  generalNomenclature: string;
  imei: string;
  markings: string;
  region: string;
  district: string;
  address: string;
  totalAmount: number;
  paid: number;
  balance: number;
  currentOverdue: number;
  currentOverdueDays: number;
  maxOverdueAmount: number;
  maxOverduePeriod: number;
  validationErrors?: string[];
  status?: "pending" | "valid" | "invalid" | "processed";
}

interface UploadStats {
  total: number;
  valid: number;
  invalid: number;
  processed: number;
  duplicates: number;
}

const BatchUploadView: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [uploadedData, setUploadedData] = useState<ContractData[]>([]);
  const [processing, setProcessing] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<string>("upload");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [stats, setStats] = useState<UploadStats>({
    total: 0,
    valid: 0,
    invalid: 0,
    processed: 0,
    duplicates: 0,
  });

  const validateContractData = (data: any): ContractData => {
    const errors: string[] = [];

    // Required field validation
    if (!data.contractNumber) errors.push("Contract Number is required");
    if (!data.date) errors.push("Date is required");
    if (!data.counterparty) errors.push("Counterparty is required");
    if (!data.phone) errors.push("Phone is required");
    if (!data.totalAmount) errors.push("Total Amount is required");

    // Data type validation
    if (data.age && (isNaN(data.age) || data.age < 0 || data.age > 120)) {
      errors.push("Invalid age value");
    }

    if (data.totalAmount && isNaN(data.totalAmount)) {
      errors.push("Total Amount must be a number");
    }

    if (data.paid && isNaN(data.paid)) {
      errors.push("Paid amount must be a number");
    }

    // Phone validation
    if (
      data.phone &&
      !/^\+?[1-9]\d{1,14}$/.test(data.phone.replace(/\s+/g, ""))
    ) {
      errors.push("Invalid phone number format");
    }

    // Date validation
    if (data.date && isNaN(Date.parse(data.date))) {
      errors.push("Invalid date format");
    }

    if (data.birthDate && isNaN(Date.parse(data.birthDate))) {
      errors.push("Invalid birth date format");
    }

    const contractData: ContractData = {
      id: Math.random().toString(36).substr(2, 9),
      contractNumber: data.contractNumber || "",
      date: data.date || "",
      agreementType: data.agreementType || "",
      counterparty: data.counterparty || "",
      code: data.code || "",
      gender: data.gender || "",
      birthDate: data.birthDate || "",
      age: parseInt(data.age) || 0,
      generation: data.generation || "",
      pinfl: data.pinfl || "",
      seriesAndNumber: data.seriesAndNumber || "",
      phone: data.phone || "",
      products: data.products || "",
      brand: data.brand || "",
      type: data.type || "",
      vintageNomenclature: data.vintageNomenclature || "",
      generalNomenclature: data.generalNomenclature || "",
      imei: data.imei || "",
      markings: data.markings || "",
      region: data.region || "",
      district: data.district || "",
      address: data.address || "",
      totalAmount: parseFloat(data.totalAmount) || 0,
      paid: parseFloat(data.paid) || 0,
      balance: parseFloat(data.balance) || 0,
      currentOverdue: parseFloat(data.currentOverdue) || 0,
      currentOverdueDays: parseInt(data.currentOverdueDays) || 0,
      maxOverdueAmount: parseFloat(data.maxOverdueAmount) || 0,
      maxOverduePeriod: parseInt(data.maxOverduePeriod) || 0,
      validationErrors: errors,
      status: errors.length > 0 ? "invalid" : "valid",
    };

    return contractData;
  };

  const parseCSV = (content: string): any[] => {
    
    const lines = content.split("\n");
    const headers = lines[0].split(",").map((h) => h.trim());
    const data = [];

    // Field mapping for Russian headers
    const fieldMapping: { [key: string]: string } = {
      "Номер договора": "contractNumber",
      Дата: "date",
      "Вид соглашения": "agreementType",
      Контрагент: "counterparty",
      Код: "code",
      Пол: "gender",
      "Дата рождения": "birthDate",
      Возраст: "age",
      Поколение: "generation",
      ПИНФЛ: "pinfl",
      "Серия и номер": "seriesAndNumber",
      Телефон: "phone",
      Товары: "products",
      "Марка (бренд)": "brand",
      Вид: "type",
      "Номенклатуры (для Винтажа)": "vintageNomenclature",
      "Вид Номенклатуры (Общий)": "generalNomenclature",
      IMEI: "imei",
      Маркировки: "markings",
      Регион: "region",
      Район: "district",
      Адрес: "address",
      "Общая сумма": "totalAmount",
      Оплачено: "paid",
      Остаток: "balance",
      "Текущая просрочка": "currentOverdue",
      "Текущая просрочка (дни)": "currentOverdueDays",
      "Максимальная сумма просрочки ( за все время)": "maxOverdueAmount",
      "Максимальный срок просрочки ( за все время)": "maxOverduePeriod",
    };

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(",").map((v) => v.trim());
        const row: any = {};
        headers.forEach((header, index) => {
          const mappedField = fieldMapping[header] || header;
          row[mappedField] = values[index] || "";
        });
        data.push(row);
      }
    }

    return data;
  };

  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      
      const file = event.target.files?.[0];
      if (!file) return;

      setSelectedFile(file);
      setProcessing(true);
      setUploadProgress(0);

      try {
        const reader = new FileReader();
        reader.onload = async (e) => {
          
          try {
            const content = e.target?.result as string;
            let rawData: any[] = [];

            if (file.type === "text/csv" || file.name.endsWith(".csv")) {
              rawData = parseCSV(content);
            } else if (
              file.type === "application/json" ||
              file.name.endsWith(".json")
            ) {
              rawData = JSON.parse(content);
            } else {
              throw new Error(
                "Unsupported file format. Please use CSV or JSON files.",
              );
            }

            const processedData: ContractData[] = [];
            const total = rawData.length;

            for (let i = 0; i < total; i++) {
              const validatedData = validateContractData(rawData[i]);
              processedData.push(validatedData);
              setUploadProgress(((i + 1) / total) * 100);

              // Simulate processing delay
              if (i % 10 === 0) {
                await new Promise((resolve) => setTimeout(resolve, 100));
              }
            }

            setUploadedData(processedData);
            updateStats(processedData);
            setActiveTab("preview");

            toast({
              title: t("message.file_uploaded_successfully"),
              description: `Processed ${total} records`,
            });
          } catch (error) {
            console.error("Error processing file:", error);
            toast({
              title: t("message.upload_failed"),
              description:
                error instanceof Error
                  ? error.message
                  : "Failed to process file",
              variant: "destructive",
            });
          }
        };

        reader.readAsText(file);
      } catch (error) {
        console.error("Error reading file:", error);
        toast({
          title: t("message.upload_failed"),
          description: t("message.failed_to_read_file"),
          variant: "destructive",
        });
      } finally {
        setProcessing(false);
      }
    },
    [toast],
  );

  const updateStats = (data: ContractData[]) => {
    const newStats: UploadStats = {
      total: data.length,
      valid: data.filter((d) => d.status === "valid").length,
      invalid: data.filter((d) => d.status === "invalid").length,
      processed: data.filter((d) => d.status === "processed").length,
      duplicates: 0, // TODO: Implement duplicate detection
    };
    setStats(newStats);
  };

  const handleProcessSelected = async () => {
    
    if (selectedRows.length === 0) {
      toast({
        title: t("message.message_no_records_selected"),
        description: t("message.please_select_records_to_process"),
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const updatedData = uploadedData.map((item) => {
        if (selectedRows.includes(item.id!) && item.status === "valid") {
          return { ...item, status: "processed" as const };
        }
        return item;
      });

      setUploadedData(updatedData);
      updateStats(updatedData);
      setSelectedRows([]);

      toast({
        title: t("message.processing_completed"),
        description: `Successfully processed ${selectedRows.length} records`,
      });
    } catch (error) {
      toast({
        title: t("message.processing_failed"),
        description: t("message.failed_to_process_selected_records"),
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteSelected = () => {
    
    if (selectedRows.length === 0) return;

    const updatedData = uploadedData.filter(
      (item) => !selectedRows.includes(item.id!),
    );
    setUploadedData(updatedData);
    updateStats(updatedData);
    setSelectedRows([]);

    toast({
      title: t("message.records_deleted"),
      description: `Deleted ${selectedRows.length} records`,
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(filteredData.map((item) => item.id!));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedRows([...selectedRows, id]);
    } else {
      setSelectedRows(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  const filteredData = uploadedData.filter((item) => {
    const matchesSearch =
      searchTerm === "" ||
      item.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.counterparty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone.includes(searchTerm);

    const matchesFilter =
      filterStatus === "all" || item.status === filterStatus;

    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    
    switch (status) {
      case "valid":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            {t("label.valid")}
          </Badge>
        );
      case "invalid":
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            {t("label.invalid")}
          </Badge>
        );
      case "processed":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            {t("label.processed")}
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800">
            <AlertCircle className="w-3 h-3 mr-1" />
            {t("label.pending")}
          </Badge>
        );
    }
  };

  const exportTemplate = (language: "en" | "ru" = "en") => {
    
    const englishHeaders = [
      "contractNumber",
      "date",
      "agreementType",
      "counterparty",
      "code",
      "gender",
      "birthDate",
      "age",
      "generation",
      "pinfl",
      "seriesAndNumber",
      "phone",
      "products",
      "brand",
      "type",
      "vintageNomenclature",
      "generalNomenclature",
      "imei",
      "markings",
      "region",
      "district",
      "address",
      "totalAmount",
      "paid",
      "balance",
      "currentOverdue",
      "currentOverdueDays",
      "maxOverdueAmount",
      "maxOverduePeriod",
    ];

    const russianHeaders = [
      "Номер договора",
      "Дата",
      "Вид соглашения",
      "Контрагент",
      "Код",
      "Пол",
      "Дата рождения",
      "Возраст",
      "Поколение",
      "ПИНФЛ",
      "Серия и номер",
      "Телефон",
      "Товары",
      "Марка (бренд)",
      "Вид",
      "Номенклатуры (для Винтажа)",
      "Вид Номенклатуры (Общий)",
      "IMEI",
      "Маркировки",
      "Регион",
      "Район",
      "Адрес",
      "Общая сумма",
      "Оплачено",
      "Остаток",
      "Текущая просрочка",
      "Текущая просрочка (дни)",
      "Максимальная сумма просрочки ( за все время)",
      "Максимальный срок просрочки ( за все время)",
    ];

    const headers = language === "ru" ? russianHeaders : englishHeaders;
    const csv = headers.join(",") + "\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contract_template_${language}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("label.batch_contract_upload")}</h1>
          <p className="text-gray-600 mt-2">
            {t("label.upload_and_process_contract_data_in_bulk")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportTemplate("en")}>
            <Download className="w-4 h-4 mr-2" />
            {t("button.download_template_en")}
          </Button>
          <Button variant="outline" onClick={() => exportTemplate("ru")}>
            <Download className="w-4 h-4 mr-2" />
            {t("button.download_template_ru")}
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("message.total_records")}</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.valid")}</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.valid}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.invalid")}</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.invalid}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.processed")}</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.processed}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.duplicates")}</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {stats.duplicates}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">{t("label.upload")}</TabsTrigger>
          <TabsTrigger value="preview">{t("button.preview")}</TabsTrigger>
          <TabsTrigger value="processed">{t("label.processed")}</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.upload_contract_data")}</CardTitle>
              <CardDescription>
                {t("label.upload_csv_or_json_files_containing_contract_information")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <span className="text-lg font-medium">
                    {t("label.choose_file_to_upload")}
                  </span>
                  <span className="block text-sm text-gray-500 mt-1">
                    {t("label.csv_or_json_files_up_to_10mb")}
                  </span>
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {selectedFile && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-green-600" />
                    <span className="font-medium">{selectedFile.name}</span>
                    <span className="text-sm text-gray-500">
                      ({(selectedFile.size / 1024).toFixed(2)} {t("label.kb")}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {processing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{t("button.processing")}</span>
                    <span className="text-sm font-medium">
                      {Math.round(uploadProgress)}%
                    </span>
                  </div>
                  <Progress value={uploadProgress} className="w-full" />
                </div>
              )}

              <Alert>
                <Info className="w-4 h-4" />
                <AlertDescription>
                  {t("label.make_sure_your_file_includes_all_required_fields_contract_nu")}
                  <br />
                  <Button
                    variant="link"
                    className="p-0 h-auto"
                    onClick={() => exportTemplate("en")}
                  >
                    {t("button.download_english_template")}
                  </Button>{" "}
                  {t("label.or")}{" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto"
                    onClick={() => exportTemplate("ru")}
                  >
                    {t("button.download_russian_template")}
                  </Button>{" "}
                  {t("label.to_see_the_expected_format")}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{t("label.preview_data")}</CardTitle>
                  <CardDescription>
                    {t("label.review_and_validate_uploaded_data_before_processing")}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-gray-400" />
                    <Input
                      placeholder={t("label.placeholder_search_records")}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-64"
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="all">{t("label.all_status")}</option>
                    <option value="valid">{t("label.valid")}</option>
                    <option value="invalid">{t("label.invalid")}</option>
                    <option value="processed">{t("label.processed")}</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {uploadedData.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={
                          selectedRows.length === filteredData.length &&
                          filteredData.length > 0
                        }
                        onCheckedChange={handleSelectAll}
                      />
                      <Label>{t("button.select_all")}{filteredData.length})</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDeleteSelected}
                        disabled={selectedRows.length === 0}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        {t("button.delete_selected")}
                      </Button>
                      <Button
                        onClick={handleProcessSelected}
                        disabled={selectedRows.length === 0 || processing}
                      >
                        {processing ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4 mr-2" />
                        )}
                        {t("button.process_selected")}
                      </Button>
                    </div>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">
                            <Checkbox
                              checked={
                                selectedRows.length === filteredData.length &&
                                filteredData.length > 0
                              }
                              onCheckedChange={handleSelectAll}
                            />
                          </TableHead>
                          <TableHead>{t("label.status")}</TableHead>
                          <TableHead>{t("label.contract_number")}</TableHead>
                          <TableHead>{t("button.label_date")}</TableHead>
                          <TableHead>{t("label.counterparty")}</TableHead>
                          <TableHead>{t("label.phone")}</TableHead>
                          <TableHead>{t("message.total_amount")}</TableHead>
                          <TableHead>{t("label.region")}</TableHead>
                          <TableHead>{t("label.errors")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredData.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <Checkbox
                                checked={selectedRows.includes(item.id!)}
                                onCheckedChange={(checked) =>
                                  handleSelectRow(item.id!, checked as boolean)
                                }
                              />
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(item.status!)}
                            </TableCell>
                            <TableCell className="font-medium">
                              {item.contractNumber}
                            </TableCell>
                            <TableCell>{item.date}</TableCell>
                            <TableCell>{item.counterparty}</TableCell>
                            <TableCell>{item.phone}</TableCell>
                            <TableCell>
                              ${item.totalAmount.toLocaleString()}
                            </TableCell>
                            <TableCell>{item.region}</TableCell>
                            <TableCell>
                              {item.validationErrors &&
                                item.validationErrors.length > 0 && (
                                  <div className="text-sm text-red-600">
                                    {item.validationErrors.length} {t("label.error_s")}
                                  </div>
                                )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {filteredData.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      {t("label.no_records_match_your_current_filters")}
                    </div>
                  )}
                </div>
              )}

              {uploadedData.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {t("label.no_data_uploaded_yet_please_upload_a_file_first")}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="processed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.processed_records")}</CardTitle>
              <CardDescription>
                {t("label.records_that_have_been_successfully_processed")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {uploadedData.filter((item) => item.status === "processed")
                  .length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("label.contract_number")}</TableHead>
                          <TableHead>{t("button.label_date")}</TableHead>
                          <TableHead>{t("label.counterparty")}</TableHead>
                          <TableHead>{t("label.phone")}</TableHead>
                          <TableHead>{t("message.total_amount")}</TableHead>
                          <TableHead>{t("label.status")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {uploadedData
                          .filter((item) => item.status === "processed")
                          .map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">
                                {item.contractNumber}
                              </TableCell>
                              <TableCell>{item.date}</TableCell>
                              <TableCell>{item.counterparty}</TableCell>
                              <TableCell>{item.phone}</TableCell>
                              <TableCell>
                                ${item.totalAmount.toLocaleString()}
                              </TableCell>
                              <TableCell>
                                {getStatusBadge(item.status!)}
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    {t("label.no_processed_records_yet")}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BatchUploadView;

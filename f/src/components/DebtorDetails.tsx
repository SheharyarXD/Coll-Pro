import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Building2,
  Calendar,
  Clock,
  CreditCard,
  DollarSign,
  Download,
  Edit,
  FileText,
  Pause,
  Phone,
  Play,
  Plus,
  Save,
  Smartphone,
  Trash2,
  User,
  X,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CallingDialog from "./CallingDialog";
import { CallRecord } from "@/Interfaces/CallRecord.interface";
import { PaymentHistoryData } from "@/services/reportsService";
import { format } from "date-fns";
import { ApiResponse } from "@/types/api";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { toast } from "./ui/use-toast";
import { useAuth } from "@/contexts/AuthContext.tsx";
import TabNotes from "@/components/Debtor/TabNotes.tsx";
import TabContactNumber from "@/components/Debtor/TabContactNumber.tsx";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { useAudioPlayer } from "@/hooks/useAudioPlayer.ts";
import { ResumeIcon, StopIcon } from "@radix-ui/react-icons";

interface DebtorSearchResult {
  recordNo: string;
  contractNo: string;
  cardNo: string;
  name: string;
  client: string;
  batchNo: string;
  newIC: string;
  oldIC: string;
  pinfl: string;
  statusColor: "red" | "yellow" | "blue" | "white";
  debtAmount: number;
  fees: number;
  overdueDebt: number;
  daysLate: number;
  paymentDueDate: string;
  lastContactDate: string;
  nextFollowUpDate: string;
  contactPreference: "phone" | "email" | "sms" | "letter";
  address: string;
  phoneNumber: string;
  email: string;
  assignedCollector: string;
  paymentHistory: number;
  riskScore: number;
  phoneAvailable: boolean;
  emailAvailable: boolean;
  smsAvailable: boolean;
  predictiveScore: number;
  product?: Product[];
  totalAmount?: number;
  lastPaidDate?: string;
  dateOfContract?: string;
  dateOfUpload?: string;
  dateOfPayment?: string;
  monthlyDebt?: number;
  daysOfLateDebt?: number;
  status?: string;
  // dateOfBirth:Date| string|null;
}
// interface Product {
//   id: string;
//   name: string;
//   type: "loan" | "credit_card" | "mortgage" | "personal_loan" | "business_loan" | "other";
//   amount: number;
//   interestRate: number;
//   startDate: string;
//   endDate: string;
//   status: "active" | "closed" | "defaulted" | "restructured";
//   monthlyPayment: number;
//   remainingBalance: number;
//   description?: string;
//   createdAt: string;
//   updatedAt: string;
// }

interface Product {
  id: number;
  productName: string;
  productModel: string;
  totalDebt: number;
}

// Helper function to get days late category and color
const getDaysLateCategory = (daysLate: number) => {
  if (daysLate <= 30) {
    return {
      category: "1-30 days",
      variant: "default" as const,
      color: "text-green-600",
      bgColor: "bg-green-100",
    };
  } else if (daysLate <= 60) {
    return {
      category: "31-60 days",
      variant: "secondary" as const,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    };
  } else {
    return {
      category: "60+ days",
      variant: "destructive" as const,
      color: "text-red-600",
      bgColor: "bg-red-100",
    };
  }
};

const DebtorDetails: React.FC = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, statusColorObj, statusObj } = useAuth();
  const { permissions } = useAuth();
  const {
    playState,
    playingId,
    playAudioFile,
    pauseAudio,
    resumeAudio,
    stopAudio,
    downloadFile,
  } = useAudioPlayer();

  // Get debtor data from location state
  const debtor: DebtorSearchResult = location.state
    ?.debtor as DebtorSearchResult;

  const accountId = debtor?.recordNo;

  // Safety check and fallback for missing debtor data
  if (!debtor) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {t("message.debtor_not_found")}
          </h1>
          <p className="text-gray-600 mb-4">{t("label.no_debtor_data_was_provided")}</p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.go_back")}
          </Button>
        </div>
      </div>
    );
  }

  // Ensure debtor has required fields with fallbacks
  // let safeDebtor = {
  //   ...debtor,
  //   daysLate: debtor.daysLate ?? debtor.daysOfLateDebt ?? 0,
  //   paymentDueDate: debtor.paymentDueDate ?? new Date().toISOString().split('T')[0]
  // };

  // Payment history state management
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryData[]>(
      [],
  );
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
  const [paymentHistoryError, setPaymentHistoryError] = useState<string | null>(
      null,
  );
  const [safeDebtor, setSafeDebtor] = useState<DebtorSearchResult>({
    ...debtor,
    daysLate: debtor.daysLate ?? debtor.daysOfLateDebt ?? 0,
    paymentDueDate:
      debtor.paymentDueDate ?? new Date().toISOString().split("T")[0],
  });

  const [phoneNumber, setPhoneNumber] = useState<string>(safeDebtor.phoneNumber)
  // Payment form state management
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [editingPayment, setEditingPayment] =
      useState<PaymentHistoryData | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMethod: "Bank Transfer",
    paymentDate: format(new Date(), "yyyy-MM-dd"),
    transactionId: "",
    status: "Completed" as "Completed" | "Pending" | "Failed",
  });

  // Call records state management
  const [callRecords, setCallRecords] = useState<CallRecord[]>([]);

  useEffect(() => {
    // if (accountId) return;
    fetchDebtor();
    fetchCallRecords();
  }, []);
  const fetchCallRecords = async () => {
    
    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.CALL_RECORD}?account.id=${accountId}`,
      );
      if (!response.success) {
        toast({
          title: t("message.something_wrong"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }
      setCallRecords(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Calling dialog state
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);

  // Edit mode state management
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedDebtor, setEditedDebtor] =
    useState<DebtorSearchResult>(safeDebtor);

  // Products state management
  const [products, setProducts] = useState<Product[]>(
    safeDebtor?.product || [],
  );
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    type: "personal_loan",
    amount: "",
    interestRate: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: "",
    status: "active",
    monthlyPayment: "",
    remainingBalance: "",
    description: "",
  });

  // Fetch payment history for this debtor
  const fetchPaymentHistory = async () => {
    if (!debtor?.contractNo) return;

    setPaymentHistoryLoading(true);
    setPaymentHistoryError(null);

    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.PAYMENTS}?accountId=${debtor.recordNo}`,
      );
      if (response.success && response.data) {
        // Filter payments for this specific debtor account
        // const debtorPayments = response.data.filter(payment => {
        //   const contractMatch = payment.accountNumber === debtor.contractNo;
        //   const nameMatch = payment.debtorName.toLowerCase().includes(safeDebtor.name.toLowerCase()) ||
        //                    safeDebtor.name.toLowerCase().includes(payment.debtorName.toLowerCase());
        //   return contractMatch || nameMatch;
        // });

        // Sort payments by date (most recent first)
        const sortedPayments = response.data.sort(
          (
            a: { paymentDate: string | number | Date },
            b: { paymentDate: string | number | Date },
          ) =>
            new Date(b.paymentDate).getTime() -
            new Date(a.paymentDate).getTime(),
        );

        console.log("Debtor contract:", safeDebtor.contractNo);
        console.log("Debtor name:", safeDebtor.name);
        console.log("Filtered payments:", sortedPayments);

        setPaymentHistory(sortedPayments);
      } else {
        setPaymentHistoryError(
          response.error || "Failed to fetch payment history",
        );
      }
    } catch (error) {
      setPaymentHistoryError("Error loading payment history");
      console.error("Payment history fetch error:", error);
    } finally {
      setPaymentHistoryLoading(false);
    }
  };
  const fetchDebtor = async () => {
    
    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.ACCOUNT}/${accountId}`,
      );
      if (response.success && response.data) {
        setSafeDebtor({
          ...response.data,
          daysLate: response.data.daysLate ?? response.data.daysOfLateDebt ?? 0,
          paymentDueDate:
            response.data.paymentDueDate ??
            new Date().toISOString().split("T")[0],
        });
        setProducts(response.data.product);
      } else {
      }
    } catch (error) {
      console.error(" fetch error:", error);
    } finally {
    }
  };

  // Load payment history when component mounts or debtor changes
  useEffect(() => {
    console.log("useEffect triggered for payment history, debtor:", safeDebtor);
    fetchPaymentHistory();
  }, [debtor?.contractNo]);

  // Update editedDebtor when debtor changes
  useEffect(() => {
    setEditedDebtor(safeDebtor);
  }, []);

  // Helper functions for payment history display
  const getPaymentMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case "credit card":
        return <CreditCard className="h-4 w-4 text-blue-600" />;
      case "bank transfer":
        return <Building2 className="h-4 w-4 text-green-600" />;
      case "cash":
        return <Banknote className="h-4 w-4 text-yellow-600" />;
      case "online":
        return <Smartphone className="h-4 w-4 text-purple-600" />;
      case "check":
        return <FileText className="h-4 w-4 text-muted-foreground" />;
      default:
        return <DollarSign className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    
    switch (status.toLowerCase()) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">{t("label.completed")}</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">{t("label.pending")}</Badge>;
      case "failed":
        return <Badge className="bg-red-100 text-red-800">{t("message.dashboard_status_failed")}</Badge>;
      case "refunded":
        return <Badge className="bg-muted text-gray-800">{t("label.refunded")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Payment management functions
  const resetPaymentForm = () => {
    setPaymentForm({
      amount: "",
      paymentMethod: "Bank Transfer",
      paymentDate: format(new Date(), "yyyy-MM-dd"),
      transactionId: "",
      status: "Completed",
    });
  };

  const handleAddPayment = () => {
    setIsAddingPayment(true);
    setEditingPayment(null);
    resetPaymentForm();
  };

  const handleEditPayment = (payment: PaymentHistoryData) => {
    setEditingPayment(payment);
    setIsAddingPayment(true);
    setPaymentForm({
      amount: payment.amount.toString(),
      paymentMethod: payment.paymentMethod,
      paymentDate: payment.paymentDate,
      transactionId: payment.transactionId || "",
      status: payment.status as "Completed" | "Pending" | "Failed",
    });
  };

  const handleSavePayment = async () => {
    
    if (!paymentForm.amount || !paymentForm.paymentDate) {
      alert("Please fill in all required fields");
      return;
    }
    const paymentData: Record<any, any> = {
      accountId: safeDebtor.recordNo,
      debtorName: safeDebtor.name,
      accountNumber: safeDebtor.contractNo,
      paymentDate: paymentForm.paymentDate,
      amount: parseFloat(paymentForm.amount),
      paymentMethod: paymentForm.paymentMethod,
      collectorName: user?.name,
      status: paymentForm.status.toLowerCase(),
      transactionId: paymentForm.transactionId || `TXN-${Date.now()}`,
      originalDebtAmount: Number(safeDebtor.debtAmount),
      remainingDebtAmount:
        safeDebtor.debtAmount - parseFloat(paymentForm.amount),
      debtorPhone: safeDebtor.phoneNumber,
      debtorEmail: safeDebtor.email || undefined,
    };

    try {
      if (editingPayment) {
        const response: ApiResponse = await apiClient.patch(
          `${API_ENDPOINTS.PAYMENTS}/${editingPayment.id}`,
          paymentData,
        );
        if (response.success) {
          toast({
            title: t("message.payment_updated_successfully"),
            description: t("message.payment_updated_successfully_2xspob"),
            variant: "default",
          });
        }

        const updatedPayments = paymentHistory.map((payment) =>
          payment.id === editingPayment.id ? response.data : payment,
        );
        setPaymentHistory(updatedPayments);
      } else {
        const response: ApiResponse = await apiClient.post(
          API_ENDPOINTS.PAYMENTS,
          paymentData,
        );
        if (response.success) {
          toast({
            title: t("message.payment_added_successfully"),
            description: t("message.payment_added_successfully_1bsb9c"),
            variant: "default",
          });
        }
        setPaymentHistory((prev) => [response.data, ...prev]);
      }

      setIsAddingPayment(false);
      setEditingPayment(null);
      resetPaymentForm();
    } catch (error) {
      console.error("Error saving payment:", error);
      alert("Error saving payment. Please try again.");
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    
    if (confirm("Are you sure you want to delete this payment?")) {
      try {
        const response: ApiResponse = await apiClient.delete(
          `${API_ENDPOINTS.PAYMENTS}/${paymentId}`,
        );
        if (response.success) {
          toast({
            title: t("message.payment_deleted"),
            description: t("message.payment_deleted_successfully"),
            variant: "default",
          });
        }
        setPaymentHistory((prev) =>
          prev.filter((payment) => payment.id !== paymentId),
        );
      } catch (error) {
        console.error("Error deleting payment:", error);
        alert("Error deleting payment. Please try again.");
      }
    }
  };

  const handleCancelPaymentForm = () => {
    setIsAddingPayment(false);
    setEditingPayment(null);
    resetPaymentForm();
  };

  // Handle phone call
  const handlePhoneCall = (number: string = '') => {
    if(number.trim() != ''){
      setPhoneNumber(number)
    }
    setIsCallingDialogOpen(true);
  };

  // Handle call completion with remark
  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: CallRecord["disposition"];
    callRecord?: CallRecord | null;
  }) => {
    setCallRecords((prev) =>
      callData.callRecord ? [callData.callRecord, ...prev] : prev,
    );
    setIsCallingDialogOpen(false);
  };

  // Handle call record actions
  const handlePlayRecording = (callId: string) => {
    
    // In a real app, this would play the call recording
    console.log("Playing recording for call:", callId);
    alert("Playing call recording... (Demo)");
  };

  const handleDownloadRecording = (callId: string) => {
    
    // In a real app, this would download the call recording
    console.log("Downloading recording for call:", callId);
    alert("Downloading call recording... (Demo)");
  };

  const handleViewCallDetails = (call: CallRecord) => {
    // In a real app, this would show detailed call information
    console.log("Viewing call details:", call);
    alert(
      `Call Details:\nDuration: ${Math.floor(call.duration / 60)}:${(call.duration % 60).toString().padStart(2, "0")}\nStatus: ${call.status}\nDisposition: ${call.disposition}\nRemark: ${call.remark || "No remarks"}`,
    );
  };

  // Product management functions
  const resetProductForm = () => {
    setNewProduct({
      name: "",
      type: "personal_loan",
      amount: "",
      interestRate: "",
      startDate: format(new Date(), "yyyy-MM-dd"),
      endDate: "",
      status: "active",
      monthlyPayment: "",
      remainingBalance: "",
      description: "",
    });
  };

  const handleAddProduct = () => {
    setIsAddingProduct(true);
    setEditingProduct(null);
    resetProductForm();
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsAddingProduct(true);
    setNewProduct({
      name: product.productName,
      type: product.productModel,
      amount: product.totalDebt.toString(),
      interestRate: "",
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
      status: "",
      monthlyPayment: "",
      remainingBalance: "",
      description: "",
    });
  };

  const handleSaveProduct = () => {
    
    if (!newProduct.name || !newProduct.amount || !newProduct.startDate) {
      alert("Please fill in all required fields");
      return;
    }

    const productData: Product = {
      id: editingProduct ? editingProduct.id : Date.now(),
      productName: newProduct.name,
      productModel: newProduct.type,
      totalDebt: parseFloat(newProduct.amount),
      // interestRate: parseFloat(newProduct.interestRate) || 0,
      // startDate: newProduct.startDate,
      // endDate: newProduct.endDate,
      // status: newProduct.status,
      // monthlyPayment: parseFloat(newProduct.monthlyPayment) || 0,
      // remainingBalance: parseFloat(newProduct.remainingBalance) || parseFloat(newProduct.amount),
      // description: newProduct.description,
      // createdAt: editingProduct ? new Date().toISOString() : new Date().toISOString(),
      // updatedAt: new Date().toISOString()
    };

    if (editingProduct) {
      // Update existing product
      setProducts((prev) =>
        prev.map((product) =>
          product.id === editingProduct.id ? productData : product,
        ),
      );
      alert("Product updated successfully!");
    } else {
      // Add new product
      setProducts((prev) => [...prev, productData]);
      alert("Product added successfully!");
    }

    setIsAddingProduct(false);
    setEditingProduct(null);
    resetProductForm();
  };

  const handleDeleteProduct = (productId: string) => {
    
    if (confirm("Are you sure you want to delete this product?")) {
      setProducts((prev) =>
        prev.filter((product) => product.id !== Number(productId)),
      );
      alert("Product deleted successfully!");
    }
  };

  const handleCancelProductForm = () => {
    setIsAddingProduct(false);
    setEditingProduct(null);
    resetProductForm();
  };

  const getProductTypeIcon = (type: string) => {
    // Icons removed - return null for all product types
    return null;
  };

  const getProductStatusBadge = (status: string) => {
    
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">{t("message.active")}</Badge>;
      case "closed":
        return <Badge className="bg-muted text-gray-800">{t("label.closed")}</Badge>;
      case "defaulted":
        return <Badge className="bg-red-100 text-red-800">{t("label.defaulted")}</Badge>;
      case "restructured":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">{t("label.restructured")}</Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (!debtor) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-gray-500">
              {t("label.no_debtor_data_found_please_go_back_and_select_a_debtor")}
            </p>
            <div className="flex justify-center mt-4">
              <Button onClick={() => navigate("/debtor-search-view")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("button.back_to_search")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusColorClass = (color: DebtorSearchResult["statusColor"]) => {
    switch (color) {
      case "red":
        return "bg-red-100 text-red-800";
      case "yellow":
        return "bg-yellow-100 text-yellow-800";
      case "blue":
        return "bg-blue-100 text-blue-800";
      case "white":
        return "bg-gray-100 text-gray-800";
      default:
        return "";
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "default";
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 80) return "text-red-600";
    if (score >= 60) return "text-yellow-600";
    return "text-green-600";
  };

  // Edit mode functions
  const handleEditToggle = () => {
    if (isEditMode) {
      // Cancel edit - reset to original data
      setEditedDebtor(safeDebtor);
      setIsEditMode(false);
    } else {
      // Enter edit mode
      setEditedDebtor(safeDebtor);
      setIsEditMode(true);
    }
  };

  const handleSaveChanges = () => {
    
    // In a real application, you would save to backend here
    // For now, we'll just show a success message and exit edit mode
    alert("Debtor information updated successfully!");
    setIsEditMode(false);

    // Note: In a real app, you would update the parent component's state
    // or make an API call to persist the changes
  };

  const handleFieldChange = (field: keyof DebtorSearchResult, value: any) => {
    setEditedDebtor((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  return (
    <div className="p-6 space-y-6">
      {/* Edit Mode Banner */}
      {isEditMode && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <div className="flex items-center space-x-2">
            <Edit className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-blue-800 font-medium">{t("label.edit_mode_active")}</p>
              <p className="text-blue-600 text-sm">
                {t("label.make_your_changes_and_click_save_changes_to_update_the_debto")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/debtor-search-view")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_search")}
          </Button>
          <div>
            {isEditMode ? (
              <div className="space-y-2">
                <Input
                  value={editedDebtor.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  className="text-2xl font-bold border-2 border-blue-300"
                  placeholder={t("button.debtor_name")}
                />
                <p className="text-gray-500">
                  {t("label.contract_no")} {safeDebtor.contractNo}
                </p>
              </div>
            ) : (
              <div>
                <h1 className="text-2xl font-bold">{safeDebtor.name}</h1>
                <p className="text-gray-500">
                  {t("label.contract_no")} {safeDebtor.contractNo}
                </p>
              </div>
            )}
          </div>
        </div>
        <div className="flex space-x-2">
          {isEditMode ? (
            <>
              <Button
                onClick={handleSaveChanges}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {t("button.save_changes")}
              </Button>
              <Button variant="outline" onClick={handleEditToggle}>
                <X className="h-4 w-4 mr-2" />
                {t("button.cancel")}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleEditToggle}>
                <Edit className="h-4 w-4 mr-2" />
                {t("button.edit")}
              </Button>
              <Button onClick={ () => handlePhoneCall(phoneNumber)}>
                <Phone className="h-4 w-4 mr-2" />
                {t("button.call")}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Status and Priority Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">{t("button.debt_amount")}</p>
                {isEditMode ? (
                  <Input
                    type="number"
                    value={editedDebtor.debtAmount}
                    onChange={(e) =>
                      handleFieldChange(
                        "debtAmount",
                        parseFloat(e.target.value) || 0,
                      )
                    }
                    className="text-lg font-semibold mt-1"
                    placeholder={t("label.0")}
                  />
                ) : (
                  <p className="text-lg font-semibold">
                    {formatCurrency(debtor.debtAmount)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">{t("label.days_late")}</p>
                {isEditMode ? (
                  <Input
                    type="number"
                    min="0"
                    value={editedDebtor.daysLate}
                    onChange={(e) =>
                      handleFieldChange(
                        "daysLate",
                        parseInt(e.target.value) || 0,
                      )
                    }
                    className="text-lg font-semibold mt-1"
                    placeholder={t("label.0")}
                  />
                ) : (
                  <Badge
                    variant={getDaysLateCategory(safeDebtor.daysLate).variant}
                  >
                    {getDaysLateCategory(safeDebtor.daysLate).category}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.risk_score")}</p>
                <p
                  className={`text-lg font-semibold ${getRiskScoreColor(safeDebtor.riskScore)}`}
                >
                  {safeDebtor.riskScore}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.status")}</p>
                <Badge
                  style={{
                    backgroundColor: statusColorObj?.[safeDebtor?.status || ""],
                  }}
                >
                  {statusObj?.[safeDebtor?.status || ""]}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="contact">{t("label.contact_info")}</TabsTrigger>
          {/*<TabsTrigger value="products">Products</TabsTrigger>*/}
          <TabsTrigger value="history">{t("button.payment_history")}</TabsTrigger>
          <TabsTrigger value="calls">{t("label.call_records")}</TabsTrigger>
          <TabsTrigger value="notes">{t("label.notes_and_actions")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  {t("label.account_information")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.record_no")}</span>
                  <span className="font-medium">{safeDebtor.recordNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.contract_no")}</span>
                  <span className="font-medium">{safeDebtor.contractNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.pinfl")}</span>
                  <span className="font-medium">{safeDebtor.pinfl}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.client")}</span>
                  <span className="font-medium">{safeDebtor.client}</span>
                </div>
                {/* <div className="flex justify-between">
                  <span className="text-gray-500">Date of Birth:</span>
                  <span className="font-medium">{safeDebtor.dateOfBirth}</span>
                </div> */}
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.batch_no")}</span>
                  <span className="font-medium">
                    {safeDebtor?.batchNo || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.products")}</span>
                  <div className="text-right">
                    <span className="font-medium">
                      {products.length} {t("label.product")}
                      {products.length !== 1 ? "s" : ""}
                    </span>
                    {products.length > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        {products.map((p) => p.productName).join(", ")}
                      </div>
                    )}
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.id")}</span>
                  <span className="font-medium">{safeDebtor.cardNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.total_amount")}</span>
                  <span className="font-medium">
                    {safeDebtor.totalAmount
                      ? formatCurrency(safeDebtor.totalAmount)
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.last_paid_date")}</span>
                  <span className="font-medium">
                    {safeDebtor.lastPaidDate
                      ? formatDate(safeDebtor.lastPaidDate)
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.days_late")}</span>
                  {isEditMode ? (
                    <Input
                      type="number"
                      value={editedDebtor.daysLate || ""}
                      onChange={(e) =>
                        handleFieldChange(
                          "daysLate",
                          parseInt(e.target.value) || 0,
                        )
                      }
                      placeholder={t("label.placeholder_days_late")}
                      className="w-24"
                    />
                  ) : (
                    <span
                      className={`font-medium ${
                        safeDebtor.daysLate > 60
                          ? "text-red-600"
                          : safeDebtor.daysLate > 30
                            ? "text-yellow-600"
                            : "text-green-600"
                      }`}
                    >
                      {safeDebtor.daysLate} {t("label.days")}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Collection Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  {t("label.collection_information")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.assigned_collector")}</span>
                  {isEditMode ? (
                      <Input
                          value={editedDebtor.assignedCollector}
                          onChange={(e) =>
                              handleFieldChange("assignedCollector", e.target.value)
                          }
                          placeholder={t("label.assigned_collector")}
                          className="w-48"
                      />
                  ) : (
                      <span className="font-medium">
                      {debtor.assignedCollector || ""}
                    </span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.payment_history")}</span>
                  <span className="font-medium">
                    {safeDebtor.paymentHistory} {t("label.payments")}
                  </span>
                </div>
                {/*<div className="flex justify-between items-center">*/}
                {/*  <span className="text-gray-500">Contact Preference:</span>*/}
                {/*  {isEditMode ? (*/}
                {/*    <Select*/}
                {/*      value={editedDebtor.contactPreference}*/}
                {/*      onValueChange={(value) => handleFieldChange('contactPreference', value as "phone" | "email" | "sms" | "letter")}*/}
                {/*    >*/}
                {/*      <SelectTrigger className="w-32">*/}
                {/*        <SelectValue />*/}
                {/*      </SelectTrigger>*/}
                {/*      <SelectContent>*/}
                {/*        <SelectItem value="phone">PHONE</SelectItem>*/}
                {/*        <SelectItem value="email">EMAIL</SelectItem>*/}
                {/*        <SelectItem value="sms">SMS</SelectItem>*/}
                {/*        <SelectItem value="letter">LETTER</SelectItem>*/}
                {/*      </SelectContent>*/}
                {/*    </Select>*/}
                {/*  ) : (*/}
                {/*    <Badge variant="outline">*/}
                {/*      {safeDebtor.contactPreference.toUpperCase()}*/}
                {/*    </Badge>*/}
                {/*  )}*/}
                {/*</div>*/}
                <Separator/>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.last_contact")}</span>
                  {isEditMode ? (
                      <Input
                          type="date"
                          value={editedDebtor.lastContactDate}
                          onChange={(e) =>
                              handleFieldChange("lastContactDate", e.target.value)
                          }
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {safeDebtor.lastContactDate}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.next_follow_up")}</span>
                  {isEditMode ? (
                      <Input
                          type="date"
                          value={editedDebtor.nextFollowUpDate}
                          onChange={(e) =>
                              handleFieldChange("nextFollowUpDate", e.target.value)
                          }
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {formatDate(safeDebtor.nextFollowUpDate)}
                    </span>
                  )}
                </div>
                <Separator/>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.date_of_contract")}</span>
                  {isEditMode ? (
                      <Input
                          type="date"
                          value={editedDebtor.dateOfContract || ""}
                          onChange={(e) =>
                              handleFieldChange("dateOfContract", e.target.value)
                          }
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {safeDebtor.dateOfContract
                          ? formatDateTime(safeDebtor.dateOfContract)
                          : "N/A"}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.date_of_upload")}</span>
                  {isEditMode ? (
                      <Input
                          type="date"
                          value={editedDebtor.dateOfUpload || ""}
                          onChange={(e) =>
                              handleFieldChange("dateOfUpload", e.target.value)
                          }
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {safeDebtor.dateOfUpload
                          ? formatDateTime(safeDebtor.dateOfUpload)
                          : "N/A"}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.date_of_payment")}</span>
                  {isEditMode ? (
                      <Input
                          type="date"
                          value={editedDebtor.dateOfPayment || ""}
                          onChange={(e) =>
                              handleFieldChange("dateOfPayment", e.target.value)
                          }
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {safeDebtor.dateOfPayment
                          ? formatDate(safeDebtor.dateOfPayment)
                          : "N/A"}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.overdue_debt")}</span>
                  {isEditMode ? (
                      <Input
                          type="number"
                          value={editedDebtor.overdueDebt || ""}
                          onChange={(e) =>
                              handleFieldChange(
                                  "overdueDebt",
                                  parseFloat(e.target.value) || 0,
                              )
                          }
                          placeholder={t("label.monthly_debt_amount")}
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {safeDebtor.overdueDebt
                          ? formatCurrency(safeDebtor.overdueDebt)
                          : "N/A"}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">{t("label.fees")}</span>
                  {isEditMode ? (
                      <Input
                          type="number"
                          value={editedDebtor.fees || ""}
                          onChange={(e) =>
                              handleFieldChange(
                                  "fees",
                                  parseFloat(e.target.value) || 0,
                              )
                          }
                          placeholder={t("label.placeholder_fees")}
                          className="w-40"
                      />
                  ) : (
                      <span className="font-medium">
                      {safeDebtor.fees
                          ? formatCurrency(safeDebtor.fees)
                          : "N/A"}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
            {/* Products Summary Card */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="h-5 w-5 mr-2"/>
                    {t("label.products_summary")}
                  </div>
                  {/*<Button*/}
                  {/*  onClick={() => {*/}
                  {/*    // Switch to products tab*/}
                  {/*    const productsTab = document.querySelector('[value="products"]') as HTMLElement;*/}
                  {/*    if (productsTab) productsTab.click();*/}
                  {/*  }}*/}
                  {/*  variant="outline"*/}
                  {/*  size="sm"*/}
                  {/*>*/}
                  {/*  View All*/}
                  {/*</Button>*/}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {products.length === 0 ? (
                  <div className="text-center py-6">
                    <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">
                      {t("label.no_products_assigned_to_this_debtor")}
                    </p>
                    <Button
                      onClick={handleAddProduct}
                      variant="outline"
                      size="sm"
                      className="mt-2"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t("button.add_product")}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div>
                            <p className="font-medium text-sm">
                              {product.productName}
                            </p>
                            <p className="text-xs text-gray-500 capitalize">
                              {product.productModel}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">
                            {formatCurrency(product.totalDebt)}
                          </p>
                          <div className="flex items-center space-x-2">
                            {/*{getProductStatusBadge(product.status)}*/}
                          </div>
                        </div>
                      </div>
                    ))}
                    {/*{products.length > 3 && (*/}
                    {/*  <div className="text-center pt-2">*/}
                    {/*    <p className="text-xs text-gray-500">*/}
                    {/*      +{products.length - 3} more product{products.length - 3 !== 1 ? 's' : ''}*/}
                    {/*    </p>*/}
                    {/*  </div>*/}
                    {/*)}*/}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabContactNumber
          handlePhoneCall={handlePhoneCall}
          debtor={safeDebtor}
        />
        <TabsContent value="products" className="space-y-4">
          {/* Products Tab */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  {t("label.products_and_services")}
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-500">
                    {t("label.total_products")} {products.length}
                  </div>
                  <Button
                    onClick={handleAddProduct}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {t("button.add_product")}
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {products.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">
                    {t("label.no_products_found_for_this_debtor")}
                  </p>
                  <Button onClick={handleAddProduct} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("button.add_first_product")}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      className="border-l-4 border-l-blue-500"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <div>
                                <h3 className="font-semibold text-lg">
                                  {product.productName}
                                </h3>
                                <p className="text-sm text-gray-500 capitalize">
                                  {product.productModel}
                                </p>
                              </div>
                              {/*{getProductStatusBadge(product.status)}*/}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                              <div>
                                <p className="text-sm text-gray-500">
                                  {t("message.total_amount")}
                                </p>
                                <p className="font-semibold">
                                  {formatCurrency(product.totalDebt)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">
                                  {t("label.remaining_balance")}
                                </p>
                                <p className="font-semibold text-red-600">
                                  {/*{formatCurrency(product.remainingBalance)}*/}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">
                                  {t("label.monthly_payment")}
                                </p>
                                {/*<p className="font-semibold">{formatCurrency(product.monthlyPayment)}</p>*/}
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">
                                  {t("label.interest_rate")}
                                </p>
                                {/*<p className="font-semibold">{product.interestRate}%</p>*/}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="history" className="space-y-4">
          {/* Updated Payment History Tab with real data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  {t("button.payment_history")}
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-500">
                    {t("label.total_payments")} {paymentHistory.length}
                  </div>
                  {permissions.includes("add_payment") && (
                    <Button
                      onClick={handleAddPayment}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {t("button.add_payment")}
                    </Button>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {paymentHistoryLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">{t("label.loading_payment_history")}</p>
                  </div>
                </div>
              ) : paymentHistoryError ? (
                <div className="text-center py-8 text-red-600">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{paymentHistoryError}</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={fetchPaymentHistory}
                  >
                    {t("button.retry")}
                  </Button>
                </div>
              ) : paymentHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("label.no_payment_history_found_for_this_debtor")}</p>
                  <p className="text-sm">
                    {t("label.this_debtor_has_not_made_any_payments_yet")}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Payment Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.total_paid")}
                          </p>
                          <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(
                              paymentHistory.reduce(
                                (sum, payment) => sum + Number(payment.amount),
                                0,
                              ),
                            )}
                          </p>
                        </div>
                        <DollarSign className="h-8 w-8 text-green-600" />
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.last_payment")}
                          </p>
                          <p className="text-lg font-semibold">
                            {paymentHistory.length > 0
                              ? format(
                                  new Date(paymentHistory[0].paymentDate),
                                  "MMM dd, yyyy",
                                )
                              : "N/A"}
                          </p>
                        </div>
                        <Calendar className="h-8 w-8 text-blue-600" />
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.remaining_debt")}
                          </p>
                          <p className="text-lg font-semibold text-red-600">
                            {paymentHistory.length > 0 &&
                            paymentHistory[0].remainingDebtAmount
                              ? formatCurrency(
                                  paymentHistory[0].remainingDebtAmount,
                                )
                              : "N/A"}
                          </p>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-red-600" />
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.overdue_debt_uzs")}
                          </p>
                          <p className="text-lg font-semibold text-orange-600">
                            {(() => {
                              // Calculate overdue debt based on remaining debt and time overdue
                              const remainingDebt =
                                paymentHistory.length > 0 &&
                                paymentHistory[0].remainingDebtAmount
                                  ? paymentHistory[0].remainingDebtAmount
                                  : safeDebtor.debtAmount;

                              // Check if debt is overdue (next follow-up date has passed)
                              const nextFollowUpDate = new Date(
                                safeDebtor.nextFollowUpDate,
                              );
                              const currentDate = new Date();
                              const isOverdue = nextFollowUpDate < currentDate;

                              if (isOverdue && remainingDebt > 0) {
                                return formatCurrency(remainingDebt);
                              } else {
                                return "0 UZS";
                              }
                            })()}
                          </p>
                        </div>
                        <Clock className="h-8 w-8 text-orange-600" />
                      </div>
                    </Card>
                  </div>

                  {/* Payment History Table */}
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow key={-1}>
                          <TableHead>{t("button.label_date")}</TableHead>
                          <TableHead>{t("label.amount")}</TableHead>
                          <TableHead>{t("label.method")}</TableHead>
                          <TableHead>{t("label.status")}</TableHead>
                          <TableHead>{t("label.collector")}</TableHead>
                          <TableHead>{t("label.transaction_id")}</TableHead>
                          <TableHead className="w-24">{t("button.actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paymentHistory.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                {format(
                                  new Date(payment.paymentDate),
                                  "MMM dd, yyyy",
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {formatCurrency(payment.amount)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getPaymentMethodIcon(payment.paymentMethod)}
                                <span className="capitalize">
                                  {payment.paymentMethod.replace("_", " ")}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {getPaymentStatusBadge(payment.status)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-gray-400" />
                                {payment.collectorName}
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {payment.transactionId || "-"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                {permissions.includes("edit_payment") && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditPayment(payment)}
                                    className="h-8 w-8 p-0"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                )}
                                {permissions.includes("delete_payment") && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      handleDeletePayment(payment.id)
                                    }
                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calls" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Phone className="h-5 w-5 mr-2" />
                  {t("label.call_records")}
                </div>
                {permissions.includes("make_calls") && (
                  <Button
                      onClick={() => handlePhoneCall(safeDebtor.phoneNumber)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    {t("button.make_call")}
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {callRecords.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Phone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("label.no_call_records_found_for_this_debtor")}</p>
                  <p className="text-sm">
                    {t("label.call_history_will_appear_here_after_making_calls")}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Call Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.total_calls")}
                          </p>
                          <p className="text-2xl font-bold text-blue-600">
                            {callRecords.length}
                          </p>
                        </div>
                        <Phone className="h-8 w-8 text-blue-600" />
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.completed_calls")}
                          </p>
                          <p className="text-2xl font-bold text-green-600">
                            {
                              callRecords.filter(
                                (call) => call.status === "completed",
                              ).length
                            }
                          </p>
                        </div>
                        <Phone className="h-8 w-8 text-green-600" />
                      </div>
                    </Card>

                    <Card className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-600">
                            {t("label.total_duration")}
                          </p>
                          <p className="text-lg font-semibold text-purple-600">
                            {Math.floor(
                              callRecords.reduce(
                                (sum, call) => sum + call.duration,
                                0,
                              ) / 60,
                            )}
                            {t("message.m")}{" "}
                            {callRecords.reduce(
                              (sum, call) => sum + call.duration,
                              0,
                            ) % 60}
                            {t("label.s")}
                          </p>
                        </div>
                        <Clock className="h-8 w-8 text-purple-600" />
                      </div>
                    </Card>
                  </div>

                  {/* Call Records Table */}
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("label.date_and_time")}</TableHead>
                          <TableHead>{t("label.type")}</TableHead>
                          <TableHead>{t("button.duration")}</TableHead>
                          <TableHead>{t("label.status")}</TableHead>
                          <TableHead>{t("label.disposition")}</TableHead>
                          <TableHead>{t("label.caller")}</TableHead>
                          <TableHead>{t("label.remarks")}</TableHead>
                          <TableHead>{t("label.action")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {callRecords.map((call) => (
                          <TableRow key={call.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <div>
                                  <div className="font-medium">
                                    {new Date(
                                      call.startTime,
                                    ).toLocaleDateString()}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {new Date(
                                      call.startTime,
                                    ).toLocaleTimeString()}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {call.callType === "outbound" ? (
                                  <div className="flex items-center gap-1 text-blue-600">
                                    <Phone className="h-4 w-4" />
                                    <span className="text-sm">{t("label.outbound")}</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1 text-green-600">
                                    <Phone className="h-4 w-4 rotate-180" />
                                    <span className="text-sm">{t("label.inbound")}</span>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-gray-400" />
                                <span className="font-mono text-sm">
                                  {Math.floor(call.duration / 60)}:
                                  {(call.duration % 60)
                                    .toString()
                                    .padStart(2, "0")}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  call.status === "completed"
                                    ? "bg-green-100 text-green-800"
                                    : call.status === "no-answer"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : call.status === "failed"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-gray-100 text-gray-800"
                                }
                              >
                                {call.status.replace("-", " ").toUpperCase()}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {call?.disposition
                                  ? call.disposition.replace("_", " ")
                                  : ""}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-gray-400" />
                                {call.agent}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <div className="truncate" title={call.remark}>
                                {call.remark || "-"}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <div className="flex items-center space-x-2">
                                <>
                                  {playState === "stop" ||
                                  playingId !== call.id ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={() =>
                                        playAudioFile({
                                          id: call.id,
                                          campaignId: call?.campaignId || "",
                                          phoneNumber: call.phoneNumber,
                                        })
                                      }
                                    >
                                      <Play className="h-4 w-4" />
                                    </Button>
                                  ) : playState === "play" ||
                                    playState === "resume" ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={pauseAudio}
                                    >
                                      <Pause className="h-4 w-4" />
                                    </Button>
                                  ) : playState === "pause" ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 w-8 p-0"
                                      onClick={resumeAudio}
                                    >
                                      <ResumeIcon className="h-4 w-4" />
                                    </Button>
                                  ) : null}

                                  {playingId === call.id &&
                                    playState !== "stop" && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                        onClick={stopAudio}
                                      >
                                        <StopIcon className="h-4 w-4" />
                                      </Button>
                                    )}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() =>
                                      downloadFile({
                                        campaignId: call?.campaignId || "",
                                        phoneNumber: call.phoneNumber,
                                      })
                                    }
                                  >
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabNotes accountId={accountId} />
      </Tabs>

        {/* Calling Dialog */}
        <CallingDialog
            isOpen={isCallingDialogOpen}
            onClose={() => setIsCallingDialogOpen(false)}
            contactName={safeDebtor.name}
            phoneNumber={phoneNumber}
            accountId={safeDebtor.recordNo}
            contactInfo={{
              email: safeDebtor.email,
              company: safeDebtor.client || "",
            }}
            onCallComplete={handleCallComplete}
        />

      {/* Payment Form Dialog */}
      <Dialog open={isAddingPayment} onOpenChange={setIsAddingPayment}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingPayment ? "Edit Payment" : "Add New Payment"}
            </DialogTitle>
            <DialogDescription>
              {editingPayment
                ? "Update the payment details below."
                : "Enter the payment details for this debtor."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">
                {t("label.amount_uzs")}
              </Label>
              <Input
                id="amount"
                type="number"
                step="1"
                placeholder={t("label.0")}
                value={paymentForm.amount}
                onChange={(e) =>
                  setPaymentForm((prev) => ({
                    ...prev,
                    amount: e.target.value,
                  }))
                }
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="paymentMethod" className="text-right">
                {t("label.method")}
              </Label>
              <Select
                value={paymentForm.paymentMethod}
                onValueChange={(value) =>
                  setPaymentForm((prev) => ({ ...prev, paymentMethod: value }))
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t("label.select_payment_method")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bank Transfer">{t("label.bank_transfer")}</SelectItem>
                  <SelectItem value="Credit Card">{t("label.credit_card")}</SelectItem>
                  <SelectItem value="Cash">{t("label.cash")}</SelectItem>
                  <SelectItem value="Check">{t("label.check")}</SelectItem>
                  <SelectItem value="Online">{t("label.online_payment")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="paymentDate" className="text-right">
                {t("label.date")}
              </Label>
              <Input
                id="paymentDate"
                type="date"
                value={paymentForm.paymentDate}
                onChange={(e) =>
                  setPaymentForm((prev) => ({
                    ...prev,
                    paymentDate: e.target.value,
                  }))
                }
                className="col-span-3"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                {t("label.status")}
              </Label>
              <Select
                value={paymentForm.status}
                onValueChange={(value) =>
                  setPaymentForm((prev) => ({
                    ...prev,
                    status: value as "Completed" | "Pending" | "Failed",
                  }))
                }
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t("label.select_status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Completed">{t("label.completed")}</SelectItem>
                  <SelectItem value="Pending">{t("label.pending")}</SelectItem>
                  <SelectItem value="Failed">{t("message.dashboard_status_failed")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="transactionId" className="text-right">
                {t("label.transaction_id")}
              </Label>
              <Input
                id="transactionId"
                placeholder={t("label.optional")}
                value={paymentForm.transactionId}
                onChange={(e) =>
                  setPaymentForm((prev) => ({
                    ...prev,
                    transactionId: e.target.value,
                  }))
                }
                className="col-span-3"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCancelPaymentForm}>
              {t("button.cancel")}
            </Button>
            <Button
              onClick={handleSavePayment}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="h-4 w-4 mr-2" />
              {editingPayment ? "Update Payment" : "Add Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DebtorDetails;

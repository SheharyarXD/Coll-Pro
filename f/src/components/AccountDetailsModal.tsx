import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader, 
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import SendSMSModal from "./SendSMSModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Eye,
  FileText,
  Filter,
  Mail,
  Pause,
  Phone,
  Play,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  User,
} from "lucide-react";
import CallingDialog from "./CallingDialog";
import { useSyncContext } from "../contexts/SyncContext";
import { useToast } from "@/components/ui/use-toast";
import { CallRecord } from "../Interfaces/CallRecord.interface";
import { PaymentHistoryData } from "@/services/reportsService";
import { format } from "date-fns";
import { DebtorSearchResult } from "@/Interfaces/DebtorInterface.ts";
import { ApiResponse } from "@/types/api";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext.tsx";
import TabNotes from "@/components/Debtor/TabNotes.tsx";
import TabContactNumber from "@/components/Debtor/TabContactNumber.tsx";
import { formatCurrency } from "@/helper.ts";
import { formatDate, formatDateTime } from "@/lib/utils";
import { useAudioPlayer } from "@/hooks/useAudioPlayer.ts";
import { ResumeIcon, StopIcon } from "@radix-ui/react-icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { CompletePagination } from "./ui/pagination";

// interface CustomerDetails {
//   id: string;
//   name: string;
//   email: string;
//   phone: string;
//   avatarUrl?: string;
//   riskScore: number;
//   contractNo?: string;
//   pinfl?: string;
//   status?: "OVERDUE" | "CURRENT" | "CRITICAL";
// }
interface CallRecordApiResponse {
  success: boolean;
  data: CallRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    statusCounts: Record<string, number>;
  };
  message?: string;
}

interface RiskInfo {
  level: "High" | "Medium" | "Low";
  color: "destructive" | "warning" | "success";
}

interface AccountDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendSMS?: () => void;
  customer: DebtorSearchResult;
  totalDebtAmount: number;
  riskInfo: RiskInfo;
}

const AccountDetailsModal: React.FC<AccountDetailsModalProps> = ({
  isOpen,
  onClose,
  onSendSMS,
  customer,
  totalDebtAmount,
  riskInfo,
}) => {
  const { broadcastUpdate } = useSyncContext();
  const { toast } = useToast();
  const { user, permissions } = useAuth();
  const { t } = useLanguage();

const [callRecordsMeta, setCallRecordsMeta] = useState<{
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  statusCounts: Record<string, number>;
}>({
  total: 0,
  page: 1,
  limit: 5,
  totalPages: 1,
  statusCounts: {
    completed: 0,
    'no-answer': 0,
    failed: 0,
  },
});

  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Payment History State
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryData[]>(
    [],
  );
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
  const [paymentHistoryError, setPaymentHistoryError] = useState<string | null>(
    null,
  );
  // Payment form state management
  const [debtor, setDebtor] = useState<DebtorSearchResult>(customer);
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
  const [phoneNumber, setPhoneNumber] = useState<string>(debtor.phoneNumber);
  const { statuses, statusObj, statusColorObj } = useAuth();
  const {
    playState,
    playingId,
    playAudioFile,
    pauseAudio,
    resumeAudio,
    stopAudio,
    downloadFile,
  } = useAudioPlayer();

  // const location = useLocation();
  const navigate = useNavigate();
  const accountId: string = customer?.recordNo;
  const [smsOpen, setSMSOpen] = useState(false);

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
  const safeDebtor = {
    ...debtor,
    daysLate: debtor.daysLate ?? debtor.daysOfLateDebt ?? 0,
    paymentDueDate:
      debtor.paymentDueDate ?? new Date().toISOString().split("T")[0],
  };

  // Edit mode state management
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedDebtor, setEditedDebtor] =
    useState<DebtorSearchResult>(safeDebtor);

  const handleFieldChange = (field: keyof DebtorSearchResult, value: any) => {
    setEditedDebtor((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Call Records State
  const [callRecords, setCallRecords] = useState<CallRecord[]>([]);
  const [callRecordsSearch, setCallRecordsSearch] = useState("");
  const [callRecordsFilter, setCallRecordsFilter] = useState<
    "all" | "completed" | "no-answer" | "failed"
  >("all");

  // Safety check for customer object
  if (!customer) {
    return null;
  }
  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "cash":
        return <Banknote className="h-4 w-4 text-green-600" />;
      case "bank_transfer":
        return <Building2 className="h-4 w-4 text-blue-600" />;
      case "card":
        return <CreditCard className="h-4 w-4 text-purple-600" />;
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            {t("label.completed")}
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            {t("label.pending")}
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive" className="bg-red-100 text-red-800">
            {t("message.dashboard_status_failed")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t("label.unknown")}</Badge>;
    }
  };

  const getCallStatusBadge = (status: string) => {
    
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            {t("label.completed")}
          </Badge>
        );
      case "no-answer":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            {t("label.no_answer")}
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive" className="bg-red-100 text-red-800">
            {t("message.dashboard_status_failed")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t("label.unknown")}</Badge>;
    }
  };
 
  const getPriorityBadge = (priority: string) => {
    
    switch (priority) {
      case "high":
        return (
          <Badge variant="destructive" className="bg-red-100 text-red-800">
            {t("label.high")}
          </Badge>
        );
      case "medium":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            {t("label.medium")}
          </Badge>
        );
      case "low":
        return (
          <Badge variant="outline" className="bg-green-100 text-green-800">
            {t("label.low")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t("label.normal")}</Badge>;
    }
  };

  // Data Fetching
  const fetchPaymentHistory = async () => {
    if (!customer.contractNo) return;

    setPaymentHistoryLoading(true);
    setPaymentHistoryError(null);

    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.PAYMENTS}?accountId=${debtor.recordNo}`,
      );
      if (response.success && response.data) {
        // Filter payments for this specific debtor account
        // const debtorPayments = response.data.filter(payment => {
        //     const contractMatch = payment.accountNumber === debtor.contractNo;
        //     const nameMatch = payment.debtorName.toLowerCase().includes(safeDebtor.name.toLowerCase()) ||
        //         safeDebtor.name.toLowerCase().includes(payment.debtorName.toLowerCase());
        //     return contractMatch || nameMatch;
        // });
        const sortedPayments = response.data.sort(
          (
            a: { paymentDate: string | number | Date },
            b: { paymentDate: string | number | Date },
          ) =>
            new Date(b.paymentDate).getTime() -
            new Date(a.paymentDate).getTime(),
        );

        setPaymentHistory(sortedPayments);
      } else {
        setPaymentHistoryError(
          response.error || "Failed to fetch payment history",
        );
      }
    } catch (error) {
      console.error("Error fetching payment history:", error);
      setPaymentHistoryError("Failed to load payment history");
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
        setDebtor(response.data);
      } else {
      }
    } catch (error) {
      console.error(" fetch error:", error);
    } finally {
    }
  };
const fetchCallRecords = async (page = 1) => {
  try {
    const response: ApiResponse = await apiClient.get(
      `${API_ENDPOINTS.CALL_RECORD}/account-logs?accountId=${customer.recordNo}&page=${page}&limit=${callRecordsMeta.limit}`
    );
    if (!response.success) {
      toast({
        title: t("message.something_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return;
    }

    setCallRecords(response.data.data || []);
    setCallRecordsMeta({
      total: response.data.meta.total,
      page: response.data.meta.page,
      limit: response.data.meta.limit,
      totalPages: response.data.meta.totalPages,
      statusCounts: response.data.meta.statusCounts,
    });
  } catch (error) {
    console.error("Error fetching call records:", error);
    toast({
      title: t("message.something_wrong"),
      description: t("message.failed_to_fetch_call_records"),
      variant: "destructive",
    });
  }
};


  // Effects
  useEffect(() => {
    if (isOpen && customer.recordNo) {
      fetchDebtor();
      fetchPaymentHistory();
      fetchCallRecords(1);
    }
  }, [isOpen, customer.recordNo]);

  // Filtered call records
  const filteredCallRecords = callRecords.filter((call) => {
    const matchesSearch =
      callRecordsSearch === "" ||
      call.phoneNumber.includes(callRecordsSearch) ||
      call.callerName.toLowerCase().includes(callRecordsSearch.toLowerCase()) ||
      (call.remark &&
        call.remark.toLowerCase().includes(callRecordsSearch.toLowerCase()));

    const matchesFilter =
      callRecordsFilter === "all" || call.status === callRecordsFilter;

    return matchesSearch && matchesFilter;
  });


  const getStatusBadge = (status?: "OVERDUE" | "CURRENT" | "CRITICAL") => {
    
    switch (status) {
      case "CRITICAL":
        return (
          <Badge variant="destructive" className="bg-red-600 text-white">
            {t("label.critical")}
          </Badge>
        );
      case "OVERDUE":
        return (
          <Badge variant="destructive" className="bg-red-500 text-white">
            {t("label.overdue")}
          </Badge>
        );
      case "CURRENT":
        return (
          <Badge variant="default" className="bg-green-500 text-white">
            {t("label.current")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t("label.unknown")}</Badge>;
    }
  };

  const getRiskBadge = (level: string) => {
    
    switch (level) {
      case "High":
        return (
          <Badge variant="destructive" className="bg-red-600 text-white">
            {t("label.high_risk")}
          </Badge>
        );
      case "Medium":
        return (
          <Badge variant="secondary" className="bg-yellow-500 text-white">
            {t("label.medium_risk")}
          </Badge>
        );
      case "Low":
        return (
          <Badge variant="default" className="bg-green-500 text-white">
            {t("label.low_risk")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t("label.unknown_risk")}</Badge>;
    }
  };

  const getInitials = (name: string) => {
    
    if (!name) return "N/A";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const handlePhoneCall = (phoneNo: string = "") => {
    if (phoneNo !== "") {
      setPhoneNumber(phoneNo);
    }
    setIsCallingDialogOpen(true);
  };

  const handleCallComplete = async (callData: {
    duration: number;
    remark: string;
    disposition: string;
    callRecord?: CallRecord | null;
  }) => {
    
    // Broadcast the call action
    setCallRecords((prev) =>
      callData.callRecord ? [callData.callRecord, ...prev] : prev,
    );

    broadcastUpdate("CALL_INITIATED", callData.callRecord);

    toast({
      title: t("message.call_completed"),
      description: `Call to ${customer.name || "customer"} completed successfully.`,
      duration: 3000,
    });

    setIsCallingDialogOpen(false);
    console.log("Call completed from Account Details:", callData.callRecord);
  };

  const handleSendEmail = () => {
    
    if (!customer.email) {
      toast({
        title: t("message.email_error"),
        description: t("message.no_email_address_available_for_this_customer"),
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    const emailData = {
      customerId: customer.recordNo,
      customerName: customer.name || "Unknown Customer",
      email: customer.email,
      contractNo: customer.contractNo || "N/A",
      pinfl: customer.pinfl || "N/A",
      debtAmount: totalDebtAmount || 0,
      status: customer.status,
      timestamp: new Date().toISOString(),
      source: "account_details_modal",
    };

    broadcastUpdate("EMAIL_INITIATED", emailData);

    toast({
      title: t("message.email_composer"),
      description: `Opening email to ${customer.name || "customer"}`,
      duration: 3000,
    });

    // Open email client
    window.open(
      `mailto:${customer.email}?subject=Account ${customer.contractNo || "N/A"} - Payment Reminder`,
      "_blank",
    );
    console.log("Email initiated from Account Details:", emailData);
  };

  const handleTabChange = async (activeTab: string) => {
    setActiveTab(activeTab);
    if (activeTab === "calls") {
      fetchCallRecords();
    }
  };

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
    console.log("add payment form");
  };
  const handleCancelPaymentForm = () => {
    setIsAddingPayment(false);
    setEditingPayment(null);
    resetPaymentForm();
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
        setPaymentHistory((prev) => [...prev, response.data]);
      }

      setIsAddingPayment(false);
      setEditingPayment(null);
      resetPaymentForm();
    } catch (error) {
      console.error("Error saving payment:", error);
      alert("Error saving payment. Please try again.");
    }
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
  const calculateAge = (birthDate: string | number | Date) => {
    const today = new Date();
    const birthDateObj = new Date(birthDate);

    let age = today.getFullYear() - birthDateObj.getFullYear();
    const month = today.getMonth() - birthDateObj.getMonth();

    if (month < 0 || (month === 0 && today.getDate() < birthDateObj.getDate())) {
      age--;
    }

    return age;
  };
  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose} data-dialog="account-detail" >
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto p-0 z-50 bg-transparent" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="text-center">

            </DialogTitle>
          </DialogHeader>
          <div className="p-6">
            {/* Header Section - Similar to DebtorDetails */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <Button variant="outline" onClick={onClose}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t("button.previous")}
                </Button>
                <div className="flex items-center space-x-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={customer?.avatarUrl || "N/a"}
                      alt={customer.name || "Customer"}
                    />
                    <AvatarFallback className="bg-blue-500 text-white text-lg">
                      {getInitials(customer.name || "Unknown")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-2xl font-bold">
                      {customer.name || "Unknown Customer"}
                    </h1>
                    <p className="text-gray-500">
                      {t("label.contract_no")} {customer.contractNo || "N/A"}
                    </p>
                
                  </div>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  {t("button.edit")}
                </Button>
                <Button
                  onClick={() => handlePhoneCall}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  {t("button.call")}
                </Button>
              </div>
            </div>

            {/* Status and Priority Cards - Similar to DebtorDetails */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("button.debt_amount")}</p>
                      <p className="text-lg font-semibold">
                        {formatCurrency(debtor.debtAmount)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                    <div className="flex-1">
                      <div>{t("label.status")}</div>
                      <Badge
                        style={{
                          background:
                            statusColorObj[
                            debtor?.status as keyof typeof statusColorObj
                            ] ?? "#000",
                        }}
                      >
                        {statusObj[debtor?.status as keyof typeof statusObj] ??
                          ""}
                      </Badge>
                      {/*{getStatusBadge(customer.status)}*/}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-purple-600" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("label.risk_level")}</p>
                      {getRiskBadge(riskInfo.level)}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("label.last_contact")}</p>
                      <p className="text-sm font-medium">{t("label.today")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs Section - Same as DebtorDetails */}
            <Tabs
              value={activeTab}
              onValueChange={(activeTab) => handleTabChange(activeTab)}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
                <TabsTrigger value="contact">{t("label.contact_information")}</TabsTrigger>
                <TabsTrigger value="history">{t("button.payment_history")}</TabsTrigger>
                <TabsTrigger value="calls">{t("label.call_log_title")}</TabsTrigger>
                <TabsTrigger value="notes">{t("label.customer_remarks")}</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">  
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Personal Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        {t("label.personal_information")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-500">
                            {t("label.full_name")}
                          </Label>
                          <p className="text-sm font-medium">
                            {customer.name || t("label.unknown")}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-500">
                            {t("label.pinfl")}
                          </Label>
                          <p className="text-sm font-medium">
                            {customer.pinfl || t("label.not_available")}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-500">
                            {t("label.contract_no")}
                          </Label>
                          <p className="text-sm font-medium">
                            {customer.contractNo || t("label.not_available")}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-500">
                            {t("label.date_of_birth")}
                          </Label>
                          <p className="text-sm font-medium">
                            {customer.dateOfBirth ? format(new Date(customer.dateOfBirth), "MMM dd, yyyy") : t("label.not_available")}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-500">
                            {t("label.age")}
                          </Label>
                          <p className="text-sm font-medium">
                            {customer.age ? customer.age : t("label.not_available")}
                          </p>
                          {/* <p className="text-sm font-medium">
                              {customer.dateOfBirth ? calculateAge(customer.dateOfBirth) : "N/A"}
                          </p> */}
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-500">
                            {t("label.risk_score")}
                          </Label>
                          <p className="text-sm font-medium">
                            {customer.riskScore || 0}/100
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Financial Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        {t("message.financial_summary")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-500">
                            {t("label.total_debt")}
                          </span>
                          <span className="text-lg font-bold text-red-600">
                            {formatCurrency(debtor.debtAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-500">
                            {t("label.status")}
                          </span>
                          {/*{getStatusBadge(customer.status)}*/}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-500">
                            {t("label.risk_level")}
                          </span>
                          {getRiskBadge(riskInfo.level)}
                        </div>
                        <div className="flex justify-between items-center">
  <span className="text-gray-500">
    Promise To Pay Date:
  </span>
  <span className="font-medium text-blue-600">
    {debtor.dateOfPayment
      ? format(new Date(debtor.dateOfPayment), "MMM dd, yyyy")
      : "No Promise"}
  </span>
</div>

                      </div>
                    </CardContent>
                  </Card>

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
                        <span className="text-gray-500">{t("label.record_no")}:</span>
                        <span className="font-medium">
                          {safeDebtor.recordNo}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.contract_no")}:</span>
                        <span className="font-medium">
                          {safeDebtor.contractNo}
                        </span>
                      </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.customer_id")}</span>
                        <span className="font-medium">{safeDebtor.customerId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.pinfl")}:</span>
                        <span className="font-medium">{safeDebtor.pinfl}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.client")}:</span>
                        <span className="font-medium">{safeDebtor.client}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.account_details_batch_no")}:</span>
                        <span className="font-medium">
                          {safeDebtor?.batchNo || t("label.not_available")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.account_details_product")}:</span>
                        <span className="font-medium">
                          {safeDebtor.product?.length || t("label.not_available")}
                        </span>
                      </div>
                      <Separator />
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.id")}:</span>
                        <span className="font-medium">{safeDebtor.cardNo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("message.total_amount")}:</span>
                        <span className="font-medium">
                          {safeDebtor.totalAmount
                            ? formatCurrency(safeDebtor.totalAmount)
                            : t("label.not_available")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t("label.account_details_last_paid_date")}:</span>
                        <span className="font-medium">
                          {safeDebtor.lastPaidDate
                            ? formatDate(safeDebtor.lastPaidDate)
                            : t("label.not_available")}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.days_late")}:</span>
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
                            placeholder={t("label.days_late")}
                            className="w-24"
                          />
                        ) : (
                          <span
                            className={`font-medium ${safeDebtor.daysLate > 60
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
                        <span className="text-gray-500">
                          {t("label.assigned_collector")}:
                        </span>
                        {isEditMode ? (
                          <Input
                            value={editedDebtor.assignedCollector}
                            onChange={(e) =>
                              handleFieldChange(
                                "assignedCollector",
                                e.target.value,
                              )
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
                        <span className="text-gray-500">{t("button.payment_history")}:</span>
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
                      <Separator />
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.last_contact")}:</span>
                        {isEditMode ? (
                          <Input
                            type="date"
                            value={editedDebtor.lastContactDate}
                            onChange={(e) =>
                              handleFieldChange(
                                "lastContactDate",
                                e.target.value,
                              )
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
                        <span className="text-gray-500">{t("label.next_follow_up")}:</span>
                        {isEditMode ? (
                          <Input
                            type="date"
                            value={editedDebtor.nextFollowUpDate}
                            onChange={(e) =>
                              handleFieldChange(
                                "nextFollowUpDate",
                                e.target.value,
                              )
                            }
                            className="w-40"
                          />
                        ) : (
                          <span className="font-medium">
                            {formatDate(safeDebtor.nextFollowUpDate)}
                          </span>
                        )}
                      </div>
                      <Separator />
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.date_of_contract")}:</span>
                        {isEditMode ? (
                          <Input
                            type="date"
                            value={editedDebtor.dateOfContract || ""}
                            onChange={(e) =>
                              handleFieldChange(
                                "dateOfContract",
                                e.target.value,
                              )
                            }
                            className="w-40"
                          />
                        ) : (
                          <span className="font-medium">
                            {safeDebtor.dateOfContract
                              ? formatDateTime(safeDebtor.dateOfContract)
                              : t("label.not_available")}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.account_details_date_of_upload")}:</span>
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
                              : t("label.not_available")}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.account_details_date_of_payment")}:</span>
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
                              : t("label.not_available")}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.account_details_overdue_debt")}:</span>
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
                            placeholder={t("label.overdue_debt_placeholder")}
                            className="w-40"
                          />
                        ) : (
                          <span className="font-medium">
                            {safeDebtor.overdueDebt
                              ? formatCurrency(safeDebtor.overdueDebt)
                              : t("label.not_available")}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500">{t("label.account_details_fees")}:</span>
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
                            placeholder={t("label.account_details_fees")}
                            className="w-40"
                          />
                        ) : (
                          <span className="font-medium">
                            {safeDebtor.fees
                              ? formatCurrency(safeDebtor.fees)
                              : t("label.not_available")}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <Card className="md:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 mr-2" />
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
                    <div className="space-y-3">
                      {debtor?.product &&
                        debtor.product.map((product) => (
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
                  </CardContent>
                </Card>
              </TabsContent>

              <TabContactNumber
                handlePhoneCall={handlePhoneCall}
                debtor={debtor}
              />

              <TabsContent value="history" className="space-y-4">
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
                          <p className="text-gray-600">
                            {t("label.loading_payment_history")}
                          </p>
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
                        <p>{t("label.no_payment_history_found_for_this_customer")}</p>
                        <p className="text-sm">
                          {t("label.this_customer_has_not_made_any_payments_yet")}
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
                                      (sum, payment) =>
                                        sum + Number(payment.amount),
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
                                  {/*{paymentHistory.length > 0 &&*/}
                                  {/*paymentHistory[0].remainingDebtAmount*/}
                                  {/*  ? formatCurrency(*/}
                                  {/*      paymentHistory[0].remainingDebtAmount,*/}
                                  {/*    )*/}
                                  {/*  : formatCurrency(totalDebtAmount)}*/}
                                  {debtor.debtAmount}
                                </p>
                              </div>
                              <AlertTriangle className="h-8 w-8 text-red-600" />
                            </div>
                          </Card>

                          <Card className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-gray-600">
                                  {t("label.payment_count")}
                                </p>
                                <p className="text-2xl font-bold text-purple-600">
                                  {paymentHistory.length}
                                </p>
                              </div>
                              <Clock className="h-8 w-8 text-purple-600" />
                            </div>
                          </Card>
                        </div>

                        {/* Payment History Table */}
                        <div className="border rounded-lg">
                          <Table>
                            <TableHeader>
                              <TableRow>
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
                                      {getPaymentMethodIcon(
                                        payment.paymentMethod,
                                      )}
                                      <span className="capitalize">
                                        {payment.paymentMethod.replace(
                                          "_",
                                          " ",
                                        )}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {getPaymentStatusBadge(payment.status.toLowerCase())}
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
                                          onClick={() =>
                                            handleEditPayment(payment)
                                          }
                                          className="h-8 w-8 p-0"
                                        >
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                      )}
                                      {permissions.includes(
                                        "delete_payment",
                                      ) && (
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
                        {t("label.call_log_title")}
                      </div>
                        {permissions.includes("make_calls") && (
                        <Button
                          onClick={() => handlePhoneCall}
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
                        <p>{t("label.no_call_records_found_for_this_customer")}</p>
                        <p className="text-sm">
                          {t("label.call_history_will_appear_here_after_making_calls")}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Call Summary */}
<div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
  <Card className="p-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">
          {t("label.total_calls")}
        </p>
        <p className="text-2xl font-bold text-blue-600">
          {callRecordsMeta.total}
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
          {callRecordsMeta.statusCounts.completed || 0}
        </p>
      </div>
      <Phone className="h-8 w-8 text-green-600" />
    </div>
  </Card>

  <Card className="p-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">
          {t("label.no_answer_calls")}
        </p>
        <p className="text-2xl font-bold text-yellow-600">
          {callRecordsMeta.statusCounts["no-answer"] || 0}
        </p>
      </div>
      <Phone className="h-8 w-8 text-yellow-600" />
    </div>
  </Card>

  <Card className="p-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">
          {t("label.failed_calls")}
        </p>
        <p className="text-2xl font-bold text-red-600">
          {callRecordsMeta.statusCounts.failed || 0}
        </p>
      </div>
      <Phone className="h-8 w-8 text-red-600" />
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
            callRecords.reduce((sum, call) => sum + call.duration, 0) / 60
          )}
          {t("message.m")}{" "}
          {callRecords.reduce((sum, call) => sum + call.duration, 0) % 60}
          {t("label.s")}
        </p>
      </div>
      <Clock className="h-8 w-8 text-purple-600" />
    </div>
  </Card>
</div>


                        {/* Call Records Filters and Search */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-4">
                          <div className="flex items-center gap-2 flex-1">
                            <Search className="h-4 w-4 text-gray-400" />
                            <Input
                              placeholder={t("label.search_calls_by_caller_remarks_or_phone_number")}
                              value={callRecordsSearch}
                              onChange={(e) =>
                                setCallRecordsSearch(e.target.value)
                              }
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-gray-400" />
                            <Select
                              value={callRecordsFilter}
                              onValueChange={(value: any) =>
                                setCallRecordsFilter(value)
                              }
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue placeholder={t("label.filter_status")} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">{t("label.all_calls")}</SelectItem>
                                <SelectItem value="completed">
                                  {t("label.completed")}
                                </SelectItem>
                                <SelectItem value="no-answer">
                                  {t("label.no_answer")}
                                </SelectItem>
                                <SelectItem value="failed">{t("message.dashboard_status_failed")}</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Call Records Table */}
                        <div className="border rounded-lg">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>{t("label.date_and_time")}</TableHead>
                                <TableHead>{t("label.phone_number")}</TableHead>
                                <TableHead>{t("message.type")}</TableHead>
                                <TableHead>{t("button.duration")}</TableHead>
                                <TableHead>{t("label.status")}</TableHead>
                                <TableHead>{t("label.disposition")}</TableHead>
                                <TableHead>{t("label.caller")}</TableHead>
                                <TableHead>{t("label.remarks")}</TableHead>
                                <TableHead>{t("label.recordings")}</TableHead>
                                <TableHead>{t("button.actions")}</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredCallRecords.length === 0 ? (
                                <TableRow>
                                  <TableCell
                                    colSpan={9}
                                    className="text-center py-8 text-gray-500"
                                  >
                                    {callRecordsSearch ||
                                      callRecordsFilter !== "all"
                                      ? "No call records match your search criteria."
                                      : "No call records found."}
                                  </TableCell>
                                </TableRow>
                              ) : (
                                filteredCallRecords.map((call) => (
                                  <TableRow
                                    key={call.id}
                                    className="hover:bg-gray-50"
                                  >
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
                                        <Phone className="h-4 w-4 text-gray-400" />
                                        <span className="font-mono">
                                          {call.phoneNumber}
                                        </span>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <Badge
                                        variant="outline"
                                        className="capitalize"
                                      >
                                        {call.callType}
                                      </Badge>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-gray-400" />
                                        {Math.floor(call.duration / 60)}{t("message.m")}{" "}
                                        {call.duration % 60}{t("label.s")}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      {getCallStatusBadge(call.status)}
                                    </TableCell>
                                    <TableCell>
                                      <Badge
                                        variant="secondary"
                                        className="capitalize"
                                      >
                                        {call.disposition?.replace("_", " ") ||
                                          "N/A"}
                                      </Badge>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-gray-400" />
                                        {call.agent}
                                      </div>
                                    </TableCell>
                                    <TableCell className="max-w-xs">
                                      <p
                                        className="text-sm truncate"
                                        title={call.remark}
                                      >
                                        {call.remark || "No remarks"}
                                      </p>
                                    </TableCell>
                                    <TableCell>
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
                                                  campaignId:
                                                    call?.campaignId || "",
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
                                                campaignId:
                                                  call?.campaignId || "",
                                                phoneNumber: call.phoneNumber,
                                              })
                                            }
                                          >
                                            <Download className="h-4 w-4" />
                                          </Button>
                                        </>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center space-x-2">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-8 w-8 p-0"
                                        >
                                          <Eye className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))
                              )}
                            </TableBody>
                          </Table>
                        </div>
                        <CompletePagination
  currentPage={callRecordsMeta.page}
  totalPages={callRecordsMeta.totalPages}
  total={callRecordsMeta.total}
  limit={callRecordsMeta.limit}
  paginate={(page) => fetchCallRecords(page)}
/>

                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabNotes accountId={accountId} />
            </Tabs>

            {/* Action Buttons Footer */}
            <div className="flex justify-between items-center pt-6 border-t mt-6">
              <div className="flex gap-2">
                <Button
                  onClick={() => handlePhoneCall}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  {t("button.call_customer")}
                </Button>
                {onSendSMS &&
                    <Button variant="outline"
                            onClick={onSendSMS}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      {t("button.send_sms")}
                    </Button>}


              </div>
              <Button data-dialog-close variant="secondary" onClick={onClose}>
                {t("button.close")}
              </Button>
            </div>
          </div>

          {/* Calling Dialog */}
          <CallingDialog
            isOpen={isCallingDialogOpen}
            onClose={() => setIsCallingDialogOpen(false)}
            onCallComplete={handleCallComplete}
            contactName={customer.name || "Unknown Customer"}
            phoneNumber={phoneNumber || "N/A"}
            accountId={customer.recordNo}
          />
        </DialogContent>
      </Dialog>

      {/*{*/}
      {/*  smsOpen &&*/}
      {/*  <SendSMSModal*/}
      {/*      isOpen={smsOpen}*/}

      {/*      onClose={() => setSMSOpen(false)}*/}
      {/*      recordNo={Number(customer.recordNo)}*/}
      {/*      debtorName={customer.name}*/}
      {/*      clientName={safeDebtor.client}*/}
      {/*      debtAmount={totalDebtAmount}*/}
      {/*      phoneNumber={customer.phoneNumber}*/}
      {/*  />}*/}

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
    </>
  );
};

export default AccountDetailsModal;

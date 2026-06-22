import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody, 
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Search,
  Filter,
  Download,
  User,
  CreditCard,
  X,
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  AlertCircle,
  RefreshCw,
  FileText,
  Eye,
  DollarSign
} from "lucide-react";
import { format } from "date-fns";
import { reportsService, PaymentHistoryData } from '@/services/reportsService';
import { ApiResponse } from "@/types/api";
import { toast } from "./ui/use-toast";
import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";
import { DEFAULT_CURRENCY } from "@/constants/common.ts";
import { UzsIcon } from "@/lib/UzsIcon .tsx";
import { CompletePagination } from "./ui/pagination";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useApp } from "@/contexts/AppContext";
import * as XLSX from "xlsx";

interface PaymentRecord extends PaymentHistoryData {
  account: any;
  debtorId?: string;
  reference?: string;
  notes?: string;
  clientId?: number;
  clientName?: string;
}
interface PaymentMethod {
  id: string;
  name: string;
  displayName: string;
  isActive: boolean;
  processingFee?: number;
  description?: string;
  icon?: string;
}
type StatusKey = "completed" | "pending" | "failed" | "refunded";

const PaymentHistory: React.FC = () => {
  const { clients } = useApp();
  const { t } = useLanguage();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');
  const [amountFilter, setAmountFilter] = useState<{ min: string; max: string }>({ min: '', max: '' });
  const [debtAmountFilter, setDebtAmountFilter] = useState<{ min: string; max: string }>({ min: '', max: '' });
  const [collectorFilter, setCollectorFilter] = useState<string>('all');
  const [selectedClientId, setSelectedClientId] = useState<string>('all');



  // Payment Method Management State
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    { id: '1', name: 'credit_card', displayName: 'Credit Card', isActive: true, processingFee: 2.9, description: 'Visa, MasterCard, American Express' },
    { id: '2', name: 'bank_transfer', displayName: 'Bank Transfer', isActive: true, processingFee: 1.0, description: 'ACH Bank Transfer' },
    { id: '3', name: 'cash', displayName: 'Cash', isActive: true, processingFee: 0, description: 'Cash payments' },
    { id: '4', name: 'check', displayName: 'Check', isActive: true, processingFee: 0.5, description: 'Personal or business checks' },
    { id: '5', name: 'online', displayName: 'Online Payment', isActive: true, processingFee: 2.5, description: 'Online payment portal' }
  ]);
  const [isMethodManagementOpen, setIsMethodManagementOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [methodForm, setMethodForm] = useState({
    displayName: '',
    processingFee: '',
    description: '',
    isActive: true
  });
  const [isAddingMethod, setIsAddingMethod] = useState(false);

  // Debtor Details Dialog State
  const [selectedDebtor, setSelectedDebtor] = useState<PaymentRecord | null>(null);
  const [isDebtorDetailsOpen, setIsDebtorDetailsOpen] = useState(false);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const response: ApiResponse = await apiClient.get(
          API_ENDPOINTS.PAYMENTS,
        );
        if (!response.success) {
          toast({
            title: t("message.something_wrong"),
            description: response.message,
            variant: "destructive",
          });
          return;
        }
        const mapped = response.data.map((p: any) => ({
          ...p,
          clientId: p.account?.client?.id ?? "",
          clientName: p.account?.client?.name ?? "",
        }));

        setPayments(mapped);
        console.log(response);
      } catch (err) {
        console.error('Error fetching payment history:', err);
        setError('Failed to fetch payment history');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const statusConfig: Record<StatusKey, { color: string; label: string }> = {
    completed: { color: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30", label: "Completed" },
    pending: { color: "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30", label: "Pending" },
    failed: { color: "bg-red-500/20 text-red-300 border border-red-500/30", label: "Failed" },
    refunded: { color: "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30", label: "Refunded" },
  };

  const getStatusBadge = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    const config = statusConfig[normalizedStatus as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge className={`${config.color} text-xs px-2 py-1`}>
        {config.label}
      </Badge>
    );
  };

  const getMethodIcon = (method: string) => {
    const normalizedMethod = method.toLowerCase().replace(/\s+/g, '_');
    const icons = {
      cash: DollarSign,
      card: CreditCard,
      credit_card: CreditCard,
      bank_transfer: CreditCard,
      check: CreditCard,
      online: CreditCard,
      default: CreditCard
    };
    const Icon = icons[normalizedMethod as keyof typeof icons] || icons.default;
    return <Icon className="h-4 w-4" />;
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.debtorId && payment.debtorId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (payment.reference && payment.reference.toLowerCase().includes(searchTerm.toLowerCase())) ||
      payment.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.debtorPhone && payment.debtorPhone.includes(searchTerm)) ||
      (payment.debtorEmail && payment.debtorEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (payment.transactionId && payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || payment.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesMethod = methodFilter === 'all' || payment.paymentMethod.toLowerCase().replace(/\s+/g, '_') === methodFilter;
    const matchesCollector = collectorFilter === 'all' || payment.collectorName === collectorFilter;

 const matchesClient =
  selectedClientId === 'all' ||
  String(payment.clientId) === String(selectedClientId);

    // Amount filter
    const matchesAmount = (!amountFilter.min || payment.amount >= parseFloat(amountFilter.min)) &&
      (!amountFilter.max || payment.amount <= parseFloat(amountFilter.max));

    // Debt amount filter
    const matchesDebtAmount = (!debtAmountFilter.min || (payment.originalDebtAmount && payment.originalDebtAmount >= parseFloat(debtAmountFilter.min))) &&
      (!debtAmountFilter.max || (payment.originalDebtAmount && payment.originalDebtAmount <= parseFloat(debtAmountFilter.max)));

    // Date range filter
    let matchesDateRange = true;
    if (dateRange !== 'all') {
      const paymentDate = new Date(payment.paymentDate);
      const today = new Date();
      const daysDiff = Math.floor((today.getTime() - paymentDate.getTime()) / (1000 * 60 * 60 * 24));

      switch (dateRange) {
        case 'today':
          matchesDateRange = daysDiff === 0;
          break;
        case 'week':
          matchesDateRange = daysDiff <= 7;
          break;
        case 'month':
          matchesDateRange = daysDiff <= 30;
          break;
        case 'quarter':
          matchesDateRange = daysDiff <= 90;
          break;
        default:
          matchesDateRange = true;
      }
    }

    return matchesSearch && matchesStatus && matchesMethod && matchesClient && matchesCollector &&
      matchesAmount && matchesDebtAmount && matchesDateRange;
  });

  const totalAmount = filteredPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);

  const completedPayments = filteredPayments.filter(p => p.status.toLowerCase() === 'completed');
  const completedAmount = completedPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const totalDebtAmount = filteredPayments.reduce((sum, payment) => sum + (Number(payment.originalDebtAmount) || 0), 0);
  const remainingDebtAmount = filteredPayments.reduce((sum, payment) => sum + (Number(payment.remainingDebtAmount) || 0), 0);

  // Get unique collectors for filter dropdown
  const uniqueCollectors = Array.from(new Set(payments.map(p => p.collectorName))).sort();

  const handleExport = () => {
    if (!filteredPayments || filteredPayments.length === 0) {
      alert("No data to export");
      return;
    }

    // Map filteredPayments → only required columns
    const reportData = filteredPayments.map((payment) => ({
      'ID': payment.id,
      'Debtor Name': payment.debtorName,
      'Phone': payment.debtorPhone || 'N/A',
      'Email': payment.debtorEmail || 'N/A',
      'Client': payment.clientName || 'N/A',
      'Contract Number': payment.account?.contractNumber || 'N/A',
      'Payment Amount (UZS)': payment.amount,
      'Original Debt (UZS)': payment.originalDebtAmount || 0,
      'Remaining Debt (UZS)': payment.remainingDebtAmount || 0,
      'Payment Date': payment.paymentDate ? formatDate(payment.paymentDate) : 'N/A',
      'Payment Method': payment.paymentMethod || 'N/A',
      'Status': payment.status || 'N/A',
      'Collector': payment.collectorName || 'N/A',
      'Transaction ID': payment.transactionId || 'N/A',
    }));

    // Create worksheet from JSON data
    const worksheet = XLSX.utils.json_to_sheet(reportData);

    // Create workbook and add worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Payment History");

    // Generate Excel file and trigger download
    XLSX.writeFile(workbook, "payment_history_filtered.xlsx");
  };




  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setMethodFilter('all');
    setSelectedClientId('all');
    setCollectorFilter('all');
    setDateRange('all');
    setAmountFilter({ min: '', max: '' });
    setDebtAmountFilter({ min: '', max: '' });
  };

  // Payment Method Management Functions
  const handleEditMethod = (method: PaymentMethod) => {
    setEditingMethod(method);
    setMethodForm({
      displayName: method.displayName,
      processingFee: method.processingFee?.toString() || '',
      description: method.description || '',
      isActive: method.isActive
    });
    setIsAddingMethod(false);
  };

  const handleAddMethod = () => {
    setEditingMethod(null);
    setMethodForm({
      displayName: '',
      processingFee: '',
      description: '',
      isActive: true
    });
    setIsAddingMethod(true);
  };

  const handleSaveMethod = () => {
    if (!methodForm.displayName.trim()) {
      alert('Please enter a display name for the payment method');
      return;
    }

    const processingFee = methodForm.processingFee ? parseFloat(methodForm.processingFee) : 0;
    if (isNaN(processingFee) || processingFee < 0) {
      alert('Please enter a valid processing fee (0 or greater)');
      return;
    }

    if (isAddingMethod) {
      // Add new method
      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        name: methodForm.displayName.toLowerCase().replace(/\s+/g, '_'),
        displayName: methodForm.displayName,
        isActive: methodForm.isActive,
        processingFee: processingFee,
        description: methodForm.description
      };
      setPaymentMethods(prev => [...prev, newMethod]);
    } else if (editingMethod) {
      // Update existing method
      setPaymentMethods(prev => prev.map(method =>
        method.id === editingMethod.id
          ? {
            ...method,
            displayName: methodForm.displayName,
            processingFee: processingFee,
            description: methodForm.description,
            isActive: methodForm.isActive
          }
          : method
      ));
    }

    // Reset form
    setEditingMethod(null);
    setIsAddingMethod(false);
    setMethodForm({
      displayName: '',
      processingFee: '',
      description: '',
      isActive: true
    });
  };

  const handleDeleteMethod = (methodId: string) => {
    if (confirm('Are you sure you want to delete this payment method?')) {
      setPaymentMethods(prev => prev.filter(method => method.id !== methodId));
    }
  };

  const handleToggleMethodStatus = (methodId: string) => {
    setPaymentMethods(prev => prev.map(method =>
      method.id === methodId
        ? { ...method, isActive: !method.isActive }
        : method
    ));
  };

  const handleCancelMethodEdit = () => {
    setEditingMethod(null);
    setIsAddingMethod(false);
    setMethodForm({
      displayName: '',
      processingFee: '',
      description: '',
      isActive: true
    });
  };

  // Debtor Details Functions
  const handleViewDebtorDetails = (payment: PaymentRecord) => {
    setSelectedDebtor(payment);
    setIsDebtorDetailsOpen(true);
  };

  const handleCloseDebtorDetails = () => {
    setSelectedDebtor(null);
    setIsDebtorDetailsOpen(false);
  };
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(5);

  //  PAGINATION LOGIC
  const totalPages = Math.ceil(filteredPayments.length / perPage);
  const paginatedPayments = filteredPayments.slice((page - 1) * perPage, page * perPage);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
    //window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePerPageChange = (value: string) => {
    setPerPage(Number(value));
    setPage(1);
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-xl rounded-lg p-8 border border-white/20">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-cyan-300/30 border-t-cyan-300 mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold text-white mb-2">{t("label.loading_payment_history")}</h3>
          <p className="text-white/70">{t("label.loading_payment_history") || "Please wait..."}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-white/10 backdrop-blur-xl border border-white/20">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-8 w-8 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{t("label.error_loading_data")}</h3>
              <p className="text-red-400 mb-4">{error}</p>
              <div className="space-y-2">
                <Button
                  variant="default"
                  className="w-full"
                  onClick={() => window.location.reload()}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t("button.label_try_again")}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.history.back()}
                >
                  {t("button.go_back")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-xl rounded-lg border border-white/20">
          <div className="px-6 py-4 border-b border-white/20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-semibold bg-gradient-to-r from-cyan-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
                  {t("button.payment_history") || "Payment History"}
                </h1>
                <p className="text-white/70 mt-1">
                  {t("label.payment_history_description") || "View and manage payment transactions"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  {t("button.refresh")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsMethodManagementOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Settings className="h-4 w-4" />
                  {t("button.settings_title")}
                </Button>
                <Button
                  onClick={handleExport}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  {t("button.export")}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 auto-rows-fr">




          <Card className="bg-white/10 backdrop-blur-xl border border-white/20 col-span-1 lg:col-span-2">
    <CardContent className="p-4 h-full flex flex-col justify-between">
      <p className="text-sm font-medium text-white/70 truncate">
                {t("label.total_payments") || "Total Payments"}
      </p>
      <div className="flex items-center justify-between mt-2">
        <div className="min-w-0 flex-1">
          <p className="text-xl font-semibold text-white truncate">
            {filteredPayments.length}
          </p>
        </div>
        <div className="flex-shrink-0 p-2 bg-purple-500/20 rounded-lg ml-2">
          <FileText className="h-5 w-5 text-purple-400" />
        </div>
      </div>
    </CardContent>
  </Card>



          <Card className="bg-white/10 backdrop-blur-xl border border-white/20 col-span-1 lg:col-span-2">
    <CardContent className="p-4 h-full flex flex-col justify-between">
      <p className="text-sm font-medium text-white/70 truncate">
        {t("message.total_amount") || "Total Amount"}
      </p>
      <div className="flex items-center justify-between mt-2">
        <div className="min-w-0 flex-1">
          <p className="text-xl font-semibold text-white truncate">
            {formatCurrency(Number(totalAmount))}
          </p>
        </div>
        <div className="flex-shrink-0 p-2 bg-purple-500/20 rounded-lg ml-2">
          <CreditCard className="h-5 w-5 text-purple-400" />
        </div>
      </div>
    </CardContent>
  </Card>

          <Card className="bg-white/10 backdrop-blur-xl border border-white/20 col-span-1 lg:col-span-2">
    <CardContent className="p-4 h-full flex flex-col justify-between">
      <p className="text-sm font-medium text-white/70 truncate">
        {t("label.completed_amount") || "Completed Amount"}
      </p>
      <div className="flex items-center justify-between mt-2">
        <div className="min-w-0 flex-1">
          <p className="text-xl font-semibold text-white truncate">
            {formatCurrency(Number(completedAmount))}
          </p>
        </div>
        <div className="flex-shrink-0 p-2 bg-purple-500/20 rounded-lg ml-2">
          <CreditCard className="h-5 w-5 text-purple-400" />
        </div>
      </div>
    </CardContent>
  </Card>

 <Card className="bg-white/10 backdrop-blur-xl border border-white/20 col-span-1 lg:col-span-2">
    <CardContent className="p-4 h-full flex flex-col justify-between">
      <p className="text-sm font-medium text-white/70 truncate">
        { t("label.total_debt_amount")}
      </p>
      <div className="flex items-center justify-between mt-2">
        <div className="min-w-0 flex-1">
         <p className={`$ text-xl font-semibold text-white`}>
                     {formatCurrency(Number(totalDebtAmount))}</p>
        </div>
        <div className="flex-shrink-0 p-2 bg-purple-500/20 rounded-lg ml-2">
          <CreditCard className="h-5 w-5 text-purple-400" />
        </div>
      </div>
    </CardContent>
  </Card>

          
<Card className="bg-white/10 backdrop-blur-xl border border-white/20 col-span-1 lg:col-span-2">
    <CardContent className="p-4 h-full flex flex-col justify-between">
      <p className="text-sm font-medium text-white/70 truncate">
        {t("label.remaining_debt")}
      </p>
      <div className="flex items-center justify-between mt-2">
        <div className="min-w-0 flex-1">
         <p className={`$ text-xl font-semibold text-white`}>
                     {formatCurrency(Number(remainingDebtAmount))}</p>
        </div>
        <div className="flex-shrink-0 p-2 bg-purple-500/20 rounded-lg ml-2">
          <CreditCard className="h-5 w-5 text-purple-400" />
        </div>
      </div>
    </CardContent>
  </Card>


        </div>

        {/* Filters */}
        <Card className="bg-white/10 backdrop-blur-xl border border-white/20">
          <CardHeader className="pb-4 border-b border-white/20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <Filter className="h-5 w-5 text-cyan-300" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-cyan-300">{t("label.filters")}</CardTitle>
                  <p className="text-white/70 text-sm">{t("label.filter_payment_records")}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-sm px-3 py-1">
                  <span className="font-medium text-primary">{filteredPayments.length}</span>
                  <span className="text-gray-500 mx-1">{t("label.of")}</span>
                  <span className="font-medium text-gray-700">{payments.length}</span>
                  <span className="text-gray-500 ml-1">{t("label.records")}</span>
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="search" className="text-sm font-medium text-white/80">
                  {t("label.search_records")}
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40" />
                  <Input
                    id="search"
                    placeholder={t("label.payment_history_search_placeholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-10 bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-medium text-white/80">
                  {t("label.payment_status")}
                </Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder={t("label.select_status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.label_all_statuses")}</SelectItem>
                    <SelectItem value="completed">{t("label.completed")}</SelectItem>
                    <SelectItem value="pending">{t("label.pending")}</SelectItem>
                    <SelectItem value="failed">{t("message.dashboard_status_failed")}</SelectItem>
                    <SelectItem value="refunded">{t("label.refunded")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="method" className="text-sm font-medium text-white/80">
                  {t("label.payment_method")}
                </Label>
                <Select value={methodFilter} onValueChange={setMethodFilter}>
                  <SelectTrigger id="method">
                    <SelectValue placeholder={t("label.calls_dialogs_calling_ptp_method_placeholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_methods")}</SelectItem>
                    <SelectItem value="cash">{t("label.cash")}</SelectItem>
                    <SelectItem value="card">{t("label.card")}</SelectItem>
                    <SelectItem value="bank_transfer">{t("label.bank_transfer")}</SelectItem>
                    <SelectItem value="check">{t("label.check")}</SelectItem>
                    <SelectItem value="online">{t("label.online")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="collector" className="text-sm font-medium text-white/80">
                  {t("label.assigned_collector")}
                </Label>
                <Select value={collectorFilter} onValueChange={setCollectorFilter}>
                  <SelectTrigger id="collector">
                    <SelectValue placeholder={t("label.select_collector")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_collectors")}</SelectItem>
                    {uniqueCollectors.map(collector => (
                      <SelectItem key={collector} value={collector}>
                        {collector}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
  <Label className="text-sm font-medium text-white/80">
    {t("label.client")}
  </Label>
  <Select
    value={selectedClientId}
    onValueChange={(value) => setSelectedClientId(value)}
  >
    <SelectTrigger id="filter-client">
      <SelectValue placeholder={t("label.select_client")} />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">
        {t("label.all_clients")}
      </SelectItem>

      {clients.length > 0 ? (
        clients.map((client) => (
          <SelectItem key={client.id} value={String(client.id)}>
            {client.clientName}
          </SelectItem>
        ))
      ) : (
        <SelectItem value="none" disabled>
          {t("label.no_clients_found")}
        </SelectItem>
      )}
    </SelectContent>
  </Select>
</div>

            </div>

            <Separator className="my-6 bg-white/20" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="dateRange" className="text-sm font-medium text-white/80">
                  {t("button.date_range")}
                </Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger id="dateRange">
                    <SelectValue placeholder={t("label.select_range")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_time")}</SelectItem>
                    <SelectItem value="today">{t("label.today")}</SelectItem>
                    <SelectItem value="week">{t("label.this_week")}</SelectItem>
                    <SelectItem value="month">{t("label.this_month")}</SelectItem>
                    <SelectItem value="quarter">{t("label.this_quarter")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-white/80">
                  {t("label.payment_amount_range")}
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder={t("label.min")}
                    type="number"
                    value={amountFilter.min}
                    onChange={(e) => setAmountFilter(prev => ({ ...prev, min: e.target.value }))}
                    className="flex-1 bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                  />
                  <span className="flex items-center text-white/60 text-sm">{t("label.to")}</span>
                  <Input
                    placeholder={t("label.max")}
                    type="number"
                    value={amountFilter.max}
                    onChange={(e) => setAmountFilter(prev => ({ ...prev, max: e.target.value }))}
                    className="flex-1 bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-white/80">
                  {t("label.debt_amount_range")}
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder={t("label.min")}
                    type="number"
                    value={debtAmountFilter.min}
                    onChange={(e) => setDebtAmountFilter(prev => ({ ...prev, min: e.target.value }))}
                    className="flex-1 bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                  />
                  <span className="flex items-center text-white/60 text-sm">{t("label.to_2uz")}</span>
                  <Input
                    placeholder={t("label.max")}
                    type="number"
                    value={debtAmountFilter.max}
                    onChange={(e) => setDebtAmountFilter(prev => ({ ...prev, max: e.target.value }))}
                    className="flex-1 bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 rounded-lg p-4">
              <div className="flex items-center gap-4">
                <div className="text-sm text-white/70">
                  {t("label.showing")} <span className="font-semibold text-white">{filteredPayments.length}</span> {t("label.of")} <span className="font-semibold text-white">{payments.length}</span> {t("label.payments")}
                </div>
                <Button
                  onClick={handleClearFilters}
                  variant="outline"
                  size="sm"
                >
                  <X className="h-4 w-4 mr-2" />
                  {t("button.clear_filters")}
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleExport}
                  variant="outline"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.export")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {t("button.view_report")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Table */}
        <Card className="bg-white/10 backdrop-blur-xl border border-white/20">
          <CardHeader className="pb-4 border-b border-white/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <FileText className="h-5 w-5 text-cyan-300" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-cyan-300">{t("label.payment_records")}</CardTitle>
                  <p className="text-sm text-white/70">{t("label.transaction_history_and_details")}</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-sm px-3 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {filteredPayments.length} {t("label.records")}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-white/20">
                    <TableHead className="font-medium text-white/80">ID</TableHead>
                    <TableHead className="font-medium text-white/80">Debtor Name</TableHead>
                    <TableHead className="font-medium text-white/80">Phone</TableHead>
                    <TableHead className="font-medium text-white/80">Email</TableHead>
                    <TableHead className="font-medium text-white/80">Client</TableHead>
                    <TableHead className="font-medium text-white/80">Contract Number</TableHead>
                    <TableHead className="font-medium text-white/80">Payment Amount (UZS)</TableHead>
                    <TableHead className="font-medium text-white/80">Original Debt (UZS)</TableHead>
                    <TableHead className="font-medium text-white/80">Remaining Debt (UZS)</TableHead>
                    <TableHead className="font-medium text-white/80">Payment Date</TableHead>
                    <TableHead className="font-medium text-white/80">Payment Method</TableHead>
                    <TableHead className="font-medium text-white/80">Status</TableHead>
                    <TableHead className="font-medium text-white/80">Collector</TableHead>
                    <TableHead className="font-medium text-white/80">Transaction ID</TableHead>
                    <TableHead className="font-medium text-white/80">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedPayments.map((payment, index) => (
                    <TableRow
                      key={payment.id}
                      className="border-b border-white/10 hover:bg-white/5"
                    >
                      <TableCell className="font-mono text-sm text-white/80">
                        {payment.id}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-white">{payment.debtorName}</p>
                      </TableCell>
                      <TableCell className="text-sm text-white/80">
                        {payment.debtorPhone || 'N/A'}
                      </TableCell>
                      <TableCell className="text-sm text-white/80">
                        {payment.debtorEmail || 'N/A'}
                      </TableCell>
                      <TableCell className="text-sm text-white/80">
                        {payment.clientName || 'N/A'}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-white/80">
                        {payment.account?.contractNumber || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-green-400">
                          {formatCurrency(Number(payment.amount))}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-white/80">
                          {payment.originalDebtAmount ? formatCurrency(Number(payment.originalDebtAmount)) : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-white/80">
                          {payment.remainingDebtAmount ? formatCurrency(Number(payment.remainingDebtAmount)) : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-white/80">
                          {payment.paymentDate ? formatDate(payment.paymentDate) : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="capitalize font-medium text-white/80 text-sm">
                          {payment.paymentMethod ? payment.paymentMethod.replace('_', ' ') : 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell>
                        <span className="font-medium text-white/80 text-sm">
                          {payment.collectorName || 'N/A'}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-white/60">
                        {payment.transactionId || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDebtorDetails(payment)}
                          className="h-8 w-8 p-0 bg-white/10 border-white/20 text-cyan-300 hover:bg-white/20"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredPayments.length === 0 && (
              <div className="text-center py-12 px-8">
                <div className="mx-auto w-16 h-16 bg-white/10 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="h-8 w-8 text-white/40" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{t("label.no_payment_records_found")}</h3>
                <p className="text-white/70 mb-4 max-w-md mx-auto">
                  {t("label.no_payments") || "No payments match your current filter criteria. Try adjusting your filters or clearing them to see all records."}
                </p>
                <div className="flex gap-2 justify-center">
                  <Button
                    onClick={handleClearFilters}
                    variant="outline"
                    size="sm"
                  >
                    <X className="h-4 w-4 mr-2" />
                    {t("button.clear_filters")}
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {t("button.refresh")}
                  </Button>
                </div>
              </div>
            )}
            <CompletePagination
              currentPage={page}
              totalPages={totalPages}
              paginate={handlePageChange}
            />
          </CardContent>
        </Card>

      {/* Debtor Details Dialog */}
      <Dialog open={isDebtorDetailsOpen} onOpenChange={setIsDebtorDetailsOpen}>
        <DialogContent className="sm:max-w-[600px] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border border-white/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-cyan-300">
              <User className="h-5 w-5" />
              {t("button.calls_mobile_debtor_details_label")}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {t("label.detailed_information_about_the_debtor_and_their_payment_hist")}
            </DialogDescription>
          </DialogHeader>

          {selectedDebtor && (
            <div className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-300 border-b border-white/20 pb-2">{t("label.personal_information")}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.full_name")}</Label>
                    <p className="text-white font-medium">{selectedDebtor.debtorName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.account_number")}</Label>
                    <p className="text-white/90 font-mono text-sm">{selectedDebtor.accountNumber}</p>
                  </div>
                  {selectedDebtor.debtorPhone && (
                    <div>
                      <Label className="text-sm font-medium text-white/80">{t("label.phone_number")}</Label>
                      <p className="text-white">{selectedDebtor.debtorPhone}</p>
                    </div>
                  )}
                  {selectedDebtor.debtorEmail && (
                    <div>
                      <Label className="text-sm font-medium text-white/80">{t("label.email_address")}</Label>
                      <p className="text-white">{selectedDebtor.debtorEmail}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-300 border-b border-white/20 pb-2">{t("label.payment_information")}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.payment_amount")}</Label>
                    <p className="text-green-400 font-semibold text-lg">{formatCurrency(Number(selectedDebtor.amount))}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.payment_method")}</Label>
                    <p className="text-white capitalize">{selectedDebtor.paymentMethod.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.payment_date")}</Label>
                    <p className="text-white">{format(new Date(selectedDebtor.paymentDate), 'MMM dd, yyyy HH:mm')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.status")}</Label>
                    <div className="mt-1">
                      {getStatusBadge(selectedDebtor.status)}
                    </div>
                  </div>
                  {selectedDebtor.transactionId && (
                    <div className="md:col-span-2">
                      <Label className="text-sm font-medium text-white/80">{t("label.transaction_id")}</Label>
                      <p className="text-white/90 font-mono text-sm">{selectedDebtor.transactionId}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Debt Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-300 border-b border-white/20 pb-2">{t("label.debt_info")}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedDebtor.originalDebtAmount && (
                    <div>
                      <Label className="text-sm font-medium text-white/80">{t("label.original_debt_amount")}</Label>
                      <p className="text-white font-semibold">{formatCurrency(Number(selectedDebtor.originalDebtAmount))}</p>
                    </div>
                  )}
                  {selectedDebtor.remainingDebtAmount && (
                    <div>
                      <Label className="text-sm font-medium text-white/80">
                        {t("label.remaining_debt_amount")}
                      </Label>
                      <p className="text-white font-semibold">{formatCurrency(Number(selectedDebtor.remainingDebtAmount))}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-sm font-medium text-white/80">{t("label.assigned_collector")}</Label>
                    <p className="text-white">{selectedDebtor.collectorName}</p>
                  </div>
                </div>
              </div>

              {/* Additional Notes */}
              {selectedDebtor.notes && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-cyan-300 border-b border-white/20 pb-2">{t("label.notes")}</h3>
                  <p className="text-white/90 bg-white/5 p-3 rounded-lg border border-white/10">{selectedDebtor.notes}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDebtorDetails}>
              {t("button.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Method Management Dialog */}
      <Dialog open={isMethodManagementOpen} onOpenChange={setIsMethodManagementOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border border-white/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-cyan-300">
              <Settings className="h-5 w-5" />
              {t("label.payment_method_management")}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {t("label.manage_available_payment_methods_their_processing_fees_and_s")}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="methods" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/10 border-b border-white/20">
              <TabsTrigger value="methods" className="text-white/80 data-[state=active]:text-cyan-300">{t("label.payment_methods")}</TabsTrigger>
              <TabsTrigger value="add-edit" className="text-white/80 data-[state=active]:text-cyan-300">
                {isAddingMethod ? 'Add Method' : editingMethod ? 'Edit Method' : 'Add/Edit'}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="methods" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-cyan-300">{t("label.current_payment_methods")}</h3>
                <Button onClick={handleAddMethod} size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.add_method")}
                </Button>
              </div>

              <div className="space-y-2">
                {paymentMethods.map((method) => (
                  <Card key={method.id} className={`p-4 bg-white/10 backdrop-blur-xl border border-white/20 ${!method.isActive ? 'opacity-60' : ''}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-white">{method.displayName}</h4>
                          <Badge variant={method.isActive ? "default" : "secondary"} className={method.isActive ? 'bg-emerald-600 text-white' : 'bg-white/20 text-white/80'}>
                            {method.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-white/70 mb-1">
                          {t("label.processing_fee")} {method.processingFee}%
                        </p>
                        {method.description && (
                          <p className="text-sm text-white/60">{method.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditMethod(method)}
                          className="bg-white/10 border-white/20 text-cyan-300 hover:bg-white/20"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleMethodStatus(method.id)}
                          className={`bg-white/10 border-white/20 ${method.isActive ? 'text-orange-400' : 'text-green-400'} hover:bg-white/20`}
                        >
                          {method.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteMethod(method.id)}
                          className="bg-white/10 border-white/20 text-red-400 hover:bg-white/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

              <TabsContent value="add-edit" className="space-y-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-cyan-300">
                    {isAddingMethod ? 'Add New Payment Method' : editingMethod ? 'Edit Payment Method' : 'Select a method to edit or add a new one'}
                  </h3>

                {(isAddingMethod || editingMethod) && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="displayName" className="text-white/80">{t("label.display_name")}</Label>
                      <Input
                        id="displayName"
                        value={methodForm.displayName}
                        onChange={(e) => setMethodForm(prev => ({ ...prev, displayName: e.target.value }))}
                        placeholder={t("label.e_g_credit_card_paypal_etc")}
                        className="bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>

                    <div>
                      <Label htmlFor="processingFee" className="text-white/80">{t("label.processing_fee")}</Label>
                      <Input
                        id="processingFee"
                        type="number"
                        step="0.1"
                        min="0"
                        value={methodForm.processingFee}
                        onChange={(e) => setMethodForm(prev => ({ ...prev, processingFee: e.target.value }))}
                        placeholder={t("label.e_g_2_9")}
                        className="bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description" className="text-white/80">{t("label.description")}</Label>
                      <Input
                        id="description"
                        value={methodForm.description}
                        onChange={(e) => setMethodForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder={t("label.brief_description_of_the_payment_method")}
                        className="bg-white/5 border border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={methodForm.isActive}
                        onChange={(e) => setMethodForm(prev => ({ ...prev, isActive: e.target.checked }))}
                        className="rounded bg-white/10 border-white/20"
                      />
                      <Label htmlFor="isActive" className="text-white/80">{t("label.active_available_for_use")}</Label>
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={handleSaveMethod} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                        <Save className="h-4 w-4 mr-2" />
                        {isAddingMethod ? 'Add Method' : 'Save Changes'}
                      </Button>
                      <Button variant="outline" onClick={handleCancelMethodEdit} className="bg-white/10 border-white/20 text-white/80 hover:bg-white/20">
                        {t("button.cancel")}
                      </Button>
                    </div>
                  </div>
                )}

                {!isAddingMethod && !editingMethod && (
                  <div className="text-center py-8 text-white/50">
                    <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t("label.select_add_method_to_create_a_new_payment_method_or_click_ed")}</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMethodManagementOpen(false)}>
              {t("button.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
};

export default PaymentHistory;

import { useApp } from "@/contexts/AppContext";
import * as XLSX from "xlsx";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { useLanguage } from "@/contexts/LanguageContext.tsx";
import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import { formatDate } from "@/lib/utils.ts";
import { caseService } from "@/services/caseService.ts";
import { format } from "date-fns";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Edit,
  Phone,
  Plus,
  Save,
  Search,
  Target,
  TrendingUp,
  Users,
  X,
  XCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  SelectedCustomerType,
  usePromiseToPay,
} from "../contexts/PromiseToPayContext";
import CallingDialog from "./CallingDialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useToast } from "./ui/use-toast";

interface StaffMember {
  id: string;
  name: string;
  // role: string;
  // maxCapacity: number;
}

export interface PromiseFormData {
  accountId: number;
  phoneNumber: string;
  amount: number;
  promiseDate: string;
  paymentMethodId: number;
  agentId: number;
  remark?: string;
  createdAt?: string;
  status?: "pending" | "fulfilled" | "broken" | "escalated";
}

const StaffWorkloadManager: React.FC = () => {
  const {
    promises,
    addPromise,
    updatePromise,
    getPromisesByStaff,
    getPromiseStats,
    getTodaysFollowUps,
    getOverduePromises,
  } = usePromiseToPay();
  const { toast } = useToast();
  const { t } = useLanguage();

  // State management
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedStaff, setSelectedStaff] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [staffFilter, setStaffFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "promiseDate" | "amount" | "escalationLevel"
  >("promiseDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [selectedPromise, setSelectedPromise] = useState<any>(null);
  const [showPromiseForm, setShowPromiseForm] = useState(false);
  const [showCallingDialog, setShowCallingDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectedCustomerType>({
      fullName: "dummy",
      phone1: "123456789",
      id: "0",
      email: "demmy@gmail.com",
    });
  const [filteredPromises, setFilteredPromises] = useState(promises);
  const [editingAmount, setEditingAmount] = useState<string | null>(null);
  const [editAmountValue, setEditAmountValue] = useState<string>("");
  const { agents: staffMembers } = useApp();

  // Form state

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [agentFilter, setAgentFilter] = useState("");
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");

  const exportToExcel = () => {
    if (filteredPromises.length === 0) return;
    const data = filteredPromises.map((p) => ({
      Customer: p.customerName,
      Phone: p.phoneNumber,
      Status: p.status,
      Amount: p.amount,
      PromiseDate: new Date(p.promiseDate).toLocaleDateString(),
      DaysUntilOverdue:
        getDaysPromise(p.promiseDate) === 0
          ? "Not overdue"
          : getDaysPromise(p.promiseDate),
      AssignedStaff: p.assignedStaff.replace("_", " "),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Promise Report");
    XLSX.writeFile(workbook, "Promise_To_Pay_Report.xlsx");
  };
  const getDaysPromise = (promiseDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(promiseDate);
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = today.getTime() - dueDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    // If not overdue, return 0
    return diffDays > 0 ? diffDays : 0;
  };

  const [formData, setFormData] = useState<PromiseFormData>({
    accountId: 0,
    phoneNumber: "",
    amount: 0,
    promiseDate: "",
    paymentMethodId: 1,
    agentId: 0,
    remark: "",
  });
  

  // Get stats and filtered data
  const stats = getPromiseStats();
  const todaysFollowUps = getTodaysFollowUps();
  const overduePromises = getOverduePromises();

  // Filter and sort promises (unified filter for Promises tab, Reports tab, and Excel export)
  useEffect(() => {
    let filtered = promises.filter((promise) => {
      const promiseDate = new Date(promise.promiseDate);
      const matchesSearch =
        !searchTerm ||
        (promise.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ??
          false) ||
        (promise.phoneNumber?.includes(searchTerm) ?? false);
      const matchesStatus =
        statusFilter === "all" || !statusFilter
          ? true
          : promise.status === statusFilter;
      const matchesStaff =
        staffFilter === "all" || !staffFilter
          ? true
          : promise.assignedStaff === staffFilter;
      const matchesAgent =
        agentFilter === "all" || !agentFilter
          ? true
          : promise.assignedStaff === agentFilter;
      const matchesStartDateTime =
        !startDateTime || promiseDate >= new Date(startDateTime);
      const matchesEndDateTime =
        !endDateTime || promiseDate <= new Date(endDateTime);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStaff &&
        matchesAgent &&
        matchesStartDateTime &&
        matchesEndDateTime
      );
    });

    // Sort promises
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case "amount":
          aValue = a.amount;
          bValue = b.amount;
          break;
        case "escalationLevel":
          aValue = a.escalationLevel;
          bValue = b.escalationLevel;
          break;
        case "promiseDate":
        default:
          aValue = new Date(a.promiseDate).getTime();
          bValue = new Date(b.promiseDate).getTime();
          break;
      }

      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    });

    setFilteredPromises(filtered);
  }, [
    promises,
    searchTerm,
    statusFilter,
    staffFilter,
    agentFilter,
    startDateTime,
    endDateTime,
    sortBy,
    sortOrder,
  ]);

  const getStaffWorkload = (staffId: string) => {
    const staffPromises = getPromisesByStaff(staffId);
    const pending = staffPromises.filter((p) => p.status === "pending").length;
    const overdue = staffPromises.filter(
      (p) => p.status === "pending" && new Date(p.promiseDate) < new Date(),
    ).length;
    const totalAmount = staffPromises.reduce(
      (sum, p) => sum + Number(p.amount),
      0,
    );
    const capacity = staffPromises.length || 50;
    const utilization = Math.round((pending / capacity) * 100);

    return {
      total: staffPromises.length,
      pending,
      overdue,
      totalAmount,
      capacity,
      utilization: Math.min(utilization, 100),
    };
  };

  // Utility functions
  const formatCurrency = (amount: number) => {

    return new Intl.NumberFormat("uz-UZ", {
      style: "currency",
      currency: "UZS",
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "fulfilled":
        return "bg-green-100 text-green-800 border-green-200";
      case "broken":
        return "bg-red-100 text-red-800 border-red-200";
      case "escalated":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getEscalationColor = (level: number) => {
    switch (level) {
      case 1:
        return "text-green-600";
      case 2:
        return "text-yellow-600";
      case 3:
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const isOverdue = (promiseDate: string) => {
    const today = format(new Date(), "yyyy-MM-dd");

    const date = format(new Date(promiseDate), "yyyy-MM-dd");
    console.log(date, today);
    return date < today;
  };

  const getDaysUntilPromise = (promiseDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0);
    const promise = new Date(promiseDate);
    promise.setHours(0, 0, 0);
    const diffTime = promise.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleReassignPromise = (promiseId: string, newStaffId: string) => {

    const newStaff = staffMembers.find((s) => s.id === newStaffId);
    if (newStaff) {
      updatePromise(promiseId, { assignedStaff: newStaff.name });
      toast({
        title: t("message.promise_reassigned"),
        description: t("message.promise_reassigned_to").replace("{name}", newStaff.name),
      });
    }
  };

  // Event handlers
  const handleCallCustomer = (customer: SelectedCustomerType) => {
    console.log(customer);
    setSelectedCustomer(customer);
    setShowCallingDialog(true);
  };

  const handleUpdateStatus = async (
    id: string,
    status: "fulfilled" | "broken" | "escalated",
  ) => {

    try {
      console.log("handleUpdateStatus called with:", { id, status });
      if (status === "escalated") {
        // Get the promise data
        const promise = promises.find((p) => p.id === id);
        console.log("Found promise:", promise);
        if (!promise) throw new Error("Promise not found");

        // Create a case from the promise
        await caseService.escalateFromPromise({
          accountId: parseInt(promise.customer.id),
          agentId: user?.id ? parseInt(user.id) : 0,
          amount: promise.amount,
          notes: promise.remark,
          lastPaymentDate: new Date(promise.promiseDate),
        });

        // Update promise status
        updatePromise(id, { status });

        toast({
          title: t("message.promise_escalated"),
          description: t("message.calls_dialogs_calling_toast_case_success_title"),
        });
      } else {
        // For non-escalation status updates
        updatePromise(id, { status });
        toast({
          title: t("message.status_updated"),
          description: t("message.status_updated_to").replace("{status}", status),
        });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: t("message.error"),
        description: t("message.failed_to_update"),
        variant: "destructive",
      });
    }
  };

  const handleEditAmount = (promiseId: string, currentAmount: number) => {
    setEditingAmount(promiseId);
    setEditAmountValue(currentAmount.toString());
  };

  const handleSaveAmount = (promiseId: string) => {

    const newAmount = parseFloat(editAmountValue);
    if (isNaN(newAmount) || newAmount <= 0) {
      toast({
        title: t("message.error"),
        description: t("message.enter_valid_amount"),
        variant: "destructive",
      });
      return;
    }

    updatePromise(promiseId, { amount: newAmount });
    toast({
      title: t("message.amount_updated"),
      description: `Promise amount updated to ${formatCurrency(newAmount)}`,
    });

    setEditingAmount(null);
    setEditAmountValue("");
  };

  const handleCancelEditAmount = () => {
    setEditingAmount(null);
    setEditAmountValue("");
  };

  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: CallRecord["disposition"];
  }) => {
    if (callData.disposition != "other") {
    }
    const now = new Date();
    const startTime = new Date(now.getTime() - callData.duration * 1000);

    const newCallRecord: CallRecord = {
      id: `call_${Date.now()}`,
      phoneNumber: selectedCustomer?.phone1,
      callType: "outbound",
      startTime: startTime.toLocaleString(),
      endTime: now.toLocaleString(),
      duration: callData.duration,
      status: "completed",
      callerName: "Current User", // In real app, get from auth context
      agent: user?.name ? ` (${user?.name})` : "",
      remark: callData.remark,
      disposition: callData.disposition,
    };

    // setCallRecords(prev => [newCallRecord, ...prev]);
    setShowCallingDialog(false);
  };

  // const handleFormSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //
  //   if ( !formData.phoneNumber || !formData.amount || !formData.promiseDate) {
  //     toast({
  //       title: "Error",
  //       description: "Please fill in all required fields",
  //       variant: "destructive",
  //     });
  //     return;
  //   }
  //
  //   const promiseDate = new Date(formData.promiseDate);
  //   const followUpDate = new Date(promiseDate);
  //   followUpDate.setDate(followUpDate.getDate() + 1);
  //
  //   setFormData({
  //     customerName: '',
  //     phoneNumber: '',
  //     amount: '',
  //     promiseDate: '',
  //     paymentMethod: 'bank_transfer',
  //     assignedStaff: 'current_user',
  //     remark: ''
  //   });
  //   setShowPromiseForm(false);
  // };

  // const addTestPromise = () => {
  //   const testPromises = [
  //     {
  //       customerName: 'John Smith',
  //       phoneNumber: '+1-555-0123',
  //       amount: 1500.00,
  //       promiseDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  //       paymentMethod: 'bank_transfer',
  //       assignedStaff: 'current_user',
  //       followUpDates: [new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]],
  //       escalationLevel: 1,
  //       status: 'pending' as const,
  //       remark: 'Customer agreed to pay full amount via bank transfer',
  //       nextFollowUp: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  //     },
  //     {
  //       customerName: 'Sarah Johnson',
  //       phoneNumber: '+1-555-0456',
  //       amount: 750.50,
  //       promiseDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  //       paymentMethod: 'credit_card',
  //       assignedStaff: 'team_lead',
  //       followUpDates: [new Date().toISOString().split('T')[0]],
  //       escalationLevel: 2,
  //       status: 'pending' as const,
  //       remark: 'Customer missed first promise date, needs follow-up',
  //       nextFollowUp: new Date().toISOString().split('T')[0]
  //     }
  //   ];
  //
  //   const randomPromise = testPromises[Math.floor(Math.random() * testPromises.length)];
  //   addPromise(randomPromise);
  //
  //   toast({
  //     title: "Test Promise Added",
  //     description: `Added promise for ${randomPromise.customerName} - ${formatCurrency(randomPromise.amount)}`,
  //   });
  // };

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return "text-red-600 bg-red-50";
    if (utilization >= 70) return "text-yellow-600 bg-yellow-50";
    return "text-green-600 bg-green-50";
  };

  const workloadFilteredPromises =
    selectedStaff === "all" ? promises : getPromisesByStaff(selectedStaff);

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <DollarSign className="h-8 w-8 text-blue-600" />
              {t("label.staff_title")}
            </h1>
            <p className="text-gray-600 mt-1">
              {t("label.staff_subtitle")}
            </p>
          </div>
          {/*<div className="flex gap-3">*/}
          {/*  <Button onClick={addTestPromise} variant="outline" size="sm">*/}
          {/*    <Plus className="h-4 w-4 mr-2" />*/}
          {/*    Add Test Data*/}
          {/*  </Button>*/}
          {/*  <Dialog open={showPromiseForm} onOpenChange={setShowPromiseForm}>*/}
          {/*    <DialogTrigger asChild>*/}
          {/*      <Button>*/}
          {/*        <Plus className="h-4 w-4 mr-2" />*/}
          {/*        New Promise*/}
          {/*      </Button>*/}
          {/*    </DialogTrigger>*/}
          {/*    <DialogContent className="max-w-md">*/}
          {/*      <DialogHeader>*/}
          {/*        <DialogTitle>Create New Promise</DialogTitle>*/}
          {/*        <DialogDescription>*/}
          {/*          Add a new payment promise to track*/}
          {/*        </DialogDescription>*/}
          {/*      </DialogHeader>*/}
          {/*      <form onSubmit={handleFormSubmit} className="space-y-4">*/}
          {/*        <div>*/}
          {/*          <Label htmlFor="customerName">Customer Name *</Label>*/}
          {/*          <Input*/}
          {/*            id="customerName"*/}
          {/*            value={formData.customerName}*/}
          {/*            onChange={(e) => setFormData({...formData, customerName: e.target.value})}*/}
          {/*            required*/}
          {/*          />*/}
          {/*        </div>*/}
          {/*        <div>*/}
          {/*          <Label htmlFor="phoneNumber">Phone Number *</Label>*/}
          {/*          <Input*/}
          {/*            id="phoneNumber"*/}
          {/*            value={formData.phoneNumber}*/}
          {/*            onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}*/}
          {/*            required*/}
          {/*          />*/}
          {/*        </div>*/}
          {/*        <div>*/}
          {/*          <Label htmlFor="amount">Amount *</Label>*/}
          {/*          <Input*/}
          {/*            id="amount"*/}
          {/*            type="number"*/}
          {/*            step="0.01"*/}
          {/*            value={formData.amount}*/}
          {/*            onChange={(e) => setFormData({...formData, amount: e.target.value})}*/}
          {/*            required*/}
          {/*          />*/}
          {/*        </div>*/}
          {/*        <div>*/}
          {/*          <Label htmlFor="promiseDate">Promise Date *</Label>*/}
          {/*          <Input*/}
          {/*            id="promiseDate"*/}
          {/*            type="date"*/}
          {/*            value={formData.promiseDate}*/}
          {/*            onChange={(e) => setFormData({...formData, promiseDate: e.target.value})}*/}
          {/*            required*/}
          {/*          />*/}
          {/*        </div>*/}
          {/*        <div>*/}
          {/*          <Label htmlFor="paymentMethod">Payment Method</Label>*/}
          {/*          <Select value={formData.paymentMethod} onValueChange={(value) => setFormData({...formData, paymentMethod: value})}>*/}
          {/*            <SelectTrigger>*/}
          {/*              <SelectValue />*/}
          {/*            </SelectTrigger>*/}
          {/*            <SelectContent>*/}
          {/*              <SelectItem value="bank_transfer">Bank Transfer</SelectItem>*/}
          {/*              <SelectItem value="credit_card">Credit Card</SelectItem>*/}
          {/*              <SelectItem value="online_payment">Online Payment</SelectItem>*/}
          {/*              <SelectItem value="cash">Cash</SelectItem>*/}
          {/*            </SelectContent>*/}
          {/*          </Select>*/}
          {/*        </div>*/}
          {/*        <div>*/}
          {/*          <Label htmlFor="remark">Remark</Label>*/}
          {/*          <Textarea*/}
          {/*            id="remark"*/}
          {/*            value={formData.remark}*/}
          {/*            onChange={(e) => setFormData({...formData, remark: e.target.value})}*/}
          {/*            rows={3}*/}
          {/*          />*/}
          {/*        </div>*/}
          {/*        <div className="flex gap-2 pt-4">*/}
          {/*          <Button type="submit" className="flex-1">Create Promise</Button>*/}
          {/*          <Button type="button" variant="outline" onClick={() => setShowPromiseForm(false)}>*/}
          {/*            Cancel*/}
          {/*          </Button>*/}
          {/*        </div>*/}
          {/*      </form>*/}
          {/*    </DialogContent>*/}
          {/*  </Dialog>*/}
          {/*</div>*/}
        </div>

        {/* Main Dashboard */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              {t("button.overview")}
            </TabsTrigger>
            <TabsTrigger value="workload" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              {t("button.staff_workload")}
            </TabsTrigger>
            <TabsTrigger value="promises" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              {t("label.staff_tabs_promises")}
            </TabsTrigger>
            <TabsTrigger value="followups" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {t("label.followups")}
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              {t("label.reports")}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">
                        {t("label.total_promises")}
                      </p>
                      <p className="text-3xl font-bold text-blue-800">
                        {stats.total}
                      </p>
                    </div>
                    <DollarSign className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">
                        {t("label.pending")}
                      </p>
                      <p className="text-3xl font-bold text-yellow-800">
                        {stats.pending}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600">
                        {t("button.hard_collection_filters_date_overdue")}
                      </p>
                      <p className="text-3xl font-bold text-red-800">
                        {stats.overdue}
                      </p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">
                        {t("label.total_value")}
                      </p>
                      <p className="text-2xl font-bold text-green-800">
                        {formatCurrency(stats.totalAmount)}
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Today's Follow-ups */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-orange-600" />
                    {t("label.todays_followups")} ({todaysFollowUps.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {todaysFollowUps.length > 0 ? (
                    <div className="space-y-3">
                      {todaysFollowUps.slice(0, 5).map((promise) => (
                        <div
                          key={promise.id}
                          className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">
                              {promise.customerName}
                            </p>
                            <div className="text-xs text-gray-600">
                              {editingAmount === promise.id ? (
                                <div className="flex items-center gap-1">
                                  <Input
                                    type="number"
                                    value={editAmountValue}
                                    onChange={(e) =>
                                      setEditAmountValue(e.target.value)
                                    }
                                    className="w-16 h-5 text-xs"
                                    step="0.01"
                                    min="0"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleSaveAmount(promise.id)}
                                    className="h-5 w-5 p-0"
                                  >
                                    <Save className="h-2 w-2" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleCancelEditAmount}
                                    className="h-5 w-5 p-0"
                                  >
                                    <X className="h-2 w-2" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1">
                                  <span>{formatCurrency(promise.amount)}</span>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      handleEditAmount(
                                        promise.id,
                                        promise.amount,
                                      )
                                    }
                                    className="h-4 w-4 p-0 opacity-60 hover:opacity-100"
                                  >
                                    <Edit className="h-2 w-2" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleCallCustomer(promise.customer)
                              }
                            >
                              <Phone className="h-3 w-3 mr-1" />
                              {t("button.call")}
                            </Button>
                            {/*<Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() => handleUpdateStatus(promise.id, 'fulfilled')}
                            >
                              <CheckCircle className="h-3 w-3" />
                            </Button>*/}
                          </div>
                        </div>
                      ))}
                      {todaysFollowUps.length > 5 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{todaysFollowUps.length - 5} {t("label.more_follow_ups")}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
                      <p className="text-sm text-gray-600">
                        {t("label.no_follow_ups_scheduled_for_today")}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Overdue Promises */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    {t("label.overdue_promises")} ({overduePromises.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {overduePromises.length > 0 ? (
                    <div className="space-y-3">
                      {overduePromises.slice(0, 5).map((promise) => (
                        <div
                          key={promise.id}
                          className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">
                              {promise.customerName}
                            </p>
                            <div className="text-xs text-red-600 flex items-center gap-1">
                              {editingAmount === promise.id ? (
                                <div className="flex items-center gap-1">
                                  <Input
                                    type="number"
                                    value={editAmountValue}
                                    onChange={(e) =>
                                      setEditAmountValue(e.target.value)
                                    }
                                    className="w-16 h-5 text-xs"
                                    step="0.01"
                                    min="0"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleSaveAmount(promise.id)}
                                    className="h-5 w-5 p-0"
                                  >
                                    <Save className="h-2 w-2" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleCancelEditAmount}
                                    className="h-5 w-5 p-0"
                                  >
                                    <X className="h-2 w-2" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1">
                                  <span>{formatCurrency(promise.amount)}</span>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      handleEditAmount(
                                        promise.id,
                                        promise.amount,
                                      )
                                    }
                                    className="h-4 w-4 p-0 opacity-60 hover:opacity-100"
                                  >
                                    <Edit className="h-2 w-2" />
                                  </Button>
                                </div>
                              )}
                              <span>
                                •{" "}
                                {Math.abs(
                                  getDaysUntilPromise(promise.promiseDate),
                                )}{" "}
                                {t("label.days_overdue")}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleCallCustomer(promise.customer)
                              }
                            >
                              <Phone className="h-3 w-3 mr-1" />
                              {t("button.call")}
                            </Button>
                            {/*<Button
                              size="sm"
                              variant="outline"
                              className="text-purple-600"
                              onClick={() => handleUpdateStatus(promise.id, 'escalated')}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>*/}
                          </div>
                        </div>
                      ))}
                      {overduePromises.length > 5 && (
                        <p className="text-xs text-gray-500 text-center">
                          +{overduePromises.length - 5} {t("label.more_overdue")}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
                      <p className="text-sm text-gray-600">
                        {t("label.no_overdue_promises")}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Test Customers */}
            {/*<Card>*/}
            {/*  <CardHeader>*/}
            {/*    <CardTitle>Test the System</CardTitle>*/}
            {/*    <CardDescription>*/}
            {/*      Click on any customer to start a call and create a promise-to-pay*/}
            {/*    </CardDescription>*/}
            {/*  </CardHeader>*/}
            {/*  <CardContent>*/}
            {/*    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">*/}
            {/*      {sampleCustomers.map((customer, index) => (*/}
            {/*        <Card key={index} className="cursor-pointer hover:bg-gray-50 transition-colors">*/}
            {/*          <CardContent className="p-4">*/}
            {/*            <div className="text-center">*/}
            {/*              <h4 className="font-semibold">{customer.name}</h4>*/}
            {/*              <p className="text-sm text-gray-600">{customer.phone}</p>*/}
            {/*              <p className="text-sm text-gray-500 mb-3">{customer.company}</p>*/}
            {/*              <Button*/}
            {/*                onClick={() => handleCallCustomer(customer.phone, customer.name)}*/}
            {/*                size="sm"*/}
            {/*                className="w-full"*/}
            {/*              >*/}
            {/*                <Phone className="h-3 w-3 mr-1" />*/}
            {/*                Call*/}
            {/*              </Button>*/}
            {/*            </div>*/}
            {/*          </CardContent>*/}
            {/*        </Card>*/}
            {/*      ))}*/}
            {/*    </div>*/}
            {/*  </CardContent>*/}
            {/*</Card>*/}
          </TabsContent>

          {/* Staff Workload Tab */}
          <TabsContent value="workload" className="space-y-6">
            {/* Staff Workload Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {t("label.staff_workload_overview")}
                </CardTitle>
                <CardDescription>
                  {t("label.monitor_promise")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {staffMembers.map((staff) => {

                    const workload = getStaffWorkload(staff.id);
                    return (
                      <Card key={staff.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="font-semibold">{staff.name}</h4>
                              {/*<p className="text-sm text-gray-600">{staff.role}</p>*/}
                            </div>
                            <Badge
                              className={getUtilizationColor(
                                workload.utilization,
                              )}
                            >
                              {workload.utilization}%
                            </Badge>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">{t("label.pending_label")}</span>
                              <span className="font-medium">
                                {workload.pending}/{workload.capacity}
                              </span>
                            </div>

                            {/*{workload.overdue > 0 && (*/}
                            <div className="flex justify-between text-sm">
                              <span className="text-red-600">{t("label.overdue_label")}</span>
                              <span className="font-medium text-red-600">
                                {workload.overdue}
                              </span>
                            </div>
                            {/*)}*/}

                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">
                                {t("label.total_value_label")}
                              </span>
                              <span className="font-medium text-xs">
                                {formatCurrency(workload.totalAmount)}
                              </span>
                            </div>

                            {/* Capacity Bar */}
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                              <div
                                className={`h-2 rounded-full ${workload.utilization >= 90
                                  ? "bg-red-500"
                                  : workload.utilization >= 70
                                    ? "bg-yellow-500"
                                    : "bg-green-500"
                                  }`}
                                style={{
                                  width: `${Math.min(workload.utilization, 100)}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Promise Management */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {t("label.promise_management")}
                    </CardTitle>
                    <CardDescription>
                      {t("label.view_and_manage")}
                    </CardDescription>
                  </div>
                  <Select
                    value={selectedStaff}
                    onValueChange={setSelectedStaff}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder={t("label.select_staff")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("label.all_staff")}</SelectItem>
                      {staffMembers.map((staff) => (
                        <SelectItem key={staff.id} value={staff.id}>
                          {staff.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {workloadFilteredPromises.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">
                      {t("label.no_promises_found")}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workloadFilteredPromises.slice(0, 10).map((promise) => {

                      const daysUntil = getDaysUntilPromise(
                        promise.promiseDate,
                      );
                      const isOverdue = daysUntil < 0;
                      const isDueToday = daysUntil === 0;

                      return (
                        <div
                          key={promise.id}
                          className={`p-4 border rounded-lg ${isOverdue
                            ? "border-red-200 bg-red-50"
                            : isDueToday
                              ? "border-yellow-200 bg-yellow-50"
                              : "border-gray-200 bg-white"
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-semibold">
                                  {promise.customerName}
                                </h4>
                                <Badge
                                  variant={
                                    promise.status === "pending"
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {promise.status}
                                </Badge>
                                {isOverdue && (
                                  <Badge className="bg-red-100 text-red-800">
                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                    {Math.abs(daysUntil)} {t("label.days_overdue")}
                                  </Badge>
                                )}
                                {isDueToday && (
                                  <Badge className="bg-yellow-100 text-yellow-800">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {t("label.due_today")}
                                  </Badge>
                                )}
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-600">{t("label.amount")}</span>
                                  {editingAmount === promise.id ? (
                                    <div className="flex items-center gap-1">
                                      <Input
                                        type="number"
                                        value={editAmountValue}
                                        onChange={(e) =>
                                          setEditAmountValue(e.target.value)
                                        }
                                        className="w-20 h-6 text-xs"
                                        step="0.01"
                                        min="0"
                                      />
                                      <Button
                                        size="sm"
                                        onClick={() =>
                                          handleSaveAmount(promise.id)
                                        }
                                        className="h-6 w-6 p-0"
                                      >
                                        <Save className="h-2 w-2" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={handleCancelEditAmount}
                                        className="h-6 w-6 p-0"
                                      >
                                        <X className="h-2 w-2" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1">
                                      <p className="font-medium">
                                        {formatCurrency(promise.amount)}
                                      </p>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                          handleEditAmount(
                                            promise.id,
                                            promise.amount,
                                          )
                                        }
                                        className="h-5 w-5 p-0 opacity-60 hover:opacity-100"
                                      >
                                        <Edit className="h-2 w-2" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    {t("label.promise_date_7sdbd3")}
                                  </span>
                                  <p className="font-medium">
                                    {new Date(
                                      promise.promiseDate,
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    {t("label.assigned_to")}
                                  </span>
                                  <p className="font-medium">
                                    {promise.assignedStaff}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600">
                                    {t("label.next_follow_up")}
                                  </span>
                                  <p className="font-medium">
                                    {new Date(
                                      promise.nextFollowUp,
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>

                              {promise.remark && (
                                <p className="text-sm text-gray-600 mt-2 italic">
                                  "{promise.remark}"
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col gap-2 ml-4">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs"
                                onClick={() =>
                                  handleCallCustomer(promise.customer)
                                }
                              >
                                <Phone className="h-3 w-3 mr-1" />
                                {t("button.call")}
                              </Button>

                              <Select
                                onValueChange={(value) =>
                                  handleReassignPromise(promise.id, value)
                                }
                              >
                                <SelectTrigger className="w-32 h-8 text-xs">
                                  <ArrowRight className="h-3 w-3" />
                                </SelectTrigger>
                                <SelectContent>
                                  {staffMembers.map((staff) => (
                                    <SelectItem key={staff.id} value={staff.id}>
                                      {staff.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {workloadFilteredPromises.length > 10 && (
                      <div className="text-center py-4">
                        <p className="text-sm text-gray-600">
                          {t("label.showing_10_of")} {workloadFilteredPromises.length}{" "}
                          {t("label.promises")}
                        </p>
                        <Button variant="outline" size="sm" className="mt-2">
                          {t("button.load_more")}
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Promises Tab */}
          <TabsContent value="promises" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[180px] max-w-[280px]">
                    <Label htmlFor="search">{t("button.search")}</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="search"
                        placeholder={t("label.search_by_name_or_phone")}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full"
                      />
                    </div>
                  </div>

                  <div className="min-w-[140px]">
                    <Label htmlFor="statusFilter">{t("label.status")}</Label>
                    <Select
                      value={statusFilter}
                      onValueChange={setStatusFilter}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("label.label_all_statuses")}</SelectItem>
                        <SelectItem value="pending">{t("label.pending")}</SelectItem>
                        <SelectItem value="fulfilled">{t("label.fulfilled")}</SelectItem>
                        <SelectItem value="broken">{t("label.broken")}</SelectItem>
                        <SelectItem value="escalated">{t("label.escalated")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-[140px]">
                    <Label htmlFor="staffFilter">{t("label.assigned_staff")}</Label>
                    <Select value={staffFilter} onValueChange={setStaffFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("label.all_staff")}</SelectItem>
                        <SelectItem value="current_user">
                          {t("label.current_user")}
                        </SelectItem>
                        <SelectItem value="team_lead">{t("label.team_lead")}</SelectItem>
                        <SelectItem value="senior_collector">
                          {t("label.senior_collector")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-[140px]">
                    <Label htmlFor="sortBy">{t("label.sort_by_5yc1rb")}</Label>
                    <Select
                      value={sortBy}
                      onValueChange={(value: any) => setSortBy(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="promiseDate">
                          {t("label.promise_date")}
                        </SelectItem>
                        <SelectItem value="amount">{t("label.amount")}</SelectItem>
                        <SelectItem value="escalationLevel">
                          {t("label.escalation_level")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-[140px]">
                    <Label>{t("label.sort_order")}</Label>
                    <Button
                      variant="outline"
                      onClick={() =>
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                      }
                      className="w-full"
                    >
                      {sortOrder === "asc" ? (
                        <ArrowUp className="h-4 w-4 mr-2" />
                      ) : (
                        <ArrowDown className="h-4 w-4 mr-2" />
                      )}
                      {sortOrder === "asc" ? "Ascending" : "Descending"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Promises List */}
            <div className="space-y-4">
              {filteredPromises.map((promise) => (
                <Card
                  key={promise.id}
                  className={`${isOverdue(promise.promiseDate) && promise.status === "pending" ? "border-red-200 bg-red-50" : ""}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h4 className="font-semibold text-lg">
                            {promise.customerName}
                          </h4>
                          <Badge className={getStatusColor(promise.status)}>
                            {promise.status.charAt(0).toUpperCase() +
                              promise.status.slice(1)}
                          </Badge>
                          {isOverdue(promise.promiseDate) &&
                            promise.status === "pending" && (
                              <Badge className="bg-red-100 text-red-800 border-red-200">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                {t("label.unpaid")}
                              </Badge>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">{t("label.amount")}</p>
                            {editingAmount === promise.id ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={editAmountValue}
                                  onChange={(e) =>
                                    setEditAmountValue(e.target.value)
                                  }
                                  className="w-24 h-8 text-sm"
                                  step="0.01"
                                  min="0"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveAmount(promise.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Save className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={handleCancelEditAmount}
                                  className="h-8 w-8 p-0"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-lg">
                                  {formatCurrency(promise.amount)}
                                </p>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    handleEditAmount(promise.id, promise.amount)
                                  }
                                  className="h-6 w-6 p-0 opacity-60 hover:opacity-100"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-gray-600">{t("label.promise_date")}</p>
                            <p className="font-medium">
                              {formatDate(promise.promiseDate, "dd/MM/yyyy")}
                              {isOverdue(promise.promiseDate) &&
                                promise.status === "pending" && (
                                  <span className="text-red-600 ml-2">
                                    (
                                    {Math.abs(
                                      getDaysUntilPromise(promise.promiseDate),
                                    )}{" "}
                                    {t("label.days_overdue")}
                                  </span>
                                )}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">{t("label.created_date")}</p>
                            <p className="font-medium">
                              {formatDate(promise?.createdDate || "")}
                            </p>
                          </div>
                        </div>

                        {promise.remark && (
                          <div className="mt-3">
                            <p className="text-gray-600 text-sm">{t("label.remark")}</p>
                            <p className="text-sm">{promise.remark}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCallCustomer(promise.customer)}
                        >
                          <Phone className="h-3 w-3 mr-1" />
                          {t("button.call")}
                        </Button>
                        {/*{promise.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() => handleUpdateStatus(promise.id, 'fulfilled')}
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {t("label.fulfilled")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-purple-600"
                              onClick={() => handleUpdateStatus(promise.id, 'escalated')}
                            >
                              <ArrowUp className="h-3 w-3 mr-1" />
                              Escalate
                            </Button>
                          </>
                        )}*/}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredPromises.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <DollarSign className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">
                      {t("label.no_promises_found")}
                    </h3>
                    <p className="text-gray-500 mb-4">
                      {t("label.try_adjusting")}
                    </p>
                    <Button onClick={() => setShowPromiseForm(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      {t("button.add_new_promise")}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Follow-ups Tab */}
          <TabsContent value="followups" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Today's Follow-ups */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-orange-600" />
                    {t("label.todays_followups")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {todaysFollowUps.length > 0 ? (
                    <div className="space-y-4">
                      {todaysFollowUps.map((promise) => (
                        <div
                          key={promise.id}
                          className="p-4 bg-orange-50 rounded-lg border border-orange-200"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">
                              {promise.customerName}
                            </h4>
                            <Badge className={getStatusColor(promise.status)}>
                              {promise.status}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600 mb-2">
                            <span>{t("label.amount")} </span>
                            {editingAmount === promise.id ? (
                              <div className="inline-flex items-center gap-1">
                                <Input
                                  type="number"
                                  value={editAmountValue}
                                  onChange={(e) =>
                                    setEditAmountValue(e.target.value)
                                  }
                                  className="w-20 h-6 text-xs"
                                  step="0.01"
                                  min="0"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveAmount(promise.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Save className="h-2 w-2" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={handleCancelEditAmount}
                                  className="h-6 w-6 p-0"
                                >
                                  <X className="h-2 w-2" />
                                </Button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <span>{formatCurrency(promise.amount)}</span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    handleEditAmount(promise.id, promise.amount)
                                  }
                                  className="h-5 w-5 p-0 opacity-60 hover:opacity-100"
                                >
                                  <Edit className="h-2 w-2" />
                                </Button>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            {t("label.promise_date_7sdbd3")}{" "}
                            {new Date(promise.promiseDate).toLocaleDateString()}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handleCallCustomer(promise.customer)
                              }
                            >
                              <Phone className="h-3 w-3 mr-1" />
                              {t("button.call_now")}
                            </Button>
                            {/*<Button
                              size="sm"
                              variant="outline"
                              className="text-green-600"
                              onClick={() => handleUpdateStatus(promise.id, 'fulfilled')}
                            >
                              {t("label.mark_fulfilled")}
                            </Button>*/}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-gray-600">
                        {t("label.no_follow_ups_scheduled_for_today")}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Overdue Promises */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    {t("label.overdue_promises")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {overduePromises.length > 0 ? (
                    <div className="space-y-4">
                      {overduePromises.map((promise) => (
                        <div
                          key={promise.id}
                          className="p-4 bg-red-50 rounded-lg border border-red-200"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">
                              {promise.customerName}
                            </h4>
                            <Badge className="bg-red-100 text-red-800 border-red-200">
                              {Math.abs(
                                getDaysUntilPromise(promise.promiseDate),
                              )}{" "}
                              {t("label.days_overdue")}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600 mb-2">
                            <span>{t("label.amount")} </span>
                            {editingAmount === promise.id ? (
                              <div className="inline-flex items-center gap-1">
                                <Input
                                  type="number"
                                  value={editAmountValue}
                                  onChange={(e) =>
                                    setEditAmountValue(e.target.value)
                                  }
                                  className="w-20 h-6 text-xs"
                                  step="0.01"
                                  min="0"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => handleSaveAmount(promise.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Save className="h-2 w-2" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={handleCancelEditAmount}
                                  className="h-6 w-6 p-0"
                                >
                                  <X className="h-2 w-2" />
                                </Button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1">
                                <span>{formatCurrency(promise.amount)}</span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    handleEditAmount(promise.id, promise.amount)
                                  }
                                  className="h-5 w-5 p-0 opacity-60 hover:opacity-100"
                                >
                                  <Edit className="h-2 w-2" />
                                </Button>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            {t("label.promise_date_7sdbd3")}{" "}
                            {new Date(promise.promiseDate).toLocaleDateString()}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handleCallCustomer(promise.customer)
                              }
                            >
                              <Phone className="h-3 w-3 mr-1" />
                              {t("button.call_now")}
                            </Button>
                            {/*<Button
                              size="sm"
                              variant="outline"
                              className="text-purple-600"
                              onClick={() => handleUpdateStatus(promise.id, 'escalated')}
                            >
                              Escalate
                            </Button>*/}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="h-8 w-8 mx-auto text-green-500 mb-2" />
                      <p className="text-gray-600">{t("label.no_overdue_promises")}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            {/* Summary Cards */}

            <Card>

              <CardContent className="p-6">

                <div className="flex flex-wrap gap-4 items-end">



                  {/* Search */}

                  <div className="flex-1 min-w-[180px] max-w-[280px]">

                    <Label htmlFor="search">Search</Label>

                    <div className="relative">

                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                      <Input

                        id="search"

                        placeholder="Search by name or phone"

                        value={searchTerm}

                        onChange={(e) => setSearchTerm(e.target.value)}

                        className="pl-10 w-full"

                      />

                    </div>

                  </div>



                  {/* Status */}

                  <div className="min-w-[140px]">

                    <Label>Status</Label>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>

                      <SelectTrigger>

                        <SelectValue placeholder="All statuses" />

                      </SelectTrigger>

                      <SelectContent>

                        <SelectItem value="all">All</SelectItem>

                        <SelectItem value="pending">Pending</SelectItem>

                        <SelectItem value="fulfilled">Fulfilled</SelectItem>

                        <SelectItem value="broken">Broken</SelectItem>

                        <SelectItem value="escalated">Escalated</SelectItem>

                      </SelectContent>

                    </Select>

                  </div>



                  {/* Assigned Staff */}

                  <div className="min-w-[140px]">

                    <Label>Assigned Staff</Label>

                    <Select value={agentFilter} onValueChange={setAgentFilter}>

                      <SelectTrigger>

                        <SelectValue placeholder="All staff" />

                      </SelectTrigger>

                      <SelectContent>

                        <SelectItem value="all">All Staff</SelectItem>

                        <SelectItem value="current_user">Current User</SelectItem>

                        <SelectItem value="team_lead">Team Lead</SelectItem>

                        <SelectItem value="senior_collector">Senior Collector</SelectItem>

                      </SelectContent>

                    </Select>

                  </div>



                  {/* From Date & Time */}

                  <div className="min-w-[180px] max-w-[240px] flex-1">

                    <Label>From</Label>

                    <Input

                      type="datetime-local"

                      value={startDateTime}

                      onChange={(e) => setStartDateTime(e.target.value)}

                      className="w-full"

                    />

                  </div>



                  {/* To Date & Time */}

                  <div className="min-w-[180px] max-w-[240px] flex-1">

                    <Label>To</Label>

                    <Input

                      type="datetime-local"

                      value={endDateTime}

                      onChange={(e) => setEndDateTime(e.target.value)}

                      className="w-full"

                    />

                  </div>



                  {/* Export */}

                  <div className="min-w-[120px]">

                    <Label>&nbsp;</Label>

                    <Button onClick={exportToExcel} className="w-full">

                      Export Excel

                    </Button>

                  </div>



                </div>

              </CardContent>

            </Card>





            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">
                        {t("label.fulfilled")}
                      </p>
                      <p className="text-2xl font-bold text-green-800">
                        {
                          filteredPromises.filter((p) => p.status === "fulfilled")
                            .length
                        }
                      </p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-yellow-50 border-yellow-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">
                        {t("label.pending")}
                      </p>
                      <p className="text-2xl font-bold text-yellow-800">
                        {filteredPromises.filter((p) => p.status === "pending").length}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600">{t("label.broken")}</p>
                      <p className="text-2xl font-bold text-red-800">
                        {filteredPromises.filter((p) => p.status === "broken").length}
                      </p>
                    </div>
                    <XCircle className="h-8 w-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 border-purple-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">
                        {t("label.escalated")}
                      </p>
                      <p className="text-2xl font-bold text-purple-800">
                        {
                          filteredPromises.filter((p) => p.status === "escalated")
                            .length
                        }
                      </p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Report Table */}
            <Card>
              <CardHeader>
                <CardTitle>{t("label.promise_to_pay_report")}</CardTitle>
                <CardDescription>
                  {t("label.detailed_breakdown")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">{t("message.customer")}</th>
                        <th className="text-left p-2">{t("label.status")}</th>
                        <th className="text-left p-2">{t("label.amount")}</th>
                        <th className="text-left p-2">{t("label.promise_date")}</th>
                        <th className="text-left p-2">{t("label.days_until_overdue")}</th>
                        <th className="text-left p-2">{t("label.assigned_staff")}</th>
                        <th className="text-left p-2">{t("button.actions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPromises.map((promise) => (
                        <tr
                          key={promise.id}
                          className="border-b hover:bg-gray-50"
                        >
                          <td className="p-2">
                            <div>
                              <p className="font-medium">
                                {promise.customerName}
                              </p>
                              <p className="text-xs text-gray-500">
                                {promise.phoneNumber}
                              </p>
                            </div>
                          </td>
                          <td className="p-2">
                            <Badge className={getStatusColor(promise.status)}>
                              {promise.status}
                            </Badge>
                          </td>
                          <td className="p-2 font-medium">
                            {formatCurrency(promise.amount)}
                          </td>
                          <td className="p-2">
                            {new Date(promise.promiseDate).toLocaleDateString()}
                          </td>
                          <td className="p-2">
                            {getDaysUntilPromise(promise.promiseDate) >= 0 ? (
                              <span className="text-green-600">
                                {getDaysUntilPromise(promise.promiseDate)} {t("label.days")}
                              </span>
                            ) : (
                              <span className="text-red-600">
                                {Math.abs(
                                  getDaysUntilPromise(promise.promiseDate),
                                )}{" "}
                                {t("label.days_overdue")}
                              </span>
                            )}
                          </td>
                          <td className="p-2">
                            {promise.assignedStaff.replace("_", " ")}
                          </td>
                          <td className="p-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleCallCustomer(promise.customer)
                              }
                            >
                              <Phone className="h-3 w-3" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredPromises.length === 0 && (
                  <div className="text-center py-8">
                    <Target className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600">{t("label.no_promises_to_display")}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Calling Dialog */}
        {/*<CallingDialog*/}
        {/*  isOpen={showCallingDialog}*/}
        {/*  onClose={() => {*/}
        {/*    setShowCallingDialog(false);*/}
        {/*    setSelectedCustomer(null);*/}
        {/*  }}*/}
        {/*  contactName={selectedCustomer?.name || ''}*/}
        {/*  phoneNumber={selectedCustomer?.phone || ''}*/}
        {/*  contactInfo={{*/}
        {/*    company: sampleCustomers.find(c => c.name === selectedCustomer?.name)?.company,*/}
        {/*    email: sampleCustomers.find(c => c.name === selectedCustomer?.name)?.email*/}
        {/*  }}*/}
        {/*  onCallComplete={(callData: any) => {*/}
        {/*    console.log('Call completed:', callData);*/}
        {/*    */}
        {/*    // If it's a payment promise, add to promises list*/}
        {/*    if (callData.disposition === 'payment_promise' && callData.promiseDetails) {*/}
        {/*      addPromise({*/}
        {/*        customerName: selectedCustomer?.name || 'Unknown',*/}
        {/*        phoneNumber: selectedCustomer?.phone || '',*/}
        {/*        amount: callData.promiseDetails.amount,*/}
        {/*        promiseDate: callData.promiseDetails.promiseDate,*/}
        {/*        paymentMethod: callData.promiseDetails.paymentMethod,*/}
        {/*        assignedStaff: callData.promiseDetails.assignedStaff,*/}
        {/*        followUpDates: callData.promiseDetails.followUpDates,*/}
        {/*        escalationLevel: callData.promiseDetails.escalationLevel,*/}
        {/*        status: 'pending',*/}
        {/*        remark: callData.remark,*/}
        {/*        nextFollowUp: callData.promiseDetails.followUpDates[0] || callData.promiseDetails.promiseDate*/}
        {/*      });*/}
        {/*      */}
        {/*      toast({*/}
        {/*        title: "Promise Created",*/}
        {/*        description: `Payment promise for ${selectedCustomer?.name} has been recorded`,*/}
        {/*      });*/}
        {/*    }*/}

        {/*    setShowCallingDialog(false);*/}
        {/*    setSelectedCustomer(null);*/}
        {/*  }}*/}
        {/*/>*/}
        <CallingDialog
          isOpen={showCallingDialog}
          onClose={() => setShowCallingDialog(false)}
          contactName={selectedCustomer!.fullName}
          phoneNumber={selectedCustomer!.phone1}
          accountId={selectedCustomer!.id}
          contactInfo={{
            email: selectedCustomer!.email,
            company: "",
          }}
          onCallComplete={handleCallComplete}
        />
      </div>
    </div>
  );
};

export default StaffWorkloadManager;

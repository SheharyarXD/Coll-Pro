import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  User,
  CreditCard,
  AlertTriangle,
  Star,
  Clock,
  FileText,
  Edit,
  MessageSquare,
  Plus,
  Save,
  X,
  Gavel,
  Building,
  Scale,
  CheckCircle,
  XCircle,
  History,
  TrendingUp,
  Target,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DebtorCase,
  CaseStatus,
  LegalStage,
  Priority,
} from "../types/legal-document";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CallRecord } from "../Interfaces/CallRecord.interface";
import CallingDialog from "./CallingDialog";

interface CaseDetailsProps {
  caseData: DebtorCase;
  onBack: () => void;
  onUpdate?: (updatedCase: DebtorCase) => void;
}

interface CaseNote {
  id: string;
  title: string;
  content: string;
  type: "note" | "action" | "follow-up" | "legal" | "payment";
  createdBy: string;
  createdAt: string;
  priority: "low" | "medium" | "high";
}

interface CaseEvent {
  id: string;
  type: string;
  description: string;
  date: string;
  user: string;
  status: "completed" | "pending" | "cancelled";
}

const CaseDetails: React.FC<CaseDetailsProps> = ({
  caseData,
  onBack,
  onUpdate,
}) => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Debug logging
  console.log("CaseDetails rendered with caseData:", caseData);

  // Safety check for undefined caseData
  if (!caseData) {
    console.error("CaseDetails: caseData is null or undefined");
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">{t("label.no_case_data_available")}</p>
            <p className="text-sm text-gray-400 mb-4">
              {t("label.the_case_information_could_not_be_loaded")}
            </p>
            <Button onClick={onBack} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("button.back_to_cases")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedCase, setEditedCase] = useState<DebtorCase>(caseData);

  // Notes state management
  const [notes, setNotes] = useState<CaseNote[]>([
    {
      id: "1",
      title: "Case Filed",
      content:
        "Legal case filed with court. Case number assigned and initial documents submitted.",
      type: "legal",
      createdBy: "Attorney Smith",
      createdAt: new Date(
        Date.now() - 7 * 24 * 60 * 60 * 1000,
      ).toLocaleString(),
      priority: "high",
    },
    {
      id: "2",
      title: "Demand Letter Sent",
      content:
        "Formal demand letter sent to debtor. Awaiting response within 30 days.",
      type: "action",
      createdBy: "Legal Assistant",
      createdAt: new Date(
        Date.now() - 14 * 24 * 60 * 60 * 1000,
      ).toLocaleString(),
      priority: "medium",
    },
    {
      id: "3",
      title: "Payment Received",
      content:
        "Partial payment of $500 received. Updated case balance accordingly.",
      type: "payment",
      createdBy: "Finance Team",
      createdAt: new Date(
        Date.now() - 3 * 24 * 60 * 60 * 1000,
      ).toLocaleString(),
      priority: "medium",
    },
  ]);

  const [showAddNote, setShowAddNote] = useState(false);
  const [newNote, setNewNote] = useState({
    title: "",
    content: "",
    type: "note" as CaseNote["type"],
    priority: "medium" as CaseNote["priority"],
  });

  // Case events/timeline
  const [caseEvents, setCaseEvents] = useState<CaseEvent[]>([
    {
      id: "1",
      type: "Case Created",
      description: "Case opened and assigned to legal team",
      date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleString(),
      user: "System",
      status: "completed",
    },
    {
      id: "2",
      type: "Document Filed",
      description: "Initial complaint filed with court",
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toLocaleString(),
      user: "Attorney Smith",
      status: "completed",
    },
    {
      id: "3",
      type: "Court Hearing",
      description: "Preliminary hearing scheduled",
      date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toLocaleString(),
      user: "Court Clerk",
      status: "pending",
    },
  ]);

  // Call records state management (from DebtorDetails)
  const [callRecords, setCallRecords] = useState<CallRecord[]>([
    {
      id: "call1",
      phoneNumber: caseData?.debtorPhone || "+1-555-0123",
      callType: "outbound",
      startTime: "2024-01-15 10:30:00",
      endTime: "2024-01-15 10:33:45",
      duration: 225,
      status: "completed",
      callerName: "Legal Assistant",
      remark:
        "Discussed payment options with debtor. Debtor agreed to payment plan.",
      disposition: "payment_promise",
      agent: "Legal Assistant",
    },
    {
      id: "call2",
      phoneNumber: caseData?.debtorPhone || "+1-555-0123",
      callType: "outbound",
      startTime: "2024-01-14 14:15:00",
      endTime: "2024-01-14 14:15:30",
      duration: 30,
      status: "no-answer",
      callerName: "Legal Assistant",
      remark: "No answer. Left voicemail with callback request.",
      disposition: "callback_requested",
      agent: "Legal Assistant",
    },
  ]);

  // Calling dialog state
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);

  // Handle phone call
  const handlePhoneCall = () => {
    setIsCallingDialogOpen(true);
  };

  // Handle call completion with remark
  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: CallRecord["disposition"];
    promiseDetails?: {
      amount: number;
      promiseDate: string;
      paymentMethod: string;
      followUpDates: string[];
      assignedStaff: string;
      escalationLevel: number;
    };
  }) => {
    const now = new Date();
    const startTime = new Date(now.getTime() - callData.duration * 1000);

    const newCallRecord: CallRecord = {
      id: `call_${Date.now()}`,
      phoneNumber: caseData.debtorPhone || "",
      callType: "outbound",
      startTime: startTime.toLocaleString(),
      endTime: now.toLocaleString(),
      duration: callData.duration,
      status: "completed",
      callerName: "Current User",
      remark: callData.remark,
      disposition: callData.disposition,
      agent: "Legal Assistant",
    };

    setCallRecords((prev) => [newCallRecord, ...prev]);
    setIsCallingDialogOpen(false);
  };

  const getStatusColorClass = (status: CaseStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      case "settled":
        return "bg-blue-100 text-blue-800";
      case "dismissed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityVariant = (priority: Priority) => {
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

  const getLegalStageColor = (stage: LegalStage) => {
    switch (stage) {
      case "pre_legal":
        return "bg-gray-100 text-gray-800";
      case "demand_letter":
        return "bg-blue-100 text-blue-800";
      case "filed":
        return "bg-purple-100 text-purple-800";
      case "in_court":
        return "bg-orange-100 text-orange-800";
      case "judgment":
        return "bg-red-100 text-red-800";
      case "enforcement":
        return "bg-pink-100 text-pink-800";
      case "settled":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleAddNote = () => {
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    const note: CaseNote = {
      id: Date.now().toString(),
      title: newNote.title,
      content: newNote.content,
      type: newNote.type,
      createdBy: "Current User", // In real app, get from auth context
      createdAt: new Date().toLocaleString(),
      priority: newNote.priority,
    };

    setNotes([note, ...notes]);
    setNewNote({ title: "", content: "", type: "note", priority: "medium" });
    setShowAddNote(false);
  };

  const handleCancelAddNote = () => {
    setNewNote({ title: "", content: "", type: "note", priority: "medium" });
    setShowAddNote(false);
  };

  const getTypeColor = (type: CaseNote["type"]) => {
    switch (type) {
      case "note":
        return "bg-blue-100 text-blue-800";
      case "action":
        return "bg-green-100 text-green-800";
      case "follow-up":
        return "bg-yellow-100 text-yellow-800";
      case "legal":
        return "bg-purple-100 text-purple-800";
      case "payment":
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: CaseNote["priority"]) => {
    switch (priority) {
      case "high":
        return "border-l-red-500";
      case "medium":
        return "border-l-yellow-500";
      case "low":
        return "border-l-green-500";
      default:
        return "border-l-gray-500";
    }
  };

  const handleEditToggle = () => {
    if (isEditMode) {
      // Save changes
      if (onUpdate) {
        onUpdate(editedCase);
      }
    }
    setIsEditMode(!isEditMode);
  };

  const handleCancelEdit = () => {
    setEditedCase(caseData);
    setIsEditMode(false);
  };

  const handleFieldChange = (field: keyof DebtorCase, value: any) => {
    setEditedCase((prev) => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (amount: number) => {
    
    return new Intl.NumberFormat("uz-UZ", {
      style: "currency",
      currency: "UZS",
    }).format(amount);
  };

  const displayCase = isEditMode ? editedCase : caseData;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_cases")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {displayCase.debtorName || "Unknown"}
            </h1>
            <p className="text-gray-500">
              {t("label.case")} {displayCase.caseNumber || "N/A"}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          {isEditMode ? (
            <>
              <Button variant="outline" onClick={handleCancelEdit}>
                <X className="h-4 w-4 mr-2" />
                {t("button.cancel")}
              </Button>
              <Button onClick={handleEditToggle}>
                <Save className="h-4 w-4 mr-2" />
                {t("button.save_changes")}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={handleEditToggle}>
                <Edit className="h-4 w-4 mr-2" />
                {t("button.edit")}
              </Button>
              <Button onClick={handlePhoneCall}>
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
              <div>
                <p className="text-sm text-gray-500">{t("label.current_balance")}</p>
                <p className="text-lg font-semibold">
                  {formatCurrency(displayCase.currentBalance || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.priority")}</p>
                {isEditMode ? (
                  <Select
                    value={editedCase.priority}
                    onValueChange={(value) =>
                      handleFieldChange("priority", value as Priority)
                    }
                  >
                    <SelectTrigger className="w-[120px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">{t("label.high")}</SelectItem>
                      <SelectItem value="medium">{t("label.medium")}</SelectItem>
                      <SelectItem value="low">{t("label.low")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge
                    variant={getPriorityVariant(displayCase.priority) as any}
                  >
                    {displayCase.priority?.toUpperCase() || "UNKNOWN"}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Scale className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.legal_stage")}</p>
                {isEditMode ? (
                  <Select
                    value={editedCase.legalStage}
                    onValueChange={(value) =>
                      handleFieldChange("legalStage", value as LegalStage)
                    }
                  >
                    <SelectTrigger className="w-[140px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pre_legal">{t("label.pre_legal")}</SelectItem>
                      <SelectItem value="demand_letter">
                        {t("label.demand_letter")}
                      </SelectItem>
                      <SelectItem value="filed">{t("label.filed")}</SelectItem>
                      <SelectItem value="in_court">{t("label.in_court")}</SelectItem>
                      <SelectItem value="judgment">{t("label.judgment")}</SelectItem>
                      <SelectItem value="enforcement">{t("label.enforcement")}</SelectItem>
                      <SelectItem value="settled">{t("label.settled")}</SelectItem>
                      <SelectItem value="closed">{t("label.closed")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getLegalStageColor(displayCase.legalStage)}>
                    {displayCase.legalStage?.replace("_", " ").toUpperCase() ||
                      "UNKNOWN"}
                  </Badge>
                )}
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
                {isEditMode ? (
                  <Select
                    value={editedCase.status}
                    onValueChange={(value) =>
                      handleFieldChange("status", value as CaseStatus)
                    }
                  >
                    <SelectTrigger className="w-[120px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t("message.active")}</SelectItem>
                      <SelectItem value="pending">{t("label.pending")}</SelectItem>
                      <SelectItem value="closed">{t("label.closed")}</SelectItem>
                      <SelectItem value="settled">{t("label.settled")}</SelectItem>
                      <SelectItem value="dismissed">{t("label.dismissed")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getStatusColorClass(displayCase.status)}>
                    {displayCase.status?.toUpperCase() || "UNKNOWN"}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="contact">{t("label.contact")}</TabsTrigger>
          <TabsTrigger value="financial">{t("label.financial")}</TabsTrigger>
          <TabsTrigger value="legal">{t("label.legal_actions")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Case Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Gavel className="h-5 w-5 mr-2" />
                  {t("label.case_information")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.case_number")}</span>
                  <span className="font-medium">{displayCase.caseNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.case_type")}</span>
                  <span className="font-medium">
                    {displayCase.debtorType === "business"
                      ? "Business Debt"
                      : "Individual Debt"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.contract_date")}</span>
                  <span className="font-medium">
                    {displayCase.contractDate || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.default_date")}</span>
                  <span className="font-medium">
                    {displayCase.defaultDate || "N/A"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.assigned_lawyer")}</span>
                  {isEditMode ? (
                    <Input
                      value={editedCase.assignedLawyer}
                      onChange={(e) =>
                        handleFieldChange("assignedLawyer", e.target.value)
                      }
                      className="w-[200px] h-8"
                    />
                  ) : (
                    <span className="font-medium">
                      {displayCase.assignedLawyer}
                    </span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.next_action_date")}</span>
                  {isEditMode ? (
                    <Input
                      type="date"
                      value={editedCase.nextActionDate || ""}
                      onChange={(e) =>
                        handleFieldChange("nextActionDate", e.target.value)
                      }
                      className="w-[200px] h-8"
                    />
                  ) : (
                    <span className="font-medium">
                      {displayCase.nextActionDate || "Not scheduled"}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Financial Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  {t("message.financial_summary")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.original_amount")}</span>
                  {isEditMode ? (
                    <Input
                      type="number"
                      value={editedCase.originalAmount}
                      onChange={(e) =>
                        handleFieldChange(
                          "originalAmount",
                          parseFloat(e.target.value),
                        )
                      }
                      className="w-[150px] h-8"
                    />
                  ) : (
                    <span className="font-medium">
                      {formatCurrency(displayCase.originalAmount)}
                    </span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.current_balance")}</span>
                  {isEditMode ? (
                    <Input
                      type="number"
                      value={editedCase.currentBalance}
                      onChange={(e) =>
                        handleFieldChange(
                          "currentBalance",
                          parseFloat(e.target.value),
                        )
                      }
                      className="w-[150px] h-8"
                    />
                  ) : (
                    <span className="font-medium">
                      {formatCurrency(displayCase.currentBalance)}
                    </span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.penalty_amount")}</span>
                  <span className="font-medium">
                    {formatCurrency(displayCase.penaltyAmount || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.legal_costs")}</span>
                  <span className="font-medium">
                    {formatCurrency(displayCase.legalCosts || 0)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.total_amount_due")}</span>
                  <span className="font-bold text-lg">
                    {formatCurrency(displayCase.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.amount_recovered")}</span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(displayCase.recoveredAmount || 0)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Information Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            {/* Debtor Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  {t("label.debtor_info")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.name")}</span>
                  <span className="font-medium">{displayCase.debtorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("message.type")}</span>
                  <Badge variant="outline">
                    {displayCase.debtorType === "business"
                      ? "Business"
                      : "Individual"}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.id")}</span>
                  <span className="font-medium">
                    {displayCase.debtorId || "N/A"}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.phone")}</span>
                  <span className="font-medium text-sm">
                    {displayCase.debtorPhone || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.email")}</span>
                  <span
                    className="font-medium text-sm truncate max-w-[150px]"
                    title={displayCase.debtorEmail}
                  >
                    {displayCase.debtorEmail || "N/A"}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Case Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  {t("label.case_progress")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("message.created")}</span>
                  <span className="font-medium">
                    {displayCase.createdAt
                      ? new Date(displayCase.createdAt).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.last_updated")}</span>
                  <span className="font-medium">
                    {displayCase.updatedAt
                      ? new Date(displayCase.updatedAt).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.days_active")}</span>
                  <span className="font-medium">
                    {displayCase.createdAt
                      ? Math.floor(
                          (Date.now() -
                            new Date(displayCase.createdAt).getTime()) /
                            (1000 * 60 * 60 * 24),
                        )
                      : 0}{" "}
                    {t("label.days")}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("label.recovery_rate")}</span>
                  <span className="font-medium text-green-600">
                    {displayCase.originalAmount > 0
                      ? `${(((displayCase.recoveredAmount || 0) / displayCase.originalAmount) * 100).toFixed(1)}%`
                      : "0%"}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  {t("label.quick_actions")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handlePhoneCall}
                >
                  <Phone className="h-4 w-4 mr-2" />
                  {t("button.call_debtor")}
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  {t("button.send_email")}
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  {t("button.generate_document")}
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  {t("button.schedule_hearing")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="contact" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Phone className="h-5 w-5 mr-2" />
                {t("label.contact_information")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("label.phone_number")}</p>
                      {isEditMode ? (
                        <Input
                          value={editedCase.debtorPhone || ""}
                          onChange={(e) =>
                            handleFieldChange("debtorPhone", e.target.value)
                          }
                          className="mt-1"
                        />
                      ) : (
                        <p className="font-medium">
                          {displayCase.debtorPhone || "N/A"}
                        </p>
                      )}
                    </div>
                    {!isEditMode && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePhoneCall}
                      >
                        <Phone className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("label.email")}</p>
                      {isEditMode ? (
                        <Input
                          value={editedCase.debtorEmail || ""}
                          onChange={(e) =>
                            handleFieldChange("debtorEmail", e.target.value)
                          }
                          className="mt-1"
                        />
                      ) : (
                        <p className="font-medium">
                          {displayCase.debtorEmail || "N/A"}
                        </p>
                      )}
                    </div>
                    {!isEditMode && (
                      <Button variant="outline" size="sm">
                        <Mail className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-gray-500" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("label.id_number")}</p>
                      {isEditMode ? (
                        <Input
                          value={editedCase.debtorId || ""}
                          onChange={(e) =>
                            handleFieldChange("debtorId", e.target.value)
                          }
                          className="mt-1"
                        />
                      ) : (
                        <p className="font-medium">
                          {displayCase.debtorId || "N/A"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-4 w-4 text-gray-500 mt-1" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{t("label.address")}</p>
                      {isEditMode ? (
                        <Textarea
                          value={editedCase.debtorAddress}
                          onChange={(e) =>
                            handleFieldChange("debtorAddress", e.target.value)
                          }
                          rows={3}
                          className="mt-1"
                        />
                      ) : (
                        <p className="font-medium">
                          {displayCase.debtorAddress || "N/A"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          {/* Payment History Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                {t("label.payment_history_and_financial_summary")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Financial Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">{t("label.total_amount_due")}</p>
                    <p className="text-xl font-bold">
                      {formatCurrency(displayCase.totalAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{t("label.amount_recovered")}</p>
                    <p className="text-xl font-bold text-green-600">
                      {formatCurrency(displayCase.recoveredAmount || 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">{t("label.remaining_balance")}</p>
                    <p className="text-xl font-bold text-red-600">
                      {formatCurrency(displayCase.currentBalance || 0)}
                    </p>
                  </div>
                </div>

                {/* Payment History Placeholder */}
                <div className="text-center py-8 text-gray-500 border-t">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>
                    {t("label.detailed_payment_transaction_history_would_be_displayed_here")}
                  </p>
                  <p className="text-sm mt-2">
                    {t("label.including_payment_dates_amounts_methods_and_references")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Call History Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Phone className="h-5 w-5 mr-2" />
                  {t("label.call_history")}
                </div>
                <Button onClick={handlePhoneCall} size="sm">
                  <Phone className="h-4 w-4 mr-2" />
                  {t("button.make_call")}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {callRecords.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Phone className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t("label.no_call_records_found")}</p>
                    <p className="text-sm">
                      {t("label.call_history_will_appear_here_after_making_calls")}
                    </p>
                  </div>
                ) : (
                  callRecords.map((call) => (
                    <Card
                      key={call.id}
                      className="border-l-4 border-l-blue-500"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Phone
                              className={`h-4 w-4 ${call.callType === "inbound" ? "text-green-600" : "text-blue-600"}`}
                            />
                            <h4 className="font-semibold">
                              {call.callType === "inbound"
                                ? "Incoming Call"
                                : "Outgoing Call"}
                            </h4>
                            <Badge
                              variant={
                                call.status === "completed"
                                  ? "default"
                                  : call.status === "no-answer"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {call.status?.toUpperCase() || "UNKNOWN"}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-500">
                            {Math.floor(call.duration / 60)}{t("message.m")}{" "}
                            {call.duration % 60}{t("label.s")}
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone className="h-3 w-3 mr-2" />
                            <span>{call.phoneNumber}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <User className="h-3 w-3 mr-2" />
                            <span>{call.callerName}</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            <Clock className="h-3 w-3 mr-2" />
                            <span>{call.startTime}</span>
                          </div>
                          {call.remark && (
                            <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                              <p className="font-medium text-gray-700">
                                {t("label.remark")}
                              </p>
                              <p className="text-gray-600">{call.remark}</p>
                            </div>
                          )}
                          {call.disposition && (
                            <div className="mt-2">
                              <Badge variant="outline">
                                {call.disposition
                                  .replace("_", " ")
                                  .toUpperCase()}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="legal" className="space-y-4">
          {/* Timeline/Case Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <History className="h-5 w-5 mr-2" />
                {t("label.case_timeline_and_legal_events")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {caseEvents.map((event, index) => (
                  <div key={event.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {event.status === "completed" ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : event.status === "pending" ? (
                        <Clock className="h-5 w-5 text-blue-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div className="flex-1 border-l-2 border-gray-200 pl-4 pb-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{event.type}</h4>
                        <Badge variant="outline" className="text-xs">
                          {event.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {event.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {event.date} • {event.user}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Documents & Legal Filings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                {t("label.legal_documents_and_filings")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>
                  {t("label.legal_documents_and_court_filings_would_be_displayed_here")}
                </p>
                <p className="text-sm mt-2">
                  {t("label.including_complaints_motions_orders_and_correspondence")}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Notes & Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <MessageSquare className="h-5 w-5 mr-2" />
                  {t("label.case_notes_and_actions")}
                </div>
                <Button
                  onClick={() => setShowAddNote(true)}
                  disabled={showAddNote}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.add_note")}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add Note Form */}
              {showAddNote && (
                <Card className="border-2 border-dashed border-gray-300">
                  <CardContent className="p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="note-title">{t("label.title")}</Label>
                        <Input
                          id="note-title"
                          placeholder={t("label.enter_note_title")}
                          value={newNote.title}
                          onChange={(e) =>
                            setNewNote({ ...newNote, title: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="note-type">{t("label.type_1k7dm")}</Label>
                        <select
                          id="note-type"
                          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                          value={newNote.type}
                          onChange={(e) =>
                            setNewNote({
                              ...newNote,
                              type: e.target.value as CaseNote["type"],
                            })
                          }
                        >
                          <option value="note">{t("label.note")}</option>
                          <option value="action">{t("label.action")}</option>
                          <option value="follow-up">{t("label.follow_up")}</option>
                          <option value="legal">{t("button.legal")}</option>
                          <option value="payment">{t("label.payment")}</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="note-priority">{t("label.priority")}</Label>
                      <select
                        id="note-priority"
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                        value={newNote.priority}
                        onChange={(e) =>
                          setNewNote({
                            ...newNote,
                            priority: e.target.value as CaseNote["priority"],
                          })
                        }
                      >
                        <option value="low">{t("label.low")}</option>
                        <option value="medium">{t("label.medium")}</option>
                        <option value="high">{t("label.high")}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="note-content">{t("label.content")}</Label>
                      <Textarea
                        id="note-content"
                        placeholder={t("label.enter_note_content")}
                        rows={4}
                        value={newNote.content}
                        onChange={(e) =>
                          setNewNote({ ...newNote, content: e.target.value })
                        }
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={handleCancelAddNote}>
                        <X className="h-4 w-4 mr-2" />
                        {t("button.cancel")}
                      </Button>
                      <Button onClick={handleAddNote}>
                        <Save className="h-4 w-4 mr-2" />
                        {t("button.save_note")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Notes List */}
              <div className="space-y-3">
                {notes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t("label.no_notes_or_actions_recorded_yet")}</p>
                    <p className="text-sm">
                      {t("label.click_add_note_to_create_your_first_entry")}
                    </p>
                  </div>
                ) : (
                  notes.map((note) => (
                    <Card
                      key={note.id}
                      className={`border-l-4 ${getPriorityColor(note.priority)}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-lg">
                              {note.title || "Untitled"}
                            </h4>
                            <Badge className={getTypeColor(note.type)}>
                              {note.type?.toUpperCase() || "UNKNOWN"}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={
                                note.priority === "high"
                                  ? "border-red-500 text-red-700"
                                  : note.priority === "medium"
                                    ? "border-yellow-500 text-yellow-700"
                                    : "border-green-500 text-green-700"
                              }
                            >
                              {note.priority?.toUpperCase() || "UNKNOWN"}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-700 mb-3 whitespace-pre-wrap">
                          {note.content || "No content"}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span className="flex items-center">
                            <User className="h-4 w-4 mr-1" />
                            {note.createdBy || "Unknown"}
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {note.createdAt || "Unknown"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Calling Dialog */}
      <CallingDialog
        isOpen={isCallingDialogOpen}
        onClose={() => setIsCallingDialogOpen(false)}
        contactName={displayCase.debtorName || "Unknown"}
        phoneNumber={displayCase.debtorPhone || ""}
        contactInfo={{
          email: displayCase.debtorEmail || "",
          company:
            displayCase.debtorType === "business" ? displayCase.debtorName : "",
        }}
        onCallComplete={handleCallComplete}
      />
    </div>
  );
};

export default CaseDetails;

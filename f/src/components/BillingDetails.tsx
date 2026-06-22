import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  DollarSign,
  Clock,
  FileText,
  User,
  Edit,
  Save,
  X,
  Calendar,
  Download,
  Send,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { useLanguage } from "../contexts/LanguageContext";

interface BillingRecord {
  id: string;
  caseId: string;
  clientId: string;
  description: string;
  hours?: number;
  rate?: number;
  amount: number;
  date: string;
  billableType: "hourly" | "fixed" | "expense" | "court_fee";
  status: "draft" | "billed" | "paid" | "disputed";
  invoiceId?: string;
  createdBy: string;
  // Document sending tracking
  documentsSentCount?: number;
  lastSentDate?: string;
  sendHistory?: Array<{
    date: string;
    sentBy: string;
    method: "email" | "mail" | "fax" | "portal";
    recipient: string;
  }>;
  // Amount tracking until send
  amountUsedBeforeSend?: number;
  amountAtSend?: number;
}

interface PaymentHistory {
  id: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
}

interface BillingNote {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
}

interface BillingDetailsProps {
  billing: BillingRecord;
  onBack: () => void;
  onUpdate?: (updatedBilling: BillingRecord) => void;
}

const BillingDetails: React.FC<BillingDetailsProps> = ({
  billing,
  onBack,
  onUpdate,
}) => {
  const { t } = useLanguage();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedBilling, setEditedBilling] = useState<BillingRecord>(billing);
  const [notes, setNotes] = useState<BillingNote[]>([
    {
      id: "1",
      content: "Invoice sent to client via email",
      createdBy: "Billing Admin",
      createdAt: new Date(
        Date.now() - 5 * 24 * 60 * 60 * 1000,
      ).toLocaleString(),
    },
  ]);
  const [newNote, setNewNote] = useState("");
  const [paymentHistory] = useState<PaymentHistory[]>([
    {
      id: "1",
      amount: billing.amount * 0.5,
      date: new Date(
        Date.now() - 10 * 24 * 60 * 60 * 1000,
      ).toLocaleDateString(),
      method: "Bank Transfer",
      reference: "TXN-001234",
    },
  ]);

  // Document sending tracking state
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [sendMethod, setSendMethod] = useState<
    "email" | "mail" | "fax" | "portal"
  >("email");
  const [sendRecipient, setSendRecipient] = useState("");
  const [amountUsed, setAmountUsed] = useState(
    billing.amountUsedBeforeSend || 0,
  );

  const getStatusColor = (status: BillingRecord["status"]) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "billed":
        return "bg-blue-100 text-blue-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "disputed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeColor = (type: BillingRecord["billableType"]) => {
    switch (type) {
      case "hourly":
        return "bg-blue-100 text-blue-800";
      case "fixed":
        return "bg-purple-100 text-purple-800";
      case "expense":
        return "bg-orange-100 text-orange-800";
      case "court_fee":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleEditToggle = () => {
    if (isEditMode && onUpdate) {
      onUpdate(editedBilling);
    }
    setIsEditMode(!isEditMode);
  };

  const handleCancelEdit = () => {
    setEditedBilling(billing);
    setIsEditMode(false);
  };

  const handleFieldChange = (field: keyof BillingRecord, value: any) => {
    setEditedBilling((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note: BillingNote = {
      id: Date.now().toString(),
      content: newNote,
      createdBy: "Current User",
      createdAt: new Date().toLocaleString(),
    };
    setNotes([note, ...notes]);
    setNewNote("");
  };

  const handleSendDocument = () => {
    
    if (!sendRecipient.trim()) {
      alert("Please enter recipient information");
      return;
    }

    const currentDate = new Date().toISOString();
    const newSendHistory = {
      date: currentDate,
      sentBy: "Current User",
      method: sendMethod,
      recipient: sendRecipient,
    };

    const updatedBilling: BillingRecord = {
      ...editedBilling,
      documentsSentCount: (editedBilling.documentsSentCount || 0) + 1,
      lastSentDate: currentDate,
      sendHistory: [...(editedBilling.sendHistory || []), newSendHistory],
      amountUsedBeforeSend: amountUsed,
      amountAtSend: editedBilling.amount,
    };

    setEditedBilling(updatedBilling);

    if (onUpdate) {
      onUpdate(updatedBilling);
    }

    // Add note about sending
    const sendNote: BillingNote = {
      id: Date.now().toString(),
      content: `Invoice sent via ${sendMethod} to ${sendRecipient}. Amount used before send: ${formatCurrency(amountUsed)}`,
      createdBy: "Current User",
      createdAt: new Date().toLocaleString(),
    };
    setNotes([sendNote, ...notes]);

    // Reset and close dialog
    setShowSendDialog(false);
    setSendRecipient("");
    setSendMethod("email");
  };

  const formatCurrency = (amount: number) => {
    
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const displayBilling = isEditMode ? editedBilling : billing;
  const totalPaid = paymentHistory.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  );
  const balance = displayBilling.amount - totalPaid;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_billing")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {t("label.invoice")}{displayBilling.invoiceId || displayBilling.id}
            </h1>
            <p className="text-gray-500">{t("label.billing_details")}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            {t("button.call_log_actions_download_button")}
          </Button>
          <Button variant="outline" onClick={() => setShowSendDialog(true)}>
            <Send className="h-4 w-4 mr-2" />
            {t("button.send_invoice")}
            {displayBilling.documentsSentCount &&
              displayBilling.documentsSentCount > 0 && (
                <Badge className="ml-2 bg-blue-500">
                  {displayBilling.documentsSentCount}
                </Badge>
              )}
          </Button>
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
            <Button onClick={handleEditToggle}>
              <Edit className="h-4 w-4 mr-2" />
              {t("button.edit_billing")}
            </Button>
          )}
        </div>
      </div>

      {/* Key Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">{t("message.total_amount")}</p>
                <p className="text-lg font-semibold">
                  {formatCurrency(displayBilling.amount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.status")}</p>
                {isEditMode ? (
                  <Select
                    value={editedBilling.status}
                    onValueChange={(value) =>
                      handleFieldChange("status", value)
                    }
                  >
                    <SelectTrigger className="w-[120px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">{t("label.draft")}</SelectItem>
                      <SelectItem value="billed">{t("label.billed")}</SelectItem>
                      <SelectItem value="paid">{t("label.paid")}</SelectItem>
                      <SelectItem value="disputed">{t("label.disputed")}</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge className={getStatusColor(displayBilling.status)}>
                    {displayBilling.status.toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.billing_type")}</p>
                <Badge className={getTypeColor(displayBilling.billableType)}>
                  {displayBilling.billableType.replace("_", " ").toUpperCase()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.balance_due")}</p>
                <p className="text-lg font-semibold text-orange-600">
                  {formatCurrency(balance)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Send className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.documents_sent")}</p>
                <p className="text-lg font-semibold">
                  {displayBilling.documentsSentCount || 0}
                </p>
                {displayBilling.lastSentDate && (
                  <p className="text-xs text-gray-400">
                    {t("label.last")}{" "}
                    {new Date(displayBilling.lastSentDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-teal-600" />
              <div>
                <p className="text-sm text-gray-500">{t("label.amount_used")}</p>
                <p className="text-lg font-semibold">
                  {formatCurrency(displayBilling.amountUsedBeforeSend || 0)}
                </p>
                {displayBilling.amountAtSend && (
                  <p className="text-xs text-gray-400">
                    {t("label.at_send")} {formatCurrency(displayBilling.amountAtSend)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
          <TabsTrigger value="payments">{t("button.payment_history")}</TabsTrigger>
          <TabsTrigger value="sendHistory">{t("label.send_history")}</TabsTrigger>
          <TabsTrigger value="notes">{t("label.notes")}</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.billing_information")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("label.case_id")}</Label>
                  {isEditMode ? (
                    <Input
                      value={editedBilling.caseId}
                      onChange={(e) =>
                        handleFieldChange("caseId", e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1">
                      {displayBilling.caseId}
                    </p>
                  )}
                </div>
                <div>
                  <Label>{t("label.client_id")}</Label>
                  {isEditMode ? (
                    <Input
                      value={editedBilling.clientId}
                      onChange={(e) =>
                        handleFieldChange("clientId", e.target.value)
                      }
                    />
                  ) : (
                    <p className="text-sm font-medium mt-1">
                      {displayBilling.clientId}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label>{t("label.description")}</Label>
                {isEditMode ? (
                  <Textarea
                    value={editedBilling.description}
                    onChange={(e) =>
                      handleFieldChange("description", e.target.value)
                    }
                    rows={3}
                  />
                ) : (
                  <p className="text-sm text-gray-700 mt-1">
                    {displayBilling.description}
                  </p>
                )}
              </div>

              {displayBilling.billableType === "hourly" && (
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>{t("label.hours")}</Label>
                    {isEditMode ? (
                      <Input
                        type="number"
                        value={editedBilling.hours || 0}
                        onChange={(e) =>
                          handleFieldChange("hours", parseFloat(e.target.value))
                        }
                      />
                    ) : (
                      <p className="text-sm font-medium mt-1">
                        {displayBilling.hours || 0} {t("label.hrs")}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>{t("label.rate")}</Label>
                    {isEditMode ? (
                      <Input
                        type="number"
                        value={editedBilling.rate || 0}
                        onChange={(e) =>
                          handleFieldChange("rate", parseFloat(e.target.value))
                        }
                      />
                    ) : (
                      <p className="text-sm font-medium mt-1">
                        {formatCurrency(displayBilling.rate || 0)}{t("label.hr")}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>{t("label.total")}</Label>
                    <p className="text-sm font-medium mt-1">
                      {formatCurrency(displayBilling.amount)}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("button.label_date")}</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <p className="text-sm font-medium">
                      {new Date(displayBilling.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  <Label>{t("label.created_by")}</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <User className="h-4 w-4 text-gray-500" />
                    <p className="text-sm font-medium">
                      {displayBilling.createdBy}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("label.payment_summary")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm text-gray-600">{t("message.total_amount")}</span>
                  <span className="text-sm font-semibold">
                    {formatCurrency(displayBilling.amount)}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm text-gray-600">{t("label.total_paid")}</span>
                  <span className="text-sm font-semibold text-green-600">
                    {formatCurrency(totalPaid)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-base font-semibold">{t("label.balance_due")}</span>
                  <span className="text-base font-bold text-orange-600">
                    {formatCurrency(balance)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment History Tab */}
        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("button.payment_history")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paymentHistory.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <DollarSign className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {formatCurrency(payment.amount)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {payment.method} - {payment.reference}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{payment.date}</p>
                      <Badge className="bg-green-100 text-green-800">
                        {t("label.completed")}
                      </Badge>
                    </div>
                  </div>
                ))}
                {paymentHistory.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <DollarSign className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p>{t("label.no_payments_recorded_yet")}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Send History Tab */}
        <TabsContent value="sendHistory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.document_send_history")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {displayBilling.sendHistory &&
                displayBilling.sendHistory.length > 0 ? (
                  displayBilling.sendHistory.map((send, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                          <Send className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {t("label.sent_to")} {send.recipient}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t("label.method")} {send.method.toUpperCase()} {t("label.by")}{" "}
                            {send.sentBy}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {new Date(send.date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(send.date).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Send className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p>{t("label.no_documents_sent_yet")}</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => setShowSendDialog(true)}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {t("button.send_first_document")}
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.billing_notes")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder={t("label.add_a_note_about_this_billing_record")}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={3}
                />
                <Button onClick={handleAddNote} disabled={!newNote.trim()}>
                  <FileText className="h-4 w-4 mr-2" />
                  {t("button.add_note")}
                </Button>
              </div>

              <div className="space-y-3">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="border-l-4 border-blue-500 bg-gray-50 p-4 rounded"
                  >
                    <p className="text-sm text-gray-700">{note.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">
                        {note.createdBy}
                      </span>
                      <span className="text-xs text-gray-500">
                        {note.createdAt}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Send Document Dialog */}
      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t("label.send_invoice_document")}</DialogTitle>
            <DialogDescription>
              {t("label.track_document_sending_and_record_the_amount_used_before_sen")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="sendMethod">{t("label.send_method")}</Label>
              <Select
                value={sendMethod}
                onValueChange={(value: any) => setSendMethod(value)}
              >
                <SelectTrigger id="sendMethod">
                  <SelectValue placeholder={t("label.calls_dialogs_calling_ptp_method_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">{t("label.email")}</SelectItem>
                  <SelectItem value="mail">{t("label.mail")}</SelectItem>
                  <SelectItem value="fax">{t("label.fax")}</SelectItem>
                  <SelectItem value="portal">{t("label.client_portal")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipient">{t("label.recipient")}</Label>
              <Input
                id="recipient"
                placeholder={t("label.enter_recipient_email_or_address")}
                value={sendRecipient}
                onChange={(e) => setSendRecipient(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amountUsed">{t("label.amount_used_before_send")}</Label>
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-gray-500" />
                <Input
                  id="amountUsed"
                  type="number"
                  step="0.01"
                  placeholder={t("label.0_00")}
                  value={amountUsed}
                  onChange={(e) =>
                    setAmountUsed(parseFloat(e.target.value) || 0)
                  }
                />
              </div>
              <p className="text-xs text-gray-500">
                {t("label.enter_the_amount_that_has_been_used_spent_before_sending_thi")}
              </p>
            </div>

            <div className="bg-blue-50 p-3 rounded-lg space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("label.invoice_amount")}</span>
                <span className="font-semibold">
                  {formatCurrency(displayBilling.amount)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("label.amount_used")}</span>
                <span className="font-semibold">
                  {formatCurrency(amountUsed)}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-blue-200">
                <span className="text-gray-600">{t("label.remaining")}</span>
                <span className="font-semibold text-blue-600">
                  {formatCurrency(displayBilling.amount - amountUsed)}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>{t("label.send_count")}</strong> {t("label.this_will_be_send")}
                {(displayBilling.documentsSentCount || 0) + 1}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSendDialog(false)}>
              {t("button.cancel")}
            </Button>
            <Button onClick={handleSendDocument}>
              <Send className="h-4 w-4 mr-2" />
              {t("button.send_document")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BillingDetails;

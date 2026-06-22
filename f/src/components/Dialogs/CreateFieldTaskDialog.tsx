import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import {
    AlertTriangle,
    FileText,
    MapPin,
    Target,
    User
} from "lucide-react";
import React, { useState } from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import { useLanguage } from "../../contexts/LanguageContext";

/**
 * Create field task dialog component
 *
 * Provides comprehensive interface for creating new field tasks
 */
export const CreateFieldTaskDialog: React.FC = () => {
  const { state, dispatch, cases, fieldAgents, createFieldTask } =
    useHardCollectionContext();
  const { showCreateFieldTask, fieldTaskFormData } = state;
  const { toast } = useToast();
  const { t } = useLanguage();

  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleClose = () => {
    dispatch({ type: "SET_SHOW_CREATE_FIELD_TASK", payload: false });
    dispatch({ type: "RESET_FIELD_TASK_FORM" });
    setSelectedCase(null);
    setErrors({});
  };

  const handleCaseSelect = (caseId: string) => {
    const caseData = cases.find((c) => c.id === caseId);
    if (caseData) {
      setSelectedCase(caseData);
      dispatch({
        type: "SET_FIELD_TASK_FORM_DATA",
        payload: {
          caseId: caseData.id,
          debtorName: caseData.debtorName,
          debtorPhone: caseData.debtorPhone || caseData.fieldVisitPhone,
          debtorAddress: caseData.debtorAddress,
          coordinates: caseData.coordinates,
          expectedAmount: caseData.currentBalance,
        },
      });
    }
  };

  const validateForm = () => {
    
    const newErrors: Record<string, string> = {};

    if (!fieldTaskFormData.caseId) {
      newErrors.caseId = t("label.case_required");
    }
    if (!fieldTaskFormData.debtorAddress) {
      newErrors.debtorAddress = t("label.address_required");
    }
    if (!fieldTaskFormData.scheduledDate) {
      newErrors.scheduledDate = t("label.date_required");
    }
    if (!fieldTaskFormData.scheduledTime) {
      newErrors.scheduledTime = t("label.time_required");
    }
    if (!fieldTaskFormData.visitType) {
      newErrors.visitType = t("label.visit_type_required");
    }
    if (!fieldTaskFormData.instructions) {
      newErrors.instructions = t("label.instructions_required");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await createFieldTask(fieldTaskFormData);
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.success_message"),
        duration: 3000,
      });
      handleClose();
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.error_message"),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    dispatch({ type: "SET_FIELD_TASK_FORM_DATA", payload: { [field]: value } });
  };

  return (
    <Dialog open={showCreateFieldTask} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-blue-600" />
            <span>{t("label.field_visit_create_title")}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Form */}
          <div className="space-y-4">
            {/* Case Selection */}
            <div className="space-y-2">
              <Label htmlFor="case-select">{t("label.field_visit_details_case_number")} *</Label>
              <Select
                value={fieldTaskFormData.caseId || ""}
                onValueChange={handleCaseSelect}
              >
                <SelectTrigger
                  className={errors.caseId ? "border-red-500" : ""}
                >
                  <SelectValue placeholder={t("label.field_visit_create_select_case")} />
                </SelectTrigger>
                <SelectContent>
                  {cases.map((caseItem) => (
                    <SelectItem key={caseItem.id} value={caseItem.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{caseItem.debtorName}</span>
                        <Badge variant="outline" className="ml-2">
                          {caseItem.id}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.caseId && (
                <p className="text-sm text-red-500">{errors.caseId}</p>
              )}
            </div>

            {/* Debtor Information */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="debtor-name">{t("button.debtor_name")}</Label>
                <Input
                  id="debtor-name"
                  value={fieldTaskFormData.debtorName || ""}
                  onChange={(e) => updateFormData("debtorName", e.target.value)}
                  placeholder={t("button.debtor_name")}
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="debtor-phone">{t("label.phone_number")}</Label>
                <Input
                  id="debtor-phone"
                  value={fieldTaskFormData.debtorPhone || ""}
                  onChange={(e) =>
                    updateFormData("debtorPhone", e.target.value)
                  }
                  placeholder={t("label.998_xx_xxx_xx_xx")}
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address">{t("label.calls_field_visit_form_address")}</Label>
              <Textarea
                id="address"
                value={fieldTaskFormData.debtorAddress || ""}
                onChange={(e) =>
                  updateFormData("debtorAddress", e.target.value)
                }
                placeholder={t("label.address_placeholder")}
                className={errors.debtorAddress ? "border-red-500" : ""}
                rows={2}
              />
              {errors.debtorAddress && (
                <p className="text-sm text-red-500">{errors.debtorAddress}</p>
              )}
            </div>

            {/* Visit Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visit-type">{t("label.field_visit_create_visit_type_required")}</Label>
                <Select
                  value={fieldTaskFormData.visitType || ""}
                  onValueChange={(value) => updateFormData("visitType", value)}
                >
                  <SelectTrigger
                    className={errors.visitType ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder={t("label.select_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="collection">{t("label.collection")}</SelectItem>
                    <SelectItem value="verification">{t("label.verification")}</SelectItem>
                    <SelectItem value="legal_notice">
                      {t("label.legal_notice")}
                    </SelectItem>
                    <SelectItem value="asset_check">
                      {t("label.field_visit_analytics_asset_check")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.visitType && (
                  <p className="text-sm text-red-500">{errors.visitType}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">{t("label.hard_collection_assignment_priority")}</Label>
                <Select
                  value={fieldTaskFormData.priority || "medium"}
                  onValueChange={(value) => updateFormData("priority", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t("label.low")}</SelectItem>
                    <SelectItem value="medium">{t("label.medium")}</SelectItem>
                    <SelectItem value="high">{t("label.high")}</SelectItem>
                    <SelectItem value="urgent">{t("label.urgent")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Schedule */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scheduled-date">{t("label.scheduled_date_required")}</Label>
                <Input
                  id="scheduled-date"
                  type="date"
                  value={fieldTaskFormData.scheduledDate || ""}
                  onChange={(e) =>
                    updateFormData("scheduledDate", e.target.value)
                  }
                  className={errors.scheduledDate ? "border-red-500" : ""}
                />
                {errors.scheduledDate && (
                  <p className="text-sm text-red-500">{errors.scheduledDate}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduled-time">{t("label.field_visit_create_time_required")}</Label>
                <Input
                  id="scheduled-time"
                  type="time"
                  value={fieldTaskFormData.scheduledTime || ""}
                  onChange={(e) =>
                    updateFormData("scheduledTime", e.target.value)
                  }
                  className={errors.scheduledTime ? "border-red-500" : ""}
                />
                {errors.scheduledTime && (
                  <p className="text-sm text-red-500">{errors.scheduledTime}</p>
                )}
              </div>
            </div>

            {/* Duration and Expected Amount */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">{t("label.field_visit_create_estimated_duration")}</Label>
                <Input
                  id="duration"
                  type="number"
                  value={fieldTaskFormData.estimatedDuration || 30}
                  onChange={(e) =>
                    updateFormData(
                      "estimatedDuration",
                      parseInt(e.target.value),
                    )
                  }
                  min="15"
                  max="480"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expected-amount">{t("label.expected_amount")}</Label>
                <Input
                  id="expected-amount"
                  type="number"
                  value={fieldTaskFormData.expectedAmount || ""}
                  onChange={(e) =>
                    updateFormData("expectedAmount", parseFloat(e.target.value))
                  }
                  placeholder={t("label.0_00")}
                />
              </div>
            </div>

            {/* Agent Assignment */}
            <div className="space-y-2">
              <Label htmlFor="assigned-agent">{t("label.assigned_agent")}</Label>
              <Select
                value={fieldTaskFormData.assignedAgent || ""}
                onValueChange={(value) =>
                  updateFormData("assignedAgent", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.select_agent_optional")} />
                </SelectTrigger>
                <SelectContent>
                  {fieldAgents?.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>{agent.name}</span>
                        <Badge
                          variant={
                            agent.status === "active" ? "default" : "secondary"
                          }
                        >
                          {agent.status}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Instructions */}
            <div className="space-y-2">
              <Label htmlFor="instructions">{t("label.field_visit_create_instructions_required")}</Label>
              <Textarea
                id="instructions"
                value={fieldTaskFormData.instructions || ""}
                onChange={(e) => updateFormData("instructions", e.target.value)}
                placeholder={t("label.field_visit_create_instructions_placeholder")}
                className={errors.instructions ? "border-red-500" : ""}
                rows={3}
              />
              {errors.instructions && (
                <p className="text-sm text-red-500">{errors.instructions}</p>
              )}
            </div>
          </div>

          {/* Right Column - Case Preview */}
          <div className="space-y-4">
            {selectedCase ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>{t("label.case_information")}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">{t("message.debtor")}</p>
                      <p className="font-medium">{selectedCase.debtorName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{t("label.account_number")}</p>
                      <p className="font-medium">
                        {selectedCase.accountNumber}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">{t("label.current_debt")}</p>
                      <p className="font-bold text-red-600">
                        {selectedCase.currentBalance?.toLocaleString()} {t("label.so_m")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{t("label.field_visit_create_days_overdue")}</p>
                      <p className="font-medium">
                        {selectedCase.daysPastDue} {t("label.days")}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">{t("label.field_visit_create_stage")}</p>
                    <Badge variant="outline">
                      {selectedCase.collectionStage}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">{t("label.priority")}</p>
                    <Badge
                      variant={
                        selectedCase.priority === "urgent" ||
                        selectedCase.priority === "critical"
                          ? "destructive"
                          : selectedCase.priority === "high"
                            ? "default"
                            : "secondary"
                      }
                    >
                      {selectedCase.priority}
                    </Badge>
                  </div>

                  {selectedCase.debtorAddress && (
                    <div>
                      <p className="text-sm text-gray-600">{t("label.address")}</p>
                      <p className="text-sm">{selectedCase.debtorAddress}</p>
                    </div>
                  )}

                  {selectedCase.notes && (
                    <div>
                      <p className="text-sm text-gray-600">{t("label.notes")}</p>
                      <p className="text-sm">{selectedCase.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {t("label.select_case_prompt")}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Quick Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <span>{t("label.quick_tips")}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>{t("label.tip1")}</p>
                <p>{t("label.tip2")}</p>
                <p>{t("label.tip3")}</p>
                <p>{t("label.tip4")}</p>
                <p>{t("label.tip5")}</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t("button.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t("button.creating") : t("button.create_visit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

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
    Clock,
    FileText,
    Save,
    User
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import { useLanguage } from "../../contexts/LanguageContext";

/**
 * Edit field task dialog component
 *
 * Provides interface for editing existing field tasks
 */
export const EditFieldTaskDialog: React.FC = () => {
  const { state, dispatch, fieldAgents, fieldTasks } =
    useHardCollectionContext();
  const { showEditFieldTask, selectedFieldTask } = state;
  const { toast } = useToast();
  const { t } = useLanguage();

  const [formData, setFormData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    
    if (selectedFieldTask) {
      setFormData({
        ...selectedFieldTask,
        scheduledDate: selectedFieldTask.scheduledDate?.split("T")[0] || "",
        scheduledTime: selectedFieldTask.scheduledTime || "",
      });
    }
  }, [selectedFieldTask]);

  const handleClose = () => {
    dispatch({ type: "SET_SHOW_EDIT_FIELD_TASK", payload: false });
    setFormData({});
    setErrors({});
  };

  const validateForm = () => {
    
    const newErrors: Record<string, string> = {};

    if (!formData.debtorAddress) {
      newErrors.debtorAddress = t("label.address_required");
    }
    if (!formData.scheduledDate) {
      newErrors.scheduledDate = t("label.date_required");
    }
    if (!formData.scheduledTime) {
      newErrors.scheduledTime = t("label.time_required");
    }
    if (!formData.visitType) {
      newErrors.visitType = t("label.visit_type_required");
    }
    if (!formData.instructions) {
      newErrors.instructions = t("label.instructions_required");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      // TODO: Implement API call to update field task
      // For now, we'll just show success message
      // await fieldTaskService.updateFieldTask(formData.id, formData);

      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.task_updated"),
        duration: 3000,
      });
      handleClose();
    } catch (error) {
      toast({
        title: t("message.error"),
        description: t("message.update_error"),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  if (!selectedFieldTask) return null;

  return (
    <Dialog open={showEditFieldTask} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span>{t("label.edit_title")}</span>
            <Badge variant="outline" className="ml-2">
              {selectedFieldTask.id}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Form */}
          <div className="space-y-4">
            {/* Task Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("label.basic_information")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Debtor Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="debtor-name">{t("button.debtor_name")}</Label>
                    <Input
                      id="debtor-name"
                      value={formData.debtorName || ""}
                      onChange={(e) =>
                        updateFormData("debtorName", e.target.value)
                      }
                      placeholder={t("button.debtor_name")}
                      disabled
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="debtor-phone">{t("label.phone_number")}</Label>
                    <Input
                      id="debtor-phone"
                      value={formData.debtorPhone || ""}
                      onChange={(e) =>
                        updateFormData("debtorPhone", e.target.value)
                      }
                      placeholder={t("label.998_xx_xxx_xx_xx")}
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address">{t("label.address")} *</Label>
                  <Textarea
                    id="address"
                    value={formData.debtorAddress || ""}
                    onChange={(e) =>
                      updateFormData("debtorAddress", e.target.value)
                    }
                    placeholder={t("label.address_placeholder")}
                    className={errors.debtorAddress ? "border-red-500" : ""}
                    rows={2}
                  />
                  {errors.debtorAddress && (
                    <p className="text-sm text-red-500">
                      {errors.debtorAddress}
                    </p>
                  )}
                </div>

                {/* Visit Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="visit-type">{t("label.visit_type")} *</Label>
                    <Select
                      value={formData.visitType || ""}
                      onValueChange={(value) =>
                        updateFormData("visitType", value)
                      }
                    >
                      <SelectTrigger
                        className={errors.visitType ? "border-red-500" : ""}
                      >
                        <SelectValue placeholder={t("label.field_visit_form_select_type")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="collection">{t("label.collection")}</SelectItem>
                        <SelectItem value="verification">{t("label.verification")}</SelectItem>
                        <SelectItem value="legal_notice">
                          {t("label.calls_field_visit_types_legal_notice")}
                        </SelectItem>
                        <SelectItem value="asset_check">
                          {t("label.asset_check")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.visitType && (
                      <p className="text-sm text-red-500">{errors.visitType}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority">{t("label.priority")}</Label>
                    <Select
                      value={formData.priority || "medium"}
                      onValueChange={(value) =>
                        updateFormData("priority", value)
                      }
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
                    <Label htmlFor="scheduled-date">
                      {t("label.scheduled_date")} *
                    </Label>
                    <Input
                      id="scheduled-date"
                      type="date"
                      value={formData.scheduledDate || ""}
                      onChange={(e) =>
                        updateFormData("scheduledDate", e.target.value)
                      }
                      className={errors.scheduledDate ? "border-red-500" : ""}
                    />
                    {errors.scheduledDate && (
                      <p className="text-sm text-red-500">
                        {errors.scheduledDate}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scheduled-time">{t("label.calls_field_visit_form_time")} *</Label>
                    <Input
                      id="scheduled-time"
                      type="time"
                      value={formData.scheduledTime || ""}
                      onChange={(e) =>
                        updateFormData("scheduledTime", e.target.value)
                      }
                      className={errors.scheduledTime ? "border-red-500" : ""}
                    />
                    {errors.scheduledTime && (
                      <p className="text-sm text-red-500">
                        {errors.scheduledTime}
                      </p>
                    )}
                  </div>
                </div>

                {/* Duration and Expected Amount */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration">
                      {t("label.field_visit_form_duration")}
                    </Label>
                    <Input
                      id="duration"
                      type="number"
                      value={formData.estimatedDuration || 30}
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
                      value={formData.expectedAmount || ""}
                      onChange={(e) =>
                        updateFormData(
                          "expectedAmount",
                          parseFloat(e.target.value),
                        )
                      }
                      placeholder={t("label.0_00")}
                    />
                  </div>
                </div>

                {/* Agent Assignment */}
                <div className="space-y-2">
                  <Label htmlFor="assigned-agent">{t("label.assigned_agent")}</Label>
                  <Select
                    value={formData.assignedAgent || ""}
                    onValueChange={(value) =>
                      updateFormData("assignedAgent", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.hard_collection_assignment_select_agent")} />
                    </SelectTrigger>
                    <SelectContent>
                      {fieldAgents?.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id}>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4" />
                            <span>{agent.name}</span>
                            <Badge
                              variant={
                                agent.status === "active"
                                  ? "default"
                                  : "secondary"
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

                {/* Status */}
                <div className="space-y-2">
                  <Label htmlFor="status">{t("label.status")}</Label>
                  <Select
                    value={formData.status || ""}
                    onValueChange={(value) => updateFormData("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_status")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">{t("label.pending")}</SelectItem>
                      <SelectItem value="assigned">{t("label.assigned")}</SelectItem>
                      <SelectItem value="scheduled">
                        {t("label.scheduled")}
                      </SelectItem>
                      <SelectItem value="in_progress">{t("button.in_progress")}</SelectItem>
                      <SelectItem value="completed">{t("label.completed")}</SelectItem>
                      <SelectItem value="cancelled">{t("label.cancelled")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Instructions */}
                <div className="space-y-2">
                  <Label htmlFor="instructions">{t("label.instructions")} *</Label>
                  <Textarea
                    id="instructions"
                    value={formData.instructions || ""}
                    onChange={(e) =>
                      updateFormData("instructions", e.target.value)
                    }
                    placeholder={t("label.instructions_placeholder")}
                    className={errors.instructions ? "border-red-500" : ""}
                    rows={3}
                  />
                  {errors.instructions && (
                    <p className="text-sm text-red-500">
                      {errors.instructions}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Current Information */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>{t("label.current_info")}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">{t("label.field_visit_details_case_number")}</p>
                    <p className="font-medium">{selectedFieldTask.caseId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">{t("label.current_status")}</p>
                    <Badge variant="outline">{selectedFieldTask.status}</Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">{t("label.created_date")}</p>
                    <p className="font-medium">
                      {new Date(
                        selectedFieldTask.createdDate,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">{t("label.created_by")}</p>
                    <p className="font-medium">{selectedFieldTask.createdBy}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600">{t("label.last_update")}</p>
                  <p className="font-medium">
                    {new Date(
                      selectedFieldTask.updatedDate,
                    ).toLocaleDateString()}
                  </p>
                </div>

                {selectedFieldTask.coordinates && (
                  <div>
                    <p className="text-sm text-gray-600">{t("label.coordinates")}</p>
                    <p className="text-sm font-mono">
                      {selectedFieldTask.coordinates.latitude},{" "}
                      {selectedFieldTask.coordinates.longitude}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Change History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>{t("label.change_history")}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <p className="font-medium">{t("label.task_created")}</p>
                    <p className="text-gray-500">
                      {new Date(
                        selectedFieldTask.createdDate,
                      ).toLocaleDateString()}{" "}
                      - {selectedFieldTask.createdBy}
                    </p>
                  </div>
                  {selectedFieldTask.assignedDate && (
                    <div className="text-sm">
                      <p className="font-medium">{t("label.agent_assigned")}</p>
                      <p className="text-gray-500">
                        {new Date(
                          selectedFieldTask.assignedDate,
                        ).toLocaleDateString()}{" "}
                        - {selectedFieldTask.assignedAgent}
                      </p>
                    </div>
                  )}
                  <div className="text-sm">
                    <p className="font-medium">{t("label.last_update")}</p>
                    <p className="text-gray-500">
                      {new Date(
                        selectedFieldTask.updatedDate,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <span>{t("label.reminder")}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>• {t("label.changes_saved")}</p>
                <p>• {t("label.agent_notification")}</p>
                <p>• {t("label.date_change_notification")}</p>
                <p>• {t("label.status_change_tracked")}</p>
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
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? t("button.saving") : t("button.save_changes")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

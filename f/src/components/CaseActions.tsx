import { CaseAssignmentDialog } from "@/components/Dialogs/CaseAssignmentDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api";
import { formatLocalISODate } from "@/lib/utils";
import { caseService } from "@/services/caseService";
import { FieldTaskFormData, HardCollectionCase } from "@/types/hardCollection";
import {
  Calendar,
  Download,
  Mail,
  MoreHorizontal,
  Phone,
  Users,
} from "lucide-react";
import React, { useState } from "react";

interface CaseActionsProps {
  selectedCases: string[];
  cases?: any[]; // Optional: cases to use for lookup
  allResultsSelected?: boolean;
  selectionExceptions?: string[];
  totalCount?: number;
}

/**
 * Case actions component
 *
 * Provides bulk actions for selected cases
 */
export const CaseActions: React.FC<CaseActionsProps> = ({
  selectedCases,
  cases: casesProp,
  allResultsSelected,
  selectionExceptions,
  totalCount,
}) => {
  const { state, dispatch, cases: contextCases, bulkCall, bulkExport, loadData, fieldAgents } =
    useHardCollectionContext();
  
  // Use cases from props if provided, otherwise fall back to context
  const cases = casesProp || contextCases;
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [resolvedCases, setResolvedCases] = useState<any[]>([]);
  const [scheduleForm, setScheduleForm] = useState({
    agentId: "",
    visitType: "collection",
    priority: "medium",
    scheduledDate: formatLocalISODate(),
    scheduledTime: "09:00",
    instructions: "",
    notes: "",
  });

  const getSelected = () => {
    if (resolvedCases.length > 0) return resolvedCases;
    return cases.filter((c: any) => selectedCases.includes(c.id));
  };

  const resolveSelectedCases = async () => {
    const localMatches = cases.filter((c: any) => selectedCases.includes(c.id));
    const missingIds = selectedCases.filter(
      (id) => !localMatches.some((c: any) => String(c.id) === String(id)),
    );

    if (missingIds.length === 0) {
      setResolvedCases(localMatches);
      return localMatches;
    }

    const fetched = await Promise.all(
      missingIds.map(async (id) => {
        try {
          return await caseService.getCase(String(id));
        } catch (error) {
          console.warn("Unable to fetch case for selection", id, error);
          return null;
        }
      }),
    );

    const merged = [...localMatches, ...fetched.filter(Boolean)];
    setResolvedCases(merged);
    return merged;
  };

  const visitTypeOptions = [
    "collection",
    "verification",
    "legal_notice",
    "asset_check",
    "repossession",
    "other",
  ];

  const priorityOptions = ["low", "medium", "high"];

  const effectiveSelectedCount = allResultsSelected
    ? Math.max(0, (totalCount || 0) - (selectionExceptions?.length || 0))
    : resolvedCases.length || selectedCases.length;

  const selectedSummary = `${effectiveSelectedCount} ${
    t("label.selected_label") || "case(s) selected"
  }`;

  React.useEffect(() => {
    if (selectedCases.length === 0) {
      setResolvedCases([]);
      return;
    }
    resolveSelectedCases();
  }, [selectedCases, cases]);

  const copyToClipboard = async (text: string) => {
    
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      console.warn("Navigator clipboard failed, using fallback", err);
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      return true;
    } catch (err) {
      console.error("Clipboard fallback failed", err);
      return false;
    }
  };

  const extractBestAddress = (record?: Partial<HardCollectionCase>) => {
    if (!record) return "";
    const candidates = [
      record.debtorAddress,
      (record as any)?.address,
      (record as any)?.accountAddress,
      (record as any)?.region,
    ];
    for (const value of candidates) {
      if (typeof value === "string" && value.trim().length > 0) {
        return value.trim();
      }
    }
    return "";
  };

  const handleBulkCall = async () => {
    
    if (selectedCases.length === 0 || isProcessing) return;

    if (allResultsSelected && selectedCases.length < effectiveSelectedCount) {
      toast({
        title: t("button.info") || "Info",
        description:
          t("message.partial_selection") ||
          "Select-all is active; only loaded cases will be processed for now",
      });
    }

    const selected = await resolveSelectedCases();
    const withPhone = selected.filter(
      (c: any) => typeof c.debtorPhone === "string" && c.debtorPhone.trim().length > 0,
    );

    if (selected.length === 0) {
      toast({
        title: t("message.error") || "Error",
        description: t("message.no_cases") || "No cases available for calling",
        variant: "destructive",
      });
      return;
    }

    if (withPhone.length === 0) {
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.no_phones") || "Selected cases do not have phone numbers",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsProcessing(true);
      await bulkCall(withPhone.map((c: any) => c.id));
    } catch (error) {
      console.error("Bulk call error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkExport = async () => {
    
    if (selectedCases.length === 0 || isProcessing) return;

    try {
      setIsProcessing(true);
      const selected = await resolveSelectedCases();
      if (selected.length === 0) {
        toast({
          title: t("message.error") || "Error",
          description: t("message.no_cases") || "No cases found to export",
          variant: "destructive",
        });
        return;
      }

      const headers = [
        "id",
        "debtorName",
        "accountNumber",
        "debtorPhone",
        "priority",
        "status",
        "currentBalance",
        "daysPastDue",
      ];

      const rows = selected.map((c: any) => [
        c.id,
        c.debtorName,
        c.accountNumber,
        c.debtorPhone || "",
        c.priority,
        typeof c.status === "string" ? c.status : c.status?.code || c.status?.description || "",
        c.currentBalance,
        c.daysPastDue,
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cases-export-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: t("button.export") || "Export",
        description: `${selected.length} ${t("message.call_control_exported_title") || "cases exported"}`,
      });
    } catch (error) {
      console.error("Bulk export error:", error);
      toast({
        title: t("message.error") || "Error",
        description: t("message.hard_collection_bulk_export_failed") || "Export failed",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAssignCases = () => {
    if (selectedCases.length === 0 || isProcessing) return;
    dispatch({ type: "SET_SHOW_CASE_ASSIGNMENT", payload: true });
  };

  const handleBulkEmail = async () => {
    
    if (selectedCases.length === 0 || isProcessing) return;

    const selected = await resolveSelectedCases();
    const emails = Array.from(
      new Set(
        selected
          .map((c: any) => c.debtorEmail)
          .filter((e: any) => typeof e === "string" && e.trim().length > 0),
      ),
    );

    if (emails.length === 0) {
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.no_emails") || "No debtor emails found in selection",
        variant: "destructive",
      });
      return;
    }

    const list = emails.join(",");
    
    // Open default mail client
    window.location.href = `mailto:?bcc=${list}`;

    copyToClipboard(list).then((ok) => {
      
      if (ok) {
        toast({
          title: t("button.send_email") || "Send Email",
          description:
            t("message.email_copied") ||
            `${emails.length} email(s) copied to clipboard and mail client opened`,
        });
      } else {
        toast({
          title: t("message.error") || "Error",
          description:
            t("message.email_copy_failed") ||
            "Could not copy emails to clipboard",
          variant: "destructive",
        });
      }
    });
  };

  const handleScheduleVisit = async () => {
    
    if (selectedCases.length === 0 || isProcessing) return;
    const selected = await resolveSelectedCases();
    if (!fieldAgents || fieldAgents.length === 0) {
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.no_agents") || "No field agents available to assign",
        variant: "destructive",
      });
      return;
    }

    const defaultAgentId = scheduleForm.agentId || String(fieldAgents[0].id);
    const defaultInstructions =
      scheduleForm.instructions ||
      `${t("button.schedule_visit") || "Schedule Field Visit"} (${selected.length} case${selected.length > 1 ? "s" : ""})`;

    setScheduleForm((prev) => ({
      ...prev,
      agentId: defaultAgentId,
      instructions: defaultInstructions,
      scheduledDate: prev.scheduledDate || formatLocalISODate(),
      scheduledTime: prev.scheduledTime || "09:00",
      visitType: prev.visitType || "collection",
      priority: prev.priority || "medium",
    }));
    setShowScheduleDialog(true);
  };

  const submitScheduledVisits = async () => {
    
    if (isProcessing) return;

    const selected = await resolveSelectedCases();
    if (selected.length === 0) {
      toast({
        title: t("message.error") || "Error",
        description: t("message.no_cases") || "No cases available to schedule",
        variant: "destructive",
      });
      return;
    }

    const agent = fieldAgents?.find((a: any) => String(a.id) === String(scheduleForm.agentId));
    if (!agent) {
      toast({
        title: t("message.error0") || "Error",
        description: t("message.no_agents") || "No field agents available to assign",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    const tasks = await Promise.all(
      selected.map(async (caseData: any) => {
        const address = extractBestAddress(caseData);
        if (!address) {
          return { success: false, reason: "address" };
        }

        const payload = {
          caseId: String(caseData.id),
          debtorName: caseData.debtorName || "",
          debtorPhone: caseData.debtorPhone || caseData.fieldVisitPhone || "",
          debtorAddress: address,
          address,
          priority: scheduleForm.priority || caseData.priority || "medium",
          scheduledDate: scheduleForm.scheduledDate || formatLocalISODate(),
          scheduledTime: scheduleForm.scheduledTime || "09:00",
          visitType: scheduleForm.visitType as any,
          assignedAgentId: Number(agent.id),
          assignedAgent: agent.name,
          expectedAmount: caseData.currentBalance,
          estimatedDuration: 30,
          notes: scheduleForm.notes || caseData.notes || "",
          instructions: scheduleForm.instructions || `Visit for case ${caseData.id}`,
        };

        try {
          const response = await apiClient.post(API_ENDPOINTS.FIELD_VISIT_TASKS, payload);
          return response?.success === false ? { success: false, reason: "api" } : { success: true };
        } catch (error) {
          console.error("Field visit creation failed", caseData.id, error);
          return { success: false, reason: "api" };
        }
      }),
    );

    const successCount = tasks.filter((r) => r?.success).length;
    const missingAddressCount = tasks.filter((r) => r?.reason === "address").length;
    const failedApiCount = tasks.filter((r) => r?.reason === "api").length;

    if (successCount > 0) {
      toast({
        title: t("button.schedule_visit") || "Schedule Field Visit",
        description: `${successCount}/${selected.length} ${t("message.visit_created") || "visits created"}`,
      });
    }

    if (missingAddressCount > 0 || failedApiCount > 0) {
      const parts = [] as string[];
      if (missingAddressCount > 0) parts.push(`${missingAddressCount} missing address`);
      if (failedApiCount > 0) parts.push(`${failedApiCount} failed to save`);

      toast({
        title: t("message.error") || "Error",
        description: parts.join("; "),
        variant: "destructive",
      });
    }

    if (loadData) {
      await loadData();
    }

    setShowScheduleDialog(false);
    setIsProcessing(false);
  };

  const isDisabled = selectedCases.length === 0 || isProcessing;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isDisabled}>
          <MoreHorizontal className="h-4 w-4 mr-2" />
          {t("button.actions") || "Actions"} (
          {selectedCases.length})
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={handleBulkCall} disabled={isDisabled}>
          <Phone className="h-4 w-4 mr-2" />
          {t("button.call") || "Bulk Call"}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleBulkEmail} disabled={isDisabled}>
          <Mail className="h-4 w-4 mr-2" />
          {t("button.send_email") || "Send Email"}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleScheduleVisit} disabled={isDisabled}>
          <Calendar className="h-4 w-4 mr-2" />
          {t("button.schedule_visit") || "Schedule Field Visit"}
        </DropdownMenuItem>


        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleBulkExport} disabled={isDisabled}>
          <Download className="h-4 w-4 mr-2" />
          {t("button.export") || "Export"}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={handleAssignCases} disabled={isDisabled}>
          <Users className="h-4 w-4 mr-2" />
          {t("button.assign_agent") || "Assign Agent"}
        </DropdownMenuItem>
      </DropdownMenuContent>

      <CaseAssignmentDialog
        open={state.showCaseAssignment}
        onOpenChange={(open) =>
          dispatch({ type: "SET_SHOW_CASE_ASSIGNMENT", payload: open })
        }
        selectedCases={selectedCases}
        cases={cases}
        onAssign={async (assignments) => {
          
          if (isProcessing) return;
          
          try {
            setIsProcessing(true);
            
            console.log("Starting field visit task creation...", {
              assignmentsCount: assignments.length,
              endpoint: API_ENDPOINTS.FIELD_VISIT_TASKS
            });
            
            // Create field visit tasks for each assignment
            const invalidAssignments: Array<{ caseId: string; reasons: string[]; debtor?: string }> = [];

            const taskCreationPromises = assignments.map(async (assignment) => {
              let caseData = cases.find((c: any) => c.id === assignment.caseId);
              if (!caseData) {
                try {
                  caseData = await caseService.getCase(String(assignment.caseId));
                } catch (fetchError) {
                  console.warn(`Case not found and fetch failed: ${assignment.caseId}`, fetchError);
                }
              }
              if (!caseData) {
                console.warn(`Case not found: ${assignment.caseId}`, { casesCount: cases.length, assignment });
                return null;
              }

              let normalizedAddress = extractBestAddress(caseData);
              if (!normalizedAddress) {
                try {
                  const freshCase = await caseService.getCase(String(assignment.caseId));
                  caseData = { ...freshCase } as HardCollectionCase;
                  normalizedAddress = extractBestAddress(caseData);
                } catch (fetchError) {
                  console.warn("Unable to fetch latest case data for field visit task", assignment.caseId, fetchError);
                }
              }
              const normalizedVisitType: FieldTaskFormData["visitType"] = assignment.visitType || "collection";
              const normalizedDate = (assignment.dueDate || formatLocalISODate()).trim();
              const normalizedTime = assignment.scheduledTime || "09:00";
              const normalizedInstructions = (assignment.notes || "").trim() || `Visit instructions for case ${assignment.caseId}`;

              const missing = [] as string[];
              if (!normalizedAddress) missing.push("address");
              if (!normalizedVisitType) missing.push("visit type");
              if (!normalizedDate) missing.push("scheduled date");
              if (!normalizedTime) missing.push("scheduled time");
              if (!normalizedInstructions) missing.push("instructions");

              if (missing.length > 0) {
                console.warn("Skipping field visit task due to missing data", {
                  caseId: assignment.caseId,
                  debtor: caseData.debtorName,
                  missing,
                });
                invalidAssignments.push({
                  caseId: assignment.caseId,
                  debtor: caseData.debtorName,
                  reasons: missing,
                });
                return null;
              }

              // Field agents are now just users with role level=4
              // Use the assigned user ID directly
              const resolvedAgentId = assignment.assignedTo;
              const resolvedAgentName = assignment.assignedAgentName;

              if (!resolvedAgentId) {
                console.warn("Skipping task creation due to missing agent ID", {
                  assignment,
                });
                return null;
              }
              
              const taskData = {
                caseId: String(assignment.caseId),
                debtorName: caseData.debtorName || "Unknown",
                debtorPhone: caseData.debtorPhone || caseData.fieldVisitPhone || "",
                debtorAddress: normalizedAddress,
                address: normalizedAddress,
                priority: assignment.priority || "medium",
                scheduledDate: normalizedDate,
                scheduledTime: normalizedTime,
                visitType: normalizedVisitType,
                assignedAgentId: Number(resolvedAgentId),
                assignedAgent: resolvedAgentName || undefined,
                expectedAmount: caseData.currentBalance,
                estimatedDuration: 30,
                notes: assignment.notes || "",
                instructions: normalizedInstructions,
              };
              
              console.log("Creating task:", taskData);
              
              try {
                const response = await apiClient.post(
                  API_ENDPOINTS.FIELD_VISIT_TASKS,
                  taskData
                );
                console.log("Task created successfully:", response);
                return response;
              } catch (error) {
                console.error(`Failed to create task for case ${assignment.caseId}:`, error);
                return null;
              }
            });
            
            // Wait for all tasks to be created
            const results = await Promise.all(taskCreationPromises);
            const successCount = results.filter(r => r !== null && r.success).length;

            if (invalidAssignments.length > 0) {
              const details = invalidAssignments
                .slice(0, 3)
                .map((item) => `${item.caseId}${item.debtor ? ` (${item.debtor})` : ""}: ${item.reasons.join(", ")}`)
                .join("; ");
              toast({
                title: t("message.error") || "Missing Data",
                description:
                  invalidAssignments.length > 3
                    ? `${details} ...and ${invalidAssignments.length - 3} more.`
                    : details,
                variant: "destructive",
              });
            }
            
            // Update local state
            dispatch({
              type: "ASSIGN_CASES",
              payload: {
                caseIds: selectedCases,
                assigneeId: assignments[0]?.assignedTo || "",
                notes: assignments[0]?.notes,
              },
            });

            console.log(`Task creation results: ${successCount}/${assignments.length} successful`);
            
            if (successCount > 0) {
              toast({
                title: t("message.assign_success") || "Cases Assigned",
                description: `${successCount} field visit task(s) created successfully`,
              });
              
              // Reload field visits data to show new tasks
              console.log("Reloading field visits data...");
              if (loadData) {
                await loadData();
              }
            } else {
              toast({
                title: t("message.error") || "Error",
                description: t("message.failed_to_create_any_field_visit_tasks_check_console_for_det"),
                variant: "destructive",
              });
            }

            // Close dialog
            dispatch({ type: "SET_SHOW_CASE_ASSIGNMENT", payload: false });
          } catch (error) {
            console.error("Assign cases error:", error);
            toast({
              title: t("message.error") || "Error",
              description: t("message.assign_error") || "Failed to create field visit tasks",
              variant: "destructive",
            });
          } finally {
            setIsProcessing(false);
          }
        }}
      />

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("button.schedule_visit") || "Schedule Field Visit"}</DialogTitle>
            <DialogDescription>
              {t("label.calls_dialogs_field_visit_description") || "Plan a field visit for selected cases"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="rounded-md border border-muted bg-muted/30 p-3 text-sm">
              <div className="font-semibold">{selectedSummary}</div>
              <div className="text-muted-foreground mt-1 line-clamp-2">
                {getSelected()
                  .slice(0, 3)
                  .map((c: any) => c.debtorName || c.id)
                  .join(", ")}
                {getSelected().length > 3 ? " ..." : ""}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>{t("label.assigned_agent") || t("label.assigned_agent") || "Agent"}</Label>
                <Select
                  value={scheduleForm.agentId}
                  onValueChange={(value) => setScheduleForm((prev) => ({ ...prev, agentId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("label.assigned_agent") || "Select agent"} />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldAgents?.map((agent: any) => (
                      <SelectItem key={agent.id} value={String(agent.id)}>
                        {agent.name || agent.fullName || `Agent ${agent.id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>{t("label.visit_type") || t("label.field_visit_create_visit_type_required") || "Visit Type"}</Label>
                <Select
                  value={scheduleForm.visitType}
                  onValueChange={(value) => setScheduleForm((prev) => ({ ...prev, visitType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {visitTypeOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>{t("label.scheduled_date") || t("label.scheduled_date_required") || "Date"}</Label>
                <Input
                  type="date"
                  value={scheduleForm.scheduledDate}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, scheduledDate: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <Label>{t("label.scheduled_time") || t("label.field_visit_create_time_required") || "Time"}</Label>
                <Input
                  type="time"
                  value={scheduleForm.scheduledTime}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, scheduledTime: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <Label>{t("label.priority") || t("label.medium") || "Priority"}</Label>
                <Select
                  value={scheduleForm.priority}
                  onValueChange={(value) => setScheduleForm((prev) => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label>{t("label.instructions") || t("label.field_visit_create_instructions_required") || "Instructions"}</Label>
                <Textarea
                  rows={2}
                  value={scheduleForm.instructions}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, instructions: e.target.value }))}
                  placeholder={t("label.instructions") || "Entry notes for the agent"}
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label>{t("label.notes") || t("label.notes") || "Notes"}</Label>
                <Textarea
                  rows={2}
                  value={scheduleForm.notes}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder={t("label.notes") || "Internal notes"}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)} disabled={isProcessing}>
              {t("button.cancel") || "Cancel"}
            </Button>
            <Button onClick={submitScheduledVisits} disabled={isProcessing || selectedCases.length === 0}>
              {isProcessing ? t("button.common_loading") || "Working..." : t("button.schedule_visit") || "Schedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DropdownMenu>
  );
};

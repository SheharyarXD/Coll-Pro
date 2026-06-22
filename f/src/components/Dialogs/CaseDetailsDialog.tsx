import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient, { getCookie } from "@/lib/api";
import { CaseStatus } from "@/types/hardCollection";
import { formatCurrency } from "@/utils/hardCollectionUtils";
import {
  AlertCircle,
  BarChart3,
  Clock,
  DollarSign,
  Edit,
  FileIcon,
  FileText,
  History,
  Loader2,
  Mail,
  MessageSquare,
  Percent,
  Phone,
  Save,
  User,
  X
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import CallingDialog from "../CallingDialog";
import { casePaymentService } from "@/services/casePaymentService";



interface Payment {
  id: number;
  amount: number;
  paymentMethod: "cash" | "bank_transfer" | "check" | "online";
  paymentDate: string;
  status: "pending" | "approved" | "rejected";
}

interface CommunicationRecord {
  id: string;
  caseId: string;
  type: string;
  description: string;
  date: string;
  createdBy: string;
  status: string;
}

interface CaseDocumentRecord {
  id: string;
  caseId: string;
  name: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
  url?: string;
}

const formatDateTimeValue = (value?: string): string => {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
};

const formatFileSize = (bytes?: number): string => {
  if (!bytes || Number.isNaN(bytes)) return "—";
  const units = ["B", "kB", "MB", "GB"];
  let size = bytes;
  let index = 0;

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }

  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[index]}`;
};

const communicationStatusToBadgeVariant = (status?: string) => {
  const normalized = status?.toLowerCase() || "";
  if (normalized === "completed" || normalized === "read") return "secondary";
  if (normalized === "failed") return "destructive";
  if (normalized === "delivered" || normalized === "pending") return "outline";
  return "outline";
};

/**
 * Case details dialog component
 *
 * Displays detailed information about a selected case
 */
export const CaseDetailsDialog: React.FC = () => {
  const { state, dispatch, updateCase, calls } = useHardCollectionContext();
  const { selectedCase, showCaseDetails } = state;
  const { toast } = useToast();
  const { permissions, user } = useAuth();
  const { t } = useLanguage();
  const tt = (key: string, fallback: string) => {
    const v = t(key);
    return v && v !== key ? v : fallback;
  };

  const [isEditMode, setIsEditMode] = useState(false);
  const [editedCase, setEditedCase] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [caseStatuses, setCaseStatuses] = useState<CaseStatus[]>([]);
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [communications, setCommunications] = useState<CommunicationRecord[]>([]);
  const [communicationsLoading, setCommunicationsLoading] = useState(false);
  const [communicationsError, setCommunicationsError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<CaseDocumentRecord[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [recentCommunications, setRecentCommunications] = useState<CommunicationRecord[]>([]);
  const [recentCommunicationsLoading, setRecentCommunicationsLoading] = useState(false);
  const [recentCommunicationsError, setRecentCommunicationsError] = useState<string | null>(null);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);
  const [showAddNoteDialog, setShowAddNoteDialog] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteType, setNoteType] = useState("note");
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedCase?.id) return;
    fetchPayments();
  }, [selectedCase?.id]);

  const fetchPayments = async () => {
  if (!selectedCase?.id) return;

  try {
    const data = await casePaymentService.getByCase(Number(selectedCase?.id));
    setPayments(data);
  } catch (error) {
    console.error("Failed to fetch payments", error);
  }
};

const approvePayment = async (paymentId: number) => {
  await casePaymentService.approve(paymentId);
  fetchPayments();
};

const rejectPayment = async (paymentId: number) => {
  
  const reason = prompt("Rejection reason?");
  if (!reason) return;

  await casePaymentService.reject(paymentId, reason);
  fetchPayments();
};



  const hardCollectionModuleId = useMemo(() => {
    if (!Array.isArray(caseStatuses) || caseStatuses.length === 0) return undefined;
    const ids = new Set<number>();
    for (const st of caseStatuses as any[]) {
      if (Array.isArray(st.moduleIds) && st.moduleIds.length > 0) {
        st.moduleIds.forEach((id: number) => ids.add(id));
      } else if (Array.isArray(st.modules) && st.modules.length > 0) {
        st.modules.forEach((m: any) => ids.add(m.id));
      }
    }
    return ids.size === 1 ? Array.from(ids)[0] : undefined;
  }, [caseStatuses]);

  const activityEvents = useMemo(() => {
    
    if (!selectedCase) return [];

    const timelineEvents = selectedCase.timeline?.map((event) => ({
      action: event.action,
      description: event.description,
      timestamp: event.timestamp,
      user: event.user,
    })) || [];

    const callEvents = (calls || [])
      .filter(
        (call) =>
          call.caseId === String(selectedCase.id) ||
          (!!selectedCase.debtorPhone && call.debtorPhone === selectedCase.debtorPhone),
      )
      .map((call) => {
        const direction = call.callType === "inbound" ? "Inbound call" : "Outbound call";
        const statusLabel = call.status ? call.status : "call";
        const durationLabel = call.duration
          ? ` • ${Math.floor(call.duration / 60)}m ${call.duration % 60}s`
          : "";
        const resultLabel = call.callResult ? ` • ${call.callResult}` : "";
        const notesLabel = call.notes ? ` • ${call.notes}` : "";

        return {
          action: direction,
          description: `${statusLabel}${durationLabel}${resultLabel}${notesLabel}`.trim(),
          timestamp: call.startTime || call.endTime || new Date().toISOString(),
          user: call.agent,
        };
      });

    const documentEvents = (documents || []).map((doc) => {
      
      const fileLabel = doc.name || tt("hardCollection.dialogs.caseDetails.documents.untitled", "Untitled document");
      const sizeLabel = doc.fileSize ? ` • ${formatFileSize(doc.fileSize)}` : "";
      return {
        action: tt(
          "hardCollection.dialogs.caseDetails.activity.documentUploaded",
          "Document uploaded",
        ),
        description: `${fileLabel}${sizeLabel}`,
        timestamp: doc.uploadedAt || new Date().toISOString(),
        user: doc.uploadedBy,
      };
    });

    return [...documentEvents, ...callEvents, ...timelineEvents].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [calls, documents, selectedCase, tt]);

  // Fetch case statuses
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const response = await apiClient.get<CaseStatus[]>(API_ENDPOINTS.CASE_STATUSES);
        
        if (response.success && response.data) {
          setCaseStatuses(Array.isArray(response.data) ? response.data : []);
        } else {
          console.error('Failed to fetch case statuses:', response.error);
          setCaseStatuses([]);
        }
      } catch (error) {
        console.error('Failed to fetch case statuses:', error);
        setCaseStatuses([]);
      }
    };
    fetchStatuses();
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    const fetchCommunications = async () => {
      const caseId = selectedCase?.id;
      if (!caseId) {
        if (!isSubscribed) return;
        setCommunications([]);
        setCommunicationsError(null);
        setCommunicationsLoading(false);
        return;
      }

      setCommunicationsLoading(true);
      setCommunicationsError(null);
      setCommunications([]);

      try {
        const response = await apiClient.get(
          `${API_ENDPOINTS.CASES}/${caseId}/communications`
        );

        if (!isSubscribed) return;

        if (response.success && Array.isArray(response.data)) {
          setCommunications(response.data);
        } else {
          setCommunications([]);
          setCommunicationsError(response.error || "Failed to load communications");
        }
      } catch (error) {
        if (!isSubscribed) return;
        setCommunications([]);
        setCommunicationsError(
          error instanceof Error ? error.message : "Failed to load communications"
        );
      } finally {
        if (!isSubscribed) return;
        setCommunicationsLoading(false);
      }
    };

    fetchCommunications();

    return () => {
      isSubscribed = false;
    };
  }, [selectedCase?.id]);

  useEffect(() => {
    let isSubscribed = true;

    const fetchDocuments = async () => {
      const caseId = selectedCase?.id;
      if (!caseId) {
        if (!isSubscribed) return;
        setDocuments([]);
        setDocumentsError(null);
        setDocumentsLoading(false);
        return;
      }

      setDocumentsLoading(true);
      setDocumentsError(null);
      setDocuments([]);

      try {
        const response = await apiClient.get(
          `${API_ENDPOINTS.CASES}/${caseId}/documents`
        );

        if (!isSubscribed) return;

        if (response.success && Array.isArray(response.data)) {
          setDocuments(response.data);
        } else {
          setDocuments([]);
          setDocumentsError(response.error || "Failed to load documents");
        }
      } catch (error) {
        if (!isSubscribed) return;
        setDocuments([]);
        setDocumentsError(error instanceof Error ? error.message : "Failed to load documents");
      } finally {
        if (!isSubscribed) return;
        setDocumentsLoading(false);
      }
    };

    fetchDocuments();

    return () => {
      isSubscribed = false;
    };
  }, [selectedCase?.id]);

  useEffect(() => {
    let isSubscribed = true;

    const fetchRecentCommunications = async () => {
      const caseId = selectedCase?.id;
      if (!caseId) {
        if (!isSubscribed) return;
        setRecentCommunications([]);
        setRecentCommunicationsError(null);
        setRecentCommunicationsLoading(false);
        return;
      }

      setRecentCommunicationsLoading(true);
      setRecentCommunicationsError(null);
      setRecentCommunications([]);

      try {
        const response = await apiClient.get(
          `${API_ENDPOINTS.CASES}/${caseId}/communications`,
          { limit: 3, sort: "desc" },
        );

        if (!isSubscribed) return;

        if (response.success && Array.isArray(response.data)) {
          setRecentCommunications(response.data);
        } else {
          setRecentCommunications([]);
          setRecentCommunicationsError(
            response.error || "Failed to load recent communications",
          );
        }
      } catch (error) {
        if (!isSubscribed) return;
        setRecentCommunications([]);
        setRecentCommunicationsError(
          error instanceof Error ? error.message : "Failed to load recent communications",
        );
      } finally {
        if (!isSubscribed) return;
        setRecentCommunicationsLoading(false);
      }
    };

    fetchRecentCommunications();

    return () => {
      isSubscribed = false;
    };
  }, [selectedCase?.id]);

  // Initialize edited case when selectedCase changes
  useEffect(() => {
    if (selectedCase) {
      setEditedCase({ ...selectedCase });
    }
  }, [selectedCase]);

  const handleClose = () => {
    setIsEditMode(false);
    setEditedCase(null);
    dispatch({ type: "SET_SHOW_CASE_DETAILS", payload: false });
    dispatch({ type: "SET_SELECTED_CASE", payload: null });
  };

  const handleViewJobSheet = () => {
    dispatch({ type: "SET_SHOW_JOB_SHEET", payload: true });
  };

  const handleStartCall = () => {
    
    if (!selectedCase) return;
    const phone = selectedCase.debtorPhone || "";
    if (!phone) {
      toast({
        title: t("message.error") || "Error",
        description:
          t("message.998_90_123_45_67") ||
          "No phone number available for this debtor",
        variant: "destructive",
      });
      return;
    }
      setIsCallingDialogOpen(true);
  };

    const handleCallComplete = (callData: {
      duration: number;
      remark: string;
      disposition: string;
    }) => {
      
      toast({
        title: t("message.call_completed") || "Call completed",
        description: t("message.cases_toasts_call_completed_description") || selectedCase?.debtorName,
        duration: 3000,
      });
      setIsCallingDialogOpen(false);
    };

  const handleScheduleVisit = () => {
    if (!selectedCase) return;
    dispatch({
      type: "SET_FIELD_TASK_FORM_DATA",
      payload: {
        caseId: selectedCase.id,
        debtorName: selectedCase.debtorName,
        debtorPhone: selectedCase.debtorPhone,
        debtorAddress: selectedCase.debtorAddress,
        expectedAmount: selectedCase.currentBalance,
      },
    });
    dispatch({ type: "SET_SHOW_CREATE_FIELD_TASK", payload: true });
  };

  const handleEditToggle = () => {
    if (isEditMode) {
      // Save changes
      handleSaveChanges();
    } else {
      // Enter edit mode
      setIsEditMode(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditedCase({ ...selectedCase });
  };

  const handleSaveChanges = async () => {
    
    if (!editedCase || !selectedCase) return;

    setIsLoading(true);
    try {
      const statusId = editedCase.statusId || editedCase.status?.id;

      // Update the case using the hook which keeps the cases list in sync
      await updateCase(selectedCase.id, {
        debtorName: editedCase.debtorName,
        debtorPhone: editedCase.debtorPhone,
        debtorEmail: editedCase.debtorEmail,
        debtorAddress: editedCase.debtorAddress,
        collectionStage: editedCase.collectionStage,
        priority: editedCase.priority,
        statusId: statusId ? Number(statusId) : undefined,
      });

      // Also update the local state to reflect the changes immediately
      dispatch({ type: "SET_SELECTED_CASE", payload: { ...selectedCase, ...editedCase } });

      setIsEditMode(false);
      toast({
        title: t("button.agent_tracker_success"),
        description: t("message.case_updated_successfully"),
      });
    } catch (error) {
      console.error("Error updating case:", error);
      toast({
        title: t("message.error"),
        description: t("message.failed_to_update_case"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field: string, value: string | number) => {
    if (editedCase) {
      setEditedCase({ ...editedCase, [field]: value });
    }
  };

  const fetchCaseDocumentBlobUrl = async (caseDocument: CaseDocumentRecord) => {
    if (!caseDocument.url) {
      throw new Error("Missing document URL");
    }

    const token = getCookie("token");
    const cleanedToken = token ? token.replace(/^["']?(.*?)["']?$/, "$1").trim() : "";

    const response = await fetch(caseDocument.url, {
      method: "GET",
      headers: cleanedToken ? { Authorization: `Bearer ${cleanedToken}` } : undefined,
      credentials: "include",
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(text || `HTTP ${response.status}`);
    }

    const blob = await response.blob();
    return window.URL.createObjectURL(blob);
  };

  const isPreviewableDocument = (doc: CaseDocumentRecord) => {
    
    const name = (doc.name || "").toLowerCase();
    const ext = name.includes(".") ? name.split(".").pop() : "";
    const fileType = (doc.fileType || "").toLowerCase();

    // Prefer extension when available, otherwise fall back to fileType.
    const key = ext || fileType;

    // Browser-native preview types.
    return (
      key === "pdf" ||
      key === "png" ||
      key === "jpg" ||
      key === "jpeg" ||
      key === "gif" ||
      key === "webp" ||
      key === "svg" ||
      key === "txt" ||
      key === "text"
    );
  };

  const handleDocumentView = async (caseDocument: CaseDocumentRecord) => {
    if (!selectedCase?.id || !caseDocument.id) {
      toast({
        title: tt("message.error", "Error"),
        description: tt(
          "hardCollection.dialogs.caseDetails.documents.previewUnavailable",
          "Document preview is not available"
        ),
        variant: "destructive",
      });
      return;
    }

    if (typeof window === "undefined") return;

    if (!isPreviewableDocument(caseDocument)) {
      toast({
        title: tt("button.info", "Info"),
        description: tt(
          "hardCollection.dialogs.caseDetails.documents.previewNotSupported",
          "Preview is not supported for this file type. Please use Download."
        ),
      });
      return;
    }

    const downloadUrl = `${API_ENDPOINTS.CASES}/${selectedCase.id}/documents/${caseDocument.id}/download`;

    try {
      const token = getCookie("token");
      const cleanedToken = token ? token.replace(/^["']?(.*?)["']?$/, "$1").trim() : "";

      const response = await fetch(downloadUrl, {
        method: "GET",
        headers: cleanedToken ? { Authorization: `Bearer ${cleanedToken}` } : {},
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const previewWindow = window.open(blobUrl, "_blank", "noreferrer");
      if (!previewWindow) {
        toast({
          title: "Popup Blocked",
          description: "Please allow popups for this site to view documents.",
          variant: "destructive",
        });
      }

      window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
    } catch (error) {
      console.error("Error viewing document:", error);
      toast({
        title: tt("message.error", "Error"),
        description: tt(
          "hardCollection.dialogs.caseDetails.documents.previewFailed",
          "Failed to open document"
        ),
        variant: "destructive",
      });
    }
  };

  const handleDocumentDownload = async (caseDocument: CaseDocumentRecord) => {
    if (!selectedCase?.id || !caseDocument.id) return;

    const downloadUrl = `${API_ENDPOINTS.CASES}/${selectedCase.id}/documents/${caseDocument.id}/download`;

    try {
      const token = getCookie("token");
      const cleanedToken = token ? token.replace(/^["']?(.*?)["']?$/, "$1").trim() : "";

      const response = await fetch(downloadUrl, {
        method: "GET",
        headers: cleanedToken ? { Authorization: `Bearer ${cleanedToken}` } : {},
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = caseDocument.name || "download";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(blobUrl);

      toast({
        title: "Download Started",
        description: "Your file is downloading.",
      });
    } catch (error) {
      console.error("Error downloading document:", error);
      toast({
        title: tt("common.error", "Error"),
        description:
          tt(
            "hardCollection.dialogs.caseDetails.documents.downloadFailed",
            "Failed to download document"
          ),
        variant: "destructive",
      });
    }
  };

  const handleDocumentUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    
    const file = event.target.files?.[0];
    if (!file || !selectedCase) return;

    setIsUploadingDocument(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post(
        `${API_ENDPOINTS.CASES}/${selectedCase.id}/documents`,
        formData
      );

      if (response.success) {
        toast({
          title: tt("button.agent_tracker_success", "Success"),
          description: tt(
            "hardCollection.dialogs.caseDetails.documents.uploadSuccess",
            "Document uploaded successfully",
          ),
        });
        // Refresh documents list
        const docsResponse = await apiClient.get<CaseDocumentRecord[]>(
          `${API_ENDPOINTS.CASES}/${selectedCase.id}/documents`
        );
        if (docsResponse.success && docsResponse.data) {
          setDocuments(docsResponse.data);
        }
      } else {
        throw new Error(response.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: tt("message.error", "Error"),
        description: tt(
          "hardCollection.dialogs.caseDetails.documents.uploadFailed",
          "Failed to upload document",
        ),
        variant: "destructive",
      });
    } finally {
      setIsUploadingDocument(false);
      // Reset input
      event.target.value = '';
    }
  };

  const handleAddNote = () => {
    setShowAddNoteDialog(true);
  };

  const handleSaveNote = async () => {
    
    if (!selectedCase || !noteTitle.trim() || !noteContent.trim()) {
      toast({
        title: tt("message.error", "Error"),
        description: tt(
          "hardCollection.dialogs.caseDetails.notes.fillRequired",
          "Please fill in all required fields",
        ),
        variant: "destructive",
      });
      return;
    }

    if (!selectedCase.accountId) {
      toast({
        title: tt("message.error", "Error"),
        description: tt(
          "hardCollection.dialogs.caseDetails.notes.missingAccount",
          "Case is not linked to an account",
        ),
        variant: "destructive",
      });
      return;
    }

    setIsSavingNote(true);
    try {
      const response = await apiClient.post(API_ENDPOINTS.NOTES, {
        title: noteTitle,
        content: noteContent,
        type: noteType,
        accountId: selectedCase.accountId,
        createdBy: user?.id || 1,
      });

      if (response.success) {
        toast({
          title: tt("button.agent_tracker_success", "Success"),
          description: tt(
            "hardCollection.dialogs.caseDetails.notes.saveSuccess",
            "Note added successfully",
          ),
        });
        // Reset form
        setNoteTitle("");
        setNoteContent("");
        setNoteType("note");
        setShowAddNoteDialog(false);
        
        // Refresh communications
        if (selectedCase.id) {
          const commResponse = await apiClient.get<CommunicationRecord[]>(
            `${API_ENDPOINTS.CASES}/${selectedCase.id}/communications`
          );
          if (commResponse.success && commResponse.data) {
            setCommunications(commResponse.data);
            setRecentCommunications(commResponse.data.slice(0, 5));
          }
        }
      } else {
        throw new Error(response.error || 'Failed to save note');
      }
    } catch (error) {
      console.error('Error saving note:', error);
      toast({
        title: tt("message.error", "Error"),
        description: tt(
          "hardCollection.dialogs.caseDetails.notes.saveFailed",
          "Failed to save note",
        ),
        variant: "destructive",
      });
    } finally {
      setIsSavingNote(false);
    }
  };

  // Check if user has permission to edit cases
  // Only users with explicit edit permissions can edit cases
  const canEditCases =
    permissions.includes("edit_hard_collection") ||
    permissions.includes("manage_cases") ||
    permissions.includes("manage_hard_collection");

  if (!selectedCase) return null;

  return (
    <Dialog open={showCaseDetails} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="pb-0">
          <div className="flex items-center justify-between w-full">
            <div>
              <DialogTitle className="text-2xl">
                {tt("label.hard_collection_dialogs_case_details_title", "Case Details")}
              </DialogTitle>
              <p className="text-sm text-gray-500 mt-1">
                {tt("hardCollection.dialogs.caseDetails.caseId", "Case ID")}: {selectedCase.id}
              </p>
            </div>
            {selectedCase.status && (
              <div className="flex items-center gap-3">
                <Badge
                  style={{
                    backgroundColor: selectedCase.status?.color || '#000000',
                    color: '#ffffff',
                    border: 'none',
                  }}
                >
                  {selectedCase.status?.description || 'Unknown'}
                </Badge>
              </div>
            )}
          </div>
        </DialogHeader>

        {/* Tab Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 min-h-0 flex flex-col mt-4">
          <TabsList className="grid w-full grid-cols-5 p-1 rounded-lg">
            <TabsTrigger value="overview" className="flex items-center gap-2 text-xs sm:text-sm">
              <AlertCircle className="h-4 w-4" />
              <span className="hidden sm:inline">{tt("hardCollection.dialogs.caseDetails.tabs.overview", "Overview")}</span>
            </TabsTrigger>
            <TabsTrigger value="financial" className="flex items-center gap-2 text-xs sm:text-sm">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">{tt("hardCollection.dialogs.caseDetails.tabs.financial", "Financial")}</span>
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2 text-xs sm:text-sm">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">{tt("hardCollection.dialogs.caseDetails.tabs.activity", "Activity")}</span>
            </TabsTrigger>
            <TabsTrigger value="communications" className="flex items-center gap-2 text-xs sm:text-sm">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">{tt("hardCollection.dialogs.caseDetails.tabs.communications", "Communications")}</span>
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2 text-xs sm:text-sm">
              <FileIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{tt("hardCollection.dialogs.caseDetails.tabs.documents", "Documents")}</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Contents */}
          <div className="flex-1 min-h-0 overflow-y-auto mt-4">
            {/* OVERVIEW TAB */}
            <TabsContent value="overview" className="space-y-6 pb-4">
              {/* Quick Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-blue-600 dark:text-blue-300 font-medium">{tt("hardCollection.dialogs.caseDetails.metrics.outstandingBalance", "Outstanding Balance")}</p>
                      <p className="text-xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                        {formatCurrency(selectedCase.currentBalance)}
                      </p>
                    </div>
                    <DollarSign className="h-8 w-8 text-blue-300 dark:text-blue-700" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-950 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-green-600 dark:text-green-300 font-medium">{tt("hardCollection.dialogs.caseDetails.metrics.recoveryRate", "Recovery Rate")}</p>
                      <p className="text-xl font-bold text-green-900 dark:text-green-100 mt-1">
                        {((selectedCase.originalAmount > 0) ? ((selectedCase.originalAmount - selectedCase.currentBalance) / selectedCase.originalAmount * 100).toFixed(1) : 0)}%
                      </p>
                    </div>
                    <Percent className="h-8 w-8 text-green-300 dark:text-green-700" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900 dark:to-orange-950 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-orange-600 dark:text-orange-300 font-medium">{tt("hardCollection.dialogs.caseDetails.metrics.daysOverdue", "Days Overdue")}</p>
                      <p className="text-xl font-bold text-orange-900 dark:text-orange-100 mt-1">
                        {selectedCase.daysPastDue}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-orange-300 dark:text-orange-700" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-950 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-purple-600 dark:text-purple-300 font-medium">{tt("hardCollection.dialogs.caseDetails.metrics.collectionStage", "Collection Stage")}</p>
                      <Badge variant="outline" className="mt-2 bg-white dark:bg-card">
                        {selectedCase.collectionStage?.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <BarChart3 className="h-8 w-8 text-purple-300 dark:text-purple-700" />
                  </div>
                </div>
              </div>

              {/* Debtor Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <User className="h-5 w-5" />
                    {tt("label.debtor_info", "Debtor information")}
                  </h3>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 items-center gap-4">
                      <Label htmlFor="debtorName" className="text-right">
                        {tt("hardCollection.dialogs.caseDetails.labels.name", "Name:")}
                      </Label>
                      {isEditMode ? (
                        <Input
                          id="debtorName"
                          value={editedCase?.debtorName || ""}
                          onChange={(e) => handleFieldChange("debtorName", e.target.value)}
                          className="col-span-1"
                        />
                      ) : (
                        <span className="font-medium">{selectedCase.debtorName}</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 items-center gap-4">
                      <Label className="text-right">
                        {tt("hardCollection.dialogs.caseDetails.labels.id", "ID:")}
                      </Label>
                      <span className="font-mono text-sm">{selectedCase.debtorId}</span>
                    </div>
                    <div className="grid grid-cols-2 items-center gap-4">
                      <Label htmlFor="debtorPhone" className="text-right">
                        {tt("hardCollection.dialogs.caseDetails.labels.phone", "Phone:")}
                      </Label>
                      {isEditMode ? (
                        <Input
                          id="debtorPhone"
                          value={editedCase?.debtorPhone || ""}
                          onChange={(e) => handleFieldChange("debtorPhone", e.target.value)}
                          className="col-span-1"
                        />
                      ) : (
                        <span className="font-mono text-sm">{selectedCase.debtorPhone || "—"}</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 items-center gap-4">
                      <Label htmlFor="debtorEmail" className="text-right">
                        {tt("hardCollection.dialogs.caseDetails.labels.email", "Email:")}
                      </Label>
                      {isEditMode ? (
                        <Input
                          id="debtorEmail"
                          type="email"
                          value={editedCase?.debtorEmail || ""}
                          onChange={(e) => handleFieldChange("debtorEmail", e.target.value)}
                          className="col-span-1"
                        />
                      ) : (
                        <span className="text-sm">{selectedCase.debtorEmail || "—"}</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 items-center gap-4">
                      <Label htmlFor="debtorAddress" className="text-right">
                        {tt("hardCollection.dialogs.caseDetails.labels.address", "Address:")}
                      </Label>
                      {isEditMode ? (
                        <Textarea
                          id="debtorAddress"
                          value={editedCase?.debtorAddress || ""}
                          onChange={(e) => handleFieldChange("debtorAddress", e.target.value)}
                          className="col-span-1"
                        />
                      ) : (
                        <span className="text-sm text-right max-w-xs">{selectedCase.debtorAddress || "—"}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    {tt("label.debt_info", "Debt information")}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.labels.accountNumber", "Account Number:")}</span>
                      <span className="font-mono text-sm">{selectedCase.accountNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.labels.originalAmount", "Original Amount:")}</span>
                      <span className="font-medium">{formatCurrency(selectedCase.originalAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.labels.currentBalance", "Current Balance:")}</span>
                      <span className="font-medium text-red-600">{formatCurrency(selectedCase.currentBalance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.labels.amountPaid", "Amount Paid:")}</span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(selectedCase.originalAmount - selectedCase.currentBalance)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.labels.daysPastDue", "Days Past Due:")}</span>
                      <span
                        className={`font-medium ${
                          selectedCase.daysPastDue > 90
                            ? "text-red-600"
                            : selectedCase.daysPastDue > 30
                              ? "text-yellow-600"
                              : "text-green-600"
                        }`}
                      >
                        {selectedCase.daysPastDue} {t("label.days")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Collection Status */}
              <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <h3 className="font-semibold text-lg mb-4">{tt("hardCollection.dialogs.caseDetails.collectionStatus", "Collection Status")}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{tt("hardCollection.dialogs.caseDetails.labels.priority", "Priority")}</p>
                    {isEditMode ? (
                      <Select
                        value={editedCase?.priority || ""}
                        onValueChange={(value) => handleFieldChange("priority", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge
                        variant={
                          selectedCase.priority === "urgent"
                            ? "destructive"
                            : selectedCase.priority === "high"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {selectedCase.priority}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{tt("hardCollection.dialogs.caseDetails.labels.stage", "Stage")}</p>
                    {isEditMode ? (
                      <Select
                        value={editedCase?.collectionStage || ""}
                        onValueChange={(value) => handleFieldChange("collectionStage", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select stage" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pre_legal">Pre-legal</SelectItem>
                          <SelectItem value="legal_notice">Legal Notice</SelectItem>
                          <SelectItem value="legal_action">Legal Action</SelectItem>
                          <SelectItem value="judgment">Judgment</SelectItem>
                          <SelectItem value="enforcement">Enforcement</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge variant="outline">{selectedCase.collectionStage?.replace(/_/g, ' ')}</Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{tt("hardCollection.dialogs.caseDetails.labels.assignedTo", "Assigned To")}</p>
                    <p className="text-sm font-medium">{selectedCase.assignedCollector || "—"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{tt("hardCollection.dialogs.caseDetails.labels.status", "Status")}</p>
                    {isEditMode ? (
                      <Select
                        value={editedCase?.statusId || editedCase?.status?.id || ""}
                        onValueChange={(value) => handleFieldChange("statusId", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          {caseStatuses.map((status) => (
                            <SelectItem key={status.id} value={status.id.toString()}>
                              {status.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge
                        style={{
                          backgroundColor: selectedCase.status?.color || '#999999',
                          color: '#ffffff',
                          border: 'none',
                        }}
                        className="text-xs"
                      >
                        {selectedCase.status?.description || 'Unknown'}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Contact Actions */}
              <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <h3 className="font-semibold text-lg mb-4">{tt("hardCollection.dialogs.caseDetails.quickActions", "Quick Contact Actions")}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Button
                    onClick={handleStartCall}
                    className="bg-blue-600 hover:bg-blue-700"
                    size="sm"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    {tt("hardCollection.dialogs.caseDetails.actions.callPrimary", "Call Primary")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (selectedCase?.debtorPhone) {
                        navigator.clipboard.writeText(selectedCase.debtorPhone);
                        window.open(`sms:${selectedCase.debtorPhone}`);
                        toast({
                          title: "Copied to clipboard",
                          description: "Debtor's phone number has been copied.",
                        });
                      } else {
                        toast({
                          title: "Error",
                          description: "No phone number available for this debtor.",
                          variant: "destructive",
                        });
                      }
                    }}
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    {tt("hardCollection.dialogs.caseDetails.actions.sendSms", "Send SMS")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (selectedCase?.debtorEmail) {
                        navigator.clipboard.writeText(selectedCase.debtorEmail);
                        window.open(`mailto:${selectedCase.debtorEmail}`);
                        toast({
                          title: "Copied to clipboard",
                          description: "Debtor's email has been copied.",
                        });
                      } else {
                        toast({
                          title: "Error",
                          description: "No email available for this debtor.",
                          variant: "destructive",
                        });
                      }
                    }}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    {tt("hardCollection.dialogs.caseDetails.actions.sendEmail", "Send Email")}
                  </Button>
                  <Button
                    onClick={handleScheduleVisit}
                    variant="outline"
                    size="sm"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    {tt("hardCollection.dialogs.caseDetails.actions.scheduleVisit", "Schedule Visit")}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* FINANCIAL TAB */}
            <TabsContent value="financial" className="space-y-6 pb-4">
              {/* Payment Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                  <h3 className="font-semibold text-lg mb-4">{tt("hardCollection.dialogs.caseDetails.payment.breakdown", "Payment Breakdown")}</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.payment.principal", "Principal")}</span>
                        <span className="font-medium">{formatCurrency(selectedCase.originalAmount - (selectedCase.originalAmount * (selectedCase.interestRate || 0) / 100) - (selectedCase.penaltyAmount || 0))}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${100 - (selectedCase.interestRate || 0) - ((selectedCase.penaltyAmount || 0) / selectedCase.originalAmount * 100)}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.payment.interest", "Interest")}</span>
                        <span className="font-medium">{formatCurrency(selectedCase.originalAmount * (selectedCase.interestRate || 0) / 100)}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: `${selectedCase.interestRate || 0}%` }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.payment.fees", "Fees & Penalties")}</span>
                        <span className="font-medium">{formatCurrency(selectedCase.penaltyAmount || 0)}</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-orange-600 h-2 rounded-full" style={{ width: `${(selectedCase.penaltyAmount || 0) / selectedCase.originalAmount * 100}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                  <h3 className="font-semibold text-lg mb-4">{tt("hardCollection.dialogs.caseDetails.recovery.title", "Recovery Metrics")}</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.recovery.totalRecovered", "Total Recovered")}</span>
                      <span className="font-semibold text-lg">
                        {formatCurrency(selectedCase.originalAmount - selectedCase.currentBalance)}
                      </span>
                    </div>
                    <div className="border-t border-border pt-3"></div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.recovery.rate", "Recovery Rate")}</span>
                      <span className="font-semibold text-lg text-green-600">
                        {((selectedCase.originalAmount > 0) ? ((selectedCase.originalAmount - selectedCase.currentBalance) / selectedCase.originalAmount * 100).toFixed(1) : 0)}%
                      </span>
                    </div>
                    <div className="border-t border-border pt-3"></div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.recovery.expectedSettlement", "Expected Settlement")}</span>
                      <span className="font-semibold text-lg">
                        {formatCurrency(selectedCase.currentBalance * 0.9)}
                      </span>
                    </div>
                    <div className="border-t border-border pt-3"></div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-300">{tt("hardCollection.dialogs.caseDetails.recovery.collectionCost", "Collection Cost")}</span>
                      <span className="font-semibold text-lg text-orange-600">
                        {formatCurrency(selectedCase.originalAmount * 0.05)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment History */}
              {/* <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg">{tt("hardCollection.dialogs.caseDetails.payment.history", "Payment History")}</h3>
                  <Button variant="outline" size="sm">{tt("button.export", "Export")}</Button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                 Mock Payment History 
                  {[
                    { date: '2024-12-15', amount: 5000, method: 'Bank Transfer', status: 'Completed' },
                    { date: '2024-11-10', amount: 3000, method: 'Cash', status: 'Completed' },
                    { date: '2024-10-05', amount: 2000, method: 'Bank Transfer', status: 'Completed' },
                    { date: '2024-09-20', amount: 1500, method: 'Check', status: 'Pending' },
                  ].map((payment, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-card dark:bg-card/50 border border-border rounded-lg hover:bg-accent hover:dark:bg-accent/50 transition">
                      <div className="flex-1">
                        <p className="font-medium text-sm text-foreground">{formatCurrency(payment.amount)}</p>
                        <p className="text-xs text-muted-foreground">{payment.method} • {payment.date}</p>
                      </div>
                      <Badge
                        variant={payment.status === 'Completed' ? 'secondary' : 'outline'}
                        className="text-xs"
                      >
                        {payment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div> */}

  <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-lg">
          {t("button.payment_history")}
        </h3>
        <Button variant="outline" size="sm">
          {t("button.export")}
        </Button>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {loading && (
          <p className="text-sm text-muted-foreground">
            {t("label.loading_payments")}
          </p>
        )}

        {!loading && payments?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t("label.no_payment_history_found")}
          </p>
        )}

        {payments?.map((payment) => (
          <div
            key={payment.id}
            className="flex items-center justify-between p-3 bg-card dark:bg-card/50 border border-border rounded-lg hover:bg-accent hover:dark:bg-accent/50 transition"
          >
            <div className="flex-1">
              <p className="font-medium text-sm text-foreground">
                {formatCurrency(payment.amount)}
              </p>
              <p className="text-xs text-muted-foreground">
                {payment.paymentMethod?.replace("_", " ") || "—"} •{" "}
                {new Date(payment.paymentDate).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant={
                  payment.status === "approved"
                    ? "secondary"
                    : payment.status === "rejected"
                    ? "destructive"
                    : "outline"
                }
                className="text-xs capitalize"
              >
                {payment.status}
              </Badge>

              {payment.status === "pending" && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => approvePayment(payment.id)}
                  >
                    {t("button.approve")}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => rejectPayment(payment.id)}
                  >
                    {t("button.reject")}
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
            </TabsContent>

            {/* ACTIVITY TAB */}
            <TabsContent value="activity" className="space-y-6 pb-4">
              <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg">{tt("hardCollection.dialogs.caseDetails.activity.timeline", "Activity Timeline")}</h3>
                  <Button variant="outline" size="sm">{tt("hardCollection.dialogs.caseDetails.activity.exportLog", "Export Log")}</Button>
                </div>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {activityEvents.length > 0 ? (
                    activityEvents.map((event, index) => (
                      <div key={`${event.timestamp}-${index}`} className="flex gap-4 pb-4 border-b border-border last:border-b-0">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 bg-blue-500 rounded-full mt-2"></div>
                          <div className="w-0.5 h-12 bg-gray-200 dark:bg-gray-700 mt-2"></div>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{event.action}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{event.description}</p>
                          {event.user && (
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{tt("hardCollection.dialogs.caseDetails.activity.by", "By")} {event.user}</p>
                          )}
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                            {new Date(event.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <History className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p>{tt("hardCollection.dialogs.caseDetails.activity.empty", "No activity history available")}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedCase.notes && (
                <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                  <h3 className="font-semibold text-lg mb-3">{tt("hardCollection.dialogs.caseDetails.activity.notes", "Notes & Comments")}</h3>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{selectedCase.notes}</p>
                  </div>
                </div>
              )}

              <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg">{tt("hardCollection.dialogs.caseDetails.activity.recentCommunications", "Recent Communications")}</h3>
                  <Button variant="outline" size="sm" onClick={handleAddNote}>{tt("hardCollection.dialogs.caseDetails.activity.addNote", "Add Note")}</Button>
                </div>
                <div className="space-y-3">
                  {recentCommunicationsLoading ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {tt("button.common_loading", "Loading communications...")}
                    </div>
                  ) : recentCommunicationsError ? (
                    <p className="text-center text-xs text-destructive">{recentCommunicationsError}</p>
                  ) : recentCommunications.length === 0 ? (
                    <div className="text-center py-8 text-sm text-muted-foreground">
                      {tt(
                        "hardCollection.dialogs.caseDetails.activity.recentEmpty",
                        "No recent communications yet.",
                      )}
                    </div>
                  ) : (
                    recentCommunications.map((comm, idx) => {
                      
                      const description = comm.description || "—";
                      const author = comm.createdBy || "System";
                      const typeLabel = comm.type || "Communication";
                      const displayedDate = formatDateTimeValue(comm.date);
                      const statusVariant = communicationStatusToBadgeVariant(comm.status);
                      const statusLabel = comm.status || "Unknown";

                      return (
                        <div
                          key={`${comm.id}-${idx}`}
                          className="flex items-start gap-3 p-3 bg-card dark:bg-card/50 border border-border rounded-lg hover:bg-accent hover:dark:bg-accent/50 transition"
                        >
                          <MessageSquare className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-sm text-foreground capitalize">{typeLabel}</p>
                              <Badge variant={statusVariant} className="text-xs flex-shrink-0">
                                {statusLabel}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 break-words">
                              {description}
                            </p>
                            <p className="text-xs text-muted-foreground/80 mt-2">
                              {tt("hardCollection.dialogs.caseDetails.activity.by", "By")} {author} • {displayedDate}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </TabsContent>

            {/* COMMUNICATIONS TAB */}
            <TabsContent value="communications" className="space-y-6 pb-4">
              <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg">
                    {tt("hardCollection.dialogs.caseDetails.communications.title", "Communication History")}
                  </h3>
                  <Button variant="outline" size="sm" onClick={handleAddNote}>
                    {tt("hardCollection.dialogs.caseDetails.activity.addNote", "Add Note")}
                  </Button>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {communicationsLoading ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {tt("button.common_loading", "Loading communications...")}
                    </div>
                  ) : communicationsError ? (
                    <p className="text-center text-xs text-destructive">{communicationsError}</p>
                  ) : communications.length === 0 ? (
                    <div className="text-center py-8 text-sm text-muted-foreground">
                      {tt(
                        "hardCollection.dialogs.caseDetails.communications.empty",
                        "No communications recorded yet.",
                      )}
                    </div>
                  ) : (
                    communications.map((comm, index) => {
                      
                      const description = comm.description || "—";
                      const author = comm.createdBy || "System";
                      const typeLabel = comm.type || "Communication";
                      const displayedDate = formatDateTimeValue(comm.date);
                      const statusVariant = communicationStatusToBadgeVariant(comm.status);
                      const statusLabel = comm.status || "Unknown";

                      return (
                        <div
                          key={`${comm.id}-${index}`}
                          className="flex items-start gap-3 p-3 bg-card dark:bg-card/50 border border-border rounded-lg hover:bg-accent hover:dark:bg-accent/50 transition"
                        >
                          <MessageSquare className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium text-sm text-foreground capitalize">{typeLabel}</p>
                              <Badge variant={statusVariant} className="text-xs flex-shrink-0">
                                {statusLabel}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 break-words">
                              {description}
                            </p>
                            <p className="text-xs text-muted-foreground/80 mt-2">
                              {tt("hardCollection.dialogs.caseDetails.activity.by", "By")} {author} • {displayedDate}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </TabsContent>

            {/* DOCUMENTS TAB */}
            <TabsContent value="documents" className="space-y-6 pb-4">
              <div className="border border-border rounded-lg p-4 bg-white dark:bg-card">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg">
                    {tt("hardCollection.dialogs.caseDetails.documents.title", "Case Documents")}
                  </h3>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700" 
                    size="sm"
                    disabled={isUploadingDocument}
                    onClick={() => document.getElementById('document-upload-input')?.click()}
                  >
                    {isUploadingDocument ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {tt("common.uploading", "Uploading...")}
                      </>
                    ) : (
                      tt("hardCollection.dialogs.caseDetails.documents.upload", "+ Upload Document")
                    )}
                  </Button>
                  <input
                    id="document-upload-input"
                    type="file"
                    className="hidden"
                    onChange={handleDocumentUpload}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx"
                  />
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {documentsLoading ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {tt("button.common_loading", "Loading documents...")}
                    </div>
                  ) : documentsError ? (
                    <p className="text-center text-xs text-destructive">{documentsError}</p>
                  ) : documents.length === 0 ? (
                    <div className="text-center py-8 text-sm text-muted-foreground">
                      {tt(
                        "hardCollection.dialogs.caseDetails.documents.empty",
                        "No documents uploaded yet.",
                      )}
                    </div>
                  ) : (
                    documents.map((doc) => {
                      
                      const fileTypeLabel = doc.fileType?.toUpperCase() || "FILE";
                      const sizeLabel = formatFileSize(doc.fileSize);
                      const dateLabel = formatDateTimeValue(doc.uploadedAt);

                      return (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between p-3 bg-card dark:bg-card/50 border border-border rounded-lg hover:bg-accent hover:dark:bg-accent/50 transition group"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="flex-shrink-0 w-10 h-10 bg-primary/10 dark:bg-primary/20 rounded flex items-center justify-center">
                              <FileIcon className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-medium text-sm text-foreground truncate">{doc.name}</p>
                                <span className="text-xs text-muted-foreground/80">{fileTypeLabel}</span>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {sizeLabel} • {dateLabel}
                              </p>
                              <p className="text-xs text-muted-foreground/80 mt-1">
                                {tt(
                                  "hardCollection.dialogs.caseDetails.documents.uploadedBy",
                                  "Uploaded by",
                                )}{" "}
                                {doc.uploadedBy || "System"}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0 opacity-0 group-hover:opacity-100 transition">
                            <Button variant="ghost" size="sm" onClick={() => handleDocumentView(doc)}>
                              {tt("button.hard_collection_view_label", "View")}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDocumentDownload(doc)}>
                              {tt("common.download", "Download")}
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="flex justify-between pt-4 border-t border-border mt-auto">
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleViewJobSheet} size="sm">
              <FileText className="h-4 w-4 mr-2" />
              {tt("hardCollection.dialogs.caseDetails.footer.jobSheet", "Job Sheet")}
            </Button>
            {canEditCases &&
              (isEditMode ? (
                <>
                  <Button
                    variant="outline"
                    onClick={handleCancelEdit}
                    disabled={isLoading}
                    size="sm"
                  >
                    <X className="h-4 w-4 mr-2" />
                    {tt("button.cancel", "Cancel")}
                  </Button>
                  <Button onClick={handleEditToggle} disabled={isLoading} size="sm">
                    <Save className="h-4 w-4 mr-2" />
                    {isLoading ? tt("button.saving", "Saving...") : tt("button.save", "Save")}
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={handleEditToggle} size="sm">
                  <Edit className="h-4 w-4 mr-2" />
                  {tt("button.edit", "Edit")}
                </Button>
              ))}
          </div>
          <Button variant="outline" onClick={handleClose} size="sm">
            {tt("button.close", "Close")}
          </Button>
        </DialogFooter>

        {selectedCase && (
          <CallingDialog
            isOpen={isCallingDialogOpen}
            onClose={() => setIsCallingDialogOpen(false)}
            onCallComplete={handleCallComplete}
            contactName={selectedCase?.debtorName || ""}
            phoneNumber={selectedCase?.debtorPhone || t("label.not_available")}
            accountId={selectedCase?.id || ""}
            contactInfo={{
              email: selectedCase?.debtorEmail,
              company: selectedCase?.accountNumber,
            }}
            dispositionStatuses={caseStatuses as any}
            moduleId={hardCollectionModuleId}
          />
        )}

        {/* Add Note Dialog */}
        <Dialog open={showAddNoteDialog} onOpenChange={setShowAddNoteDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{tt("hardCollection.dialogs.caseDetails.notes.addTitle", "Add Note")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="note-title">{tt("hardCollection.dialogs.caseDetails.notes.title", "Title")} *</Label>
                <Input
                  id="note-title"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={tt("hardCollection.dialogs.caseDetails.notes.titlePlaceholder", "Enter note title")}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note-type">{tt("hardCollection.dialogs.caseDetails.notes.type", "Type")}</Label>
                <Select value={noteType} onValueChange={setNoteType}>
                  <SelectTrigger id="note-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="note">{tt("hardCollection.dialogs.caseDetails.notes.types.note", "Note")}</SelectItem>
                    <SelectItem value="action">{tt("hardCollection.dialogs.caseDetails.notes.types.action", "Action")}</SelectItem>
                    <SelectItem value="follow-up">{tt("hardCollection.dialogs.caseDetails.notes.types.followUp", "Follow-up")}</SelectItem>
                    <SelectItem value="payment">{tt("hardCollection.dialogs.caseDetails.notes.types.payment", "Payment")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="note-content">{tt("hardCollection.dialogs.caseDetails.notes.content", "Content")} *</Label>
                <Textarea
                  id="note-content"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder={tt("hardCollection.dialogs.caseDetails.notes.contentPlaceholder", "Enter note details")}
                  rows={5}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  
                  setShowAddNoteDialog(false);
                  setNoteTitle("");
                  setNoteContent("");
                  setNoteType("note");
                }}
                disabled={isSavingNote}
              >
                {tt("button.cancel", "Cancel")}
              </Button>
              <Button onClick={handleSaveNote} disabled={isSavingNote}>
                {isSavingNote ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {tt("button.saving", "Saving...")}
                  </>
                ) : (
                  tt("button.save", "Save")
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

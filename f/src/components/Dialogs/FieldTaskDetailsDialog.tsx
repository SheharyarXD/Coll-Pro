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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import apiClient from "@/lib/api";
import { formatTime } from "@/utils/hardCollectionUtils";
import {
  AlertCircle,
  Calendar,
  Camera,
  CheckCircle,
  Clock,
  Download,
  Edit,
  FileText,
  History,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Route,
  Share2,
  Trash2,
  User,
  X,
  XCircle
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useHardCollectionContext } from "../../contexts/HardCollectionContext";
import { useLanguage } from "../../contexts/LanguageContext";

/**
 * Field task details dialog component
 *
 * Displays comprehensive information about a selected field task
 */
export const FieldTaskDetailsDialog: React.FC = () => {
  const { state, dispatch } = useHardCollectionContext();
  const { selectedFieldTask, showFieldTaskDetails } = state;
  const { toast } = useToast();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState("details");
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingAttachments, setLoadingAttachments] = useState(false);
  const [imageBlobUrls, setImageBlobUrls] = useState<Record<number, string>>({});

  // Fetch attachments when task is loaded
  useEffect(() => {
    if (selectedFieldTask?.id) {
      fetchAttachments();
    }
  }, [selectedFieldTask]);

  const fetchAttachments = async () => {
    
    if (!selectedFieldTask?.id) return;
    
    setLoadingAttachments(true);
    try {
      const response = await apiClient.get(
        API_ENDPOINTS.FIELD_VISIT_TASK_ATTACHMENTS(selectedFieldTask.id)
      );
      if (response.success && response.data) {
        const attachmentList = Array.isArray(response.data) ? response.data : [];
        setAttachments(attachmentList);
        
        // Fetch blob URLs for images with authentication
        const blobUrls: Record<number, string> = {};
        for (const attachment of attachmentList) {
          if (attachment.fileType === 'image') {
            try {
              const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
              const imageResponse = await fetch(
                API_ENDPOINTS.FIELD_VISIT_ATTACHMENT_DOWNLOAD(attachment.id),
                {
                  headers: {
                    'Authorization': `Bearer ${token?.replace(/^[\"']?(.*)[\"\']?$/, '$1').trim()}`
                  }
                }
              );
              if (imageResponse.ok) {
                const blob = await imageResponse.blob();
                blobUrls[attachment.id] = URL.createObjectURL(blob);
              }
            } catch (err) {
              console.error(`Failed to fetch image ${attachment.id}:`, err);
            }
          }
        }
        setImageBlobUrls(blobUrls);
      } else if (!response.success) {
        // Handle API errors
        const isForbidden = response.statusCode === 403 || response.error?.includes('Access denied');
        if (isForbidden) {
          toast({
            title: t("message.access_denied"),
            description: t("message.you_need_director_or_field_agent_role_to_view_attachments"),
            variant: "destructive",
          });
        }
        setAttachments([]);
      }
    } catch (error: any) {
      console.error('Failed to fetch attachments:', error);
      setAttachments([]);
    } finally {
      setLoadingAttachments(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    
    const file = e.target.files?.[0];
    if (!file || !selectedFieldTask?.id) return;

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: t("message.error") || "Error",
        description: t("message.file_size_must_be_less_than_10mb"),
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', `${file.name} uploaded from field visit`);
    formData.append('attachmentType', file.type.startsWith('image/') ? 'photo' : 'document');

    setUploading(true);
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.FIELD_VISIT_TASK_ATTACHMENTS(selectedFieldTask.id),
        formData
      );

      if (response.success) {
        toast({
          title: t("button.agent_tracker_success") || "Success",
          description: t("message.file_uploaded_successfully"),
        });
        fetchAttachments();
      } else {
        // Handle API errors
        const isForbidden = response.statusCode === 403 || response.error?.includes('Access denied');
        const errorMessage = isForbidden
          ? "You need Director or Field Agent role to upload attachments."
          : response.error || "Failed to upload file";
        toast({
          title: t("message.error") || "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Upload failed:', error);
      toast({
        title: t("message.error") || "Error",
        description: t("message.failed_to_upload_file"),
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const handleDownloadAttachment = async (attachment: any) => {
    
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
      const response = await fetch(
        API_ENDPOINTS.FIELD_VISIT_ATTACHMENT_DOWNLOAD(attachment.id),
        {
          headers: {
            'Authorization': `Bearer ${token?.replace(/^[\"']?(.*)[\"\']?$/, '$1').trim()}`
          }
        }
      );
      
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = attachment.originalName || `attachment-${attachment.id}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else if (response.status === 403) {
        toast({
          title: t("message.access_denied"),
          description: t("message.you_need_director_or_field_agent_role_to_download_attachment"),
          variant: "destructive",
        });
        return;
      } else {
        throw new Error('Download failed');
      }
    } catch (error: any) {
      console.error('Download failed:', error);
      const errorMessage = error?.response?.status === 403 || error?.statusCode === 403
        ? "You need Director or Field Agent role to download attachments."
        : "Failed to download file";
      toast({
        title: t("message.error") || "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleDeleteAttachment = async (attachmentId: number) => {
    
    if (!confirm("Are you sure you want to delete this attachment?")) return;

    try {
      // Cleanup blob URL if it exists
      if (imageBlobUrls[attachmentId]) {
        URL.revokeObjectURL(imageBlobUrls[attachmentId]);
        setImageBlobUrls(prev => {
          const newUrls = { ...prev };
          delete newUrls[attachmentId];
          return newUrls;
        });
      }

      const response = await apiClient.delete(
        API_ENDPOINTS.FIELD_VISIT_ATTACHMENT_DELETE(attachmentId)
      );

      if (response.success) {
        toast({
          title: t("button.agent_tracker_success") || "Success",
          description: t("message.attachment_deleted_successfully"),
        });
        fetchAttachments();
      } else {
        // Handle API errors
        const isForbidden = response.statusCode === 403 || response.error?.includes('Access denied');
        const errorMessage = isForbidden
          ? "You need Director or Field Agent role to delete attachments."
          : response.error || "Failed to delete attachment";
        toast({
          title: t("message.error") || "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Delete failed:', error);
      toast({
        title: t("message.error") || "Error",
        description: t("message.failed_to_delete_attachment"),
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    dispatch({ type: "SET_SHOW_FIELD_TASK_DETAILS", payload: false });
    dispatch({ type: "SET_SELECTED_FIELD_TASK", payload: null });
    setAttachments([]);
    // Cleanup blob URLs to prevent memory leaks
    Object.values(imageBlobUrls).forEach(url => URL.revokeObjectURL(url));
    setImageBlobUrls({});
  };

  const handleEdit = () => {
    dispatch({ type: "SET_SHOW_EDIT_FIELD_TASK", payload: true });
    handleClose();
  };

  const handleDelete = () => {
    
    // In a real implementation, this would show a confirmation dialog
    toast({
      title: t("message.task_deleted"),
      description: t("message.task_deleted_success"),
      duration: 3000,
    });
    handleClose();
  };

  const handleNavigate = () => {
    if (selectedFieldTask?.coordinates) {
      const { latitude, longitude } = selectedFieldTask.coordinates;
      const url = `https://maps.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, "_blank");
    }
  };

  const handleStartVisit = () => {
    
    toast({
      title: t("message.visit_started"),
      description: t("message.gps_enabled"),
      duration: 3000,
    });
  };

  const handleCompleteVisit = () => {
    
    toast({
      title: t("message.visit_completed"),
      description: t("message.report_ready"),
      duration: 3000,
    });
  };

  if (!selectedFieldTask) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return CheckCircle;
      case "cancelled":
        return XCircle;
      case "in_progress":
        return AlertCircle;
      case "scheduled":
        return Clock;
      default:
        return Clock;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600";
      case "cancelled":
        return "text-red-600";
      case "in_progress":
        return "text-orange-600";
      case "scheduled":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-red-600 bg-red-50";
      case "high":
        return "text-orange-600 bg-orange-50";
      case "medium":
        return "text-yellow-600 bg-yellow-50";
      case "low":
        return "text-green-600 bg-green-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const StatusIcon = getStatusIcon(selectedFieldTask.status);

  return (
    <Dialog open={showFieldTaskDetails} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              <span>{t("label.details_title")}</span>
              <Badge variant="outline" className="ml-2">
                {selectedFieldTask.id}
              </Badge>
            </DialogTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={handleEdit}>
                <Edit className="h-4 w-4 mr-1" />
                {t("button.edit")}
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-1" />
                {t("button.label_delete")}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Quick Actions */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <StatusIcon
                className={`h-8 w-8 ${getStatusColor(selectedFieldTask.status)}`}
              />
              <div>
                <h3 className="font-semibold text-lg">
                  {selectedFieldTask.debtorName}
                </h3>
                <p className="text-sm text-gray-600">
                  {new Date(
                    selectedFieldTask.scheduledDate,
                  ).toLocaleDateString()}{" "}
                  - {formatTime(selectedFieldTask.scheduledTime)}
                </p>
              </div>
              <Badge className={getPriorityColor(selectedFieldTask.priority)}>
                {selectedFieldTask.priority}
              </Badge>
            </div>

            <div className="flex items-center space-x-2">
              {selectedFieldTask.status === "scheduled" && (
                <Button onClick={handleStartVisit}>
                  <Navigation className="h-4 w-4 mr-2" />
                  {t("button.start_visit")}
                </Button>
              )}
              {selectedFieldTask.status === "in_progress" && (
                <Button onClick={handleCompleteVisit}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {t("button.field_visit_actions_complete")}
                </Button>
              )}
              <Button variant="outline" onClick={handleNavigate}>
                <Route className="h-4 w-4 mr-2" />
                {t("button.navigate")}
              </Button>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="details">{t("button.details")}</TabsTrigger>
              <TabsTrigger value="history">{t("label.history")}</TabsTrigger>
              <TabsTrigger value="reports">{t("label.reports")}</TabsTrigger>
              <TabsTrigger value="documents">{t("label.documents")}</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Task Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <FileText className="h-5 w-5" />
                      <span>{t("label.task_information")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">{t("label.field_visit_details_case_number")}</p>
                        <p className="font-medium">
                          {selectedFieldTask.caseId}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">{t("label.visit_type")}</p>
                        <Badge variant="outline">
                          {selectedFieldTask.visitType}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">
                          {t("label.scheduled_date")}
                        </p>
                        <p className="font-medium flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(
                            selectedFieldTask.scheduledDate,
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">{t("label.calls_field_visit_form_time")}</p>
                        <p className="font-medium flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {formatTime(selectedFieldTask.scheduledTime)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">
                          {t("label.estimated_duration")}
                        </p>
                        <p className="font-medium">
                          {selectedFieldTask.estimatedDuration} {t("label.common_minutes")}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">
                          {t("label.expected_amount")}
                        </p>
                        <p className="font-medium text-green-600">
                          {selectedFieldTask.expectedAmount?.toLocaleString()}{" "}
                          {t("label.currency")}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-gray-600">{t("label.instructions")}</p>
                      <p className="text-sm mt-1 p-2 bg-gray-50 rounded">
                        {selectedFieldTask.instructions}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Debtor Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>{t("label.debtor_info")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">{t("label.debtor_full_name")}</p>
                      <p className="font-medium text-lg">
                        {selectedFieldTask.debtorName}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">{t("label.phone_number")}</p>
                      <p className="font-medium flex items-center">
                        <Phone className="h-4 w-4 mr-1" />
                        {selectedFieldTask.debtorPhone}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">{t("label.address")}</p>
                      <p className="text-sm flex items-start">
                        <MapPin className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                        {selectedFieldTask.debtorAddress}
                      </p>
                    </div>

                    {selectedFieldTask.coordinates && (
                      <div>
                        <p className="text-sm text-gray-600">
                          {t("label.coordinates")}
                        </p>
                        <p className="text-sm font-mono">
                          {selectedFieldTask.coordinates.latitude},{" "}
                          {selectedFieldTask.coordinates.longitude}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Agent Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>{t("label.agent_info")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">{t("label.assigned_agent")}</p>
                      <p className="font-medium">
                        {selectedFieldTask.assignedAgent || t("label.not_assigned")}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">{t("label.assigned_date")}</p>
                      <p className="font-medium">
                        {selectedFieldTask.assignedDate
                          ? new Date(
                              selectedFieldTask.assignedDate,
                            ).toLocaleDateString()
                          : t("label.not_assigned")}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">{t("label.created_by")}</p>
                      <p className="font-medium">
                        {selectedFieldTask.createdBy}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">{t("label.created_date")}</p>
                      <p className="font-medium">
                        {new Date(
                          selectedFieldTask.createdDate,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Status and Progress */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <AlertCircle className="h-5 w-5" />
                      <span>{t("label.status_progress")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">{t("label.current_status")}</p>
                      <div className="flex items-center space-x-2">
                        <StatusIcon
                          className={`h-5 w-5 ${getStatusColor(selectedFieldTask.status)}`}
                        />
                        <Badge variant="outline">
                          {selectedFieldTask.status}
                        </Badge>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">
                        {t("label.last_update")}
                      </p>
                      <p className="font-medium">
                        {new Date(
                          selectedFieldTask.updatedDate,
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    {selectedFieldTask.status === "in_progress" && (
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800 font-medium">
                          {t("label.in_progress_message")}
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          {t("label.agent_at_location")}
                        </p>
                      </div>
                    )}

                    {selectedFieldTask.status === "completed" && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <p className="text-sm text-green-800 font-medium">
                          {t("message.visit_completed")}
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          {t("label.report_available")}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <History className="h-5 w-5" />
                    <span>{t("label.visit_history")}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedFieldTask.visitHistory?.length > 0 ? (
                      selectedFieldTask.visitHistory.map(
                        (visit: any, index: number) => (
                          <div
                            key={index}
                            className="border-l-2 border-blue-200 pl-4 pb-4"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium">
                                {visit.visitResult}
                              </h4>
                              <Badge variant="outline">
                                {new Date(visit.visitDate).toLocaleDateString()}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {visit.remarks}
                            </p>
                            {visit.paymentReceived && (
                              <p className="text-sm text-green-600 mt-1">
                                {t("label.payment")}: {visit.paymentReceived.toLocaleString()}{" "}
                                {t("label.currency")}
                              </p>
                            )}
                          </div>
                        ),
                      )
                    ) : (
                      <p className="text-center text-gray-500 py-8">
                        {t("label.no_visits_yet")}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>{t("label.reports")}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">{t("label.no_reports")}</p>
                    <Button variant="outline" className="mt-4">
                      <Download className="h-4 w-4 mr-2" />
                      {t("button.create_report")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Camera className="h-5 w-5" />
                    <span>{t("label.documents")}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Upload Section */}
                  <div className="mb-6">
                    <Input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      disabled={uploading}
                    />
                    <Label
                      htmlFor="file-upload"
                      className={`cursor-pointer inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t("label.uploading")}
                        </>
                      ) : (
                        <>
                          <Camera className="h-4 w-4 mr-2" />
                          {t("button.upload_document") || "Upload Document"}
                        </>
                      )}
                    </Label>
                    <p className="text-xs text-gray-500 mt-2">
                      {t("label.supported_images_jpg_png_gif_and_pdf_files_max_10mb")}
                    </p>
                  </div>

                  {/* Loading State */}
                  {loadingAttachments && (
                    <div className="text-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">{t("label.loading_attachments")}</p>
                    </div>
                  )}

                  {/* Attachments Grid */}
                  {!loadingAttachments && attachments.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {attachments.map((attachment) => (
                        <div key={attachment.id} className="relative group">
                          <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                            {attachment.fileType === 'image' ? (
                              imageBlobUrls[attachment.id] ? (
                                <img
                                  src={imageBlobUrls[attachment.id]}
                                  alt={attachment.originalName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                                </div>
                              )
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-4">
                                <FileText className="h-12 w-12 text-gray-400 mb-2" />
                                <span className="text-xs text-gray-500 text-center">
                                  {attachment.originalName?.split('.').pop()?.toUpperCase() || 'FILE'}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Overlay with actions */}
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleDownloadAttachment(attachment)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteAttachment(attachment.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {/* File info */}
                          <div className="mt-2">
                            <p className="text-xs font-medium truncate" title={attachment.originalName}>
                              {attachment.originalName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {(attachment.fileSize / 1024).toFixed(1)} {t("label.kb")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {!loadingAttachments && attachments.length === 0 && (
                    <div className="text-center py-8">
                      <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">{t("label.no_documents") || "No documents uploaded yet"}</p>
                      <p className="text-sm text-gray-400 mt-2">{t("label.upload_photos_or_documents_using_the_button_above")}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t("button.close")}
          </Button>
          <Button>
            <Share2 className="h-4 w-4 mr-2" />
            {t("button.share_1bjem7")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

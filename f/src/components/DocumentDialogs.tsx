/**
 * DOCUMENT MANAGEMENT DIALOGS
 * ==================================================================
 *
 * Professional dialogs for document mimport { useLanguage } from "../contexts/LanguageContext";
anagement:
 * - Create New Document Dialog
 * - Upload Document Dialog
 * - Document Editor Dialog
 * - View Document Dialog
 *
 * These dialogs provide comprehensive document management functionality
 * with validation, templates, and professional UI.
 */

import React from "react";
import {
  Upload,
  Plus,
  Save,
  CheckCircle,
  Loader2,
  Download,
  Edit,
  Info,
  Tag,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";

import {
  LegalDocument,
  DocumentType,
  DebtorCase,
} from "../types/legal-document";
import {useLanguage} from "@/contexts/LanguageContext.tsx";

interface DocumentDialogsProps {
  // Dialog states
  showCreateDocumentDialog: boolean;
  setShowCreateDocumentDialog: (show: boolean) => void;
  showUploadDialog: boolean;
  setShowUploadDialog: (show: boolean) => void;
  showDocumentEditor: boolean;
  setShowDocumentEditor: (show: boolean) => void;
  selectedDocument: LegalDocument | null;
  setSelectedDocument: (doc: LegalDocument | null) => void;

  // Document form states
  documentTitle: string;
  setDocumentTitle: (title: string) => void;
  documentType: DocumentType;
  setDocumentType: (type: DocumentType) => void;
  documentContent: string;
  setDocumentContent: (content: string) => void;
  documentDescription: string;
  setDocumentDescription: (desc: string) => void;
  selectedTemplate: string;
  setSelectedTemplate: (template: string) => void;
  associatedCaseId: string;
  setAssociatedCaseId: (id: string) => void;

  // Upload states
  uploadedFile: File | null;
  setUploadedFile: (file: File | null) => void;
  uploadProgress: number;
  isUploading: boolean;

  // Editor states
  editingDocument: LegalDocument | null;
  autoSaveStatus: string;
  loading: boolean;

  // Data
  cases: DebtorCase[];

  // Handlers
  handleCreateNewDocument: () => void;
  handleTemplateSelect: (template: string) => void;
  handleFileUpload: (file: File) => void;
  handleUploadDocument: () => void;
  handleSaveDocument: (saveAsDraft: boolean) => void;
  handleCloseEditor: (force: boolean) => void;
  handleInsertPlaceholder: (placeholder: string) => void;
  handleDocumentDownload: (doc: LegalDocument) => void;
  handleDocumentEdit: (doc: LegalDocument) => void;

  // Utilities
  formatFileSize: (bytes: number) => string;
  formatDate: (dateString: string) => string;
  getDocumentStatusColor: (status: string) => string;
}

export const DocumentDialogs: React.FC<DocumentDialogsProps> = ({
  showCreateDocumentDialog,
  setShowCreateDocumentDialog,
  showUploadDialog,
  setShowUploadDialog,
  showDocumentEditor,
  setShowDocumentEditor,
  selectedDocument,
  setSelectedDocument,
  documentTitle,
  setDocumentTitle,
  documentType,
  setDocumentType,
  documentContent,
  setDocumentContent,
  documentDescription,
  setDocumentDescription,
  selectedTemplate,
  setSelectedTemplate,
  associatedCaseId,
  setAssociatedCaseId,
  uploadedFile,
  setUploadedFile,
  uploadProgress,
  isUploading,
  editingDocument,
  autoSaveStatus,
  loading,
  cases,
  handleCreateNewDocument,
  handleTemplateSelect,
  handleFileUpload,
  handleUploadDocument,
  handleSaveDocument,
  handleCloseEditor,
  handleInsertPlaceholder,
  handleDocumentDownload,
  handleDocumentEdit,
  formatFileSize,
  formatDate,
  getDocumentStatusColor,
}) => {
  const { t } = useLanguage();
  return (
    <>
      {/* Create New Document Dialog */}
      <Dialog
        open={showCreateDocumentDialog}
        onOpenChange={setShowCreateDocumentDialog}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("label.create_new_document")}</DialogTitle>
            <DialogDescription>
              {t("label.start_with_a_template_or_create_a_blank_document")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newDocTitle">{t("label.document_title")}</Label>
              <Input
                id="newDocTitle"
                placeholder={t("label.e_g_demand_letter_john_doe")}
                value={documentTitle}
                onChange={(e) => setDocumentTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newDocType">{t("label.document_type")}</Label>
              <Select
                value={documentType}
                onValueChange={(value) =>
                  setDocumentType(value as DocumentType)
                }
              >
                <SelectTrigger id="newDocType">
                  <SelectValue placeholder={t("label.select_document_type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="demand_letter">{t("label.demand_letter")}</SelectItem>
                  <SelectItem value="court_filing">{t("label.court_filing")}</SelectItem>
                  <SelectItem value="motion">{t("label.motion")}</SelectItem>
                  <SelectItem value="contract">{t("label.contract")}</SelectItem>
                  <SelectItem value="correspondence">{t("label.correspondence")}</SelectItem>
                  <SelectItem value="evidence">{t("label.evidence")}</SelectItem>
                  <SelectItem value="other">{t("label.other")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newDocTemplate">
                {t("label.start_with_template_optional")}
              </Label>
              <Select
                value={selectedTemplate}
                onValueChange={handleTemplateSelect}
              >
                <SelectTrigger id="newDocTemplate">
                  <SelectValue placeholder={t("label.select_a_template_or_start_blank")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t("label.blank_document")}</SelectItem>
                  <SelectItem value="demand_letter">
                    {t("label.demand_letter_template")}
                  </SelectItem>
                  <SelectItem value="complaint">
                    {t("label.civil_complaint_template")}
                  </SelectItem>
                  <SelectItem value="motion">{t("label.motion_template")}</SelectItem>
                  <SelectItem value="settlement_agreement">
                    {t("label.settlement_agreement_template")}
                  </SelectItem>
                  <SelectItem value="contract">{t("label.contract_template")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newDocCase">{t("label.associate_with_case_optional")}</Label>
              <Select
                value={associatedCaseId}
                onValueChange={setAssociatedCaseId}
              >
                <SelectTrigger id="newDocCase">
                  <SelectValue placeholder={t("label.select_a_case_optional")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t("label.no_case_association")}</SelectItem>
                  {cases.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.caseNumber} - {c.debtorName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="newDocDescription">{t("label.description_optional")}</Label>
              <Textarea
                id="newDocDescription"
                placeholder={t("label.brief_description_of_the_document")}
                value={documentDescription}
                onChange={(e) => setDocumentDescription(e.target.value)}
                rows={3}
              />
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                {t("label.you_can_edit_the_document_content_in_the_document_editor_aft")}
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDocumentDialog(false);
                setDocumentTitle("");
                setDocumentType("demand_letter");
                setSelectedTemplate("");
                setAssociatedCaseId("");
                setDocumentDescription("");
              }}
            >
              {t("button.cancel")}
            </Button>
            <Button onClick={handleCreateNewDocument}>
              <Plus className="mr-2 h-4 w-4" />
              {t("button.create_and_edit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Document Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("button.upload_document")}</DialogTitle>
            <DialogDescription>
              {t("label.upload_a_document_file_pdf_doc_docx_txt_jpg_png_max_10mb")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="uploadFile">{t("label.select_file")}</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <input
                  id="uploadFile"
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload(file);
                    }
                  }}
                  className="hidden"
                />
                <label htmlFor="uploadFile" className="cursor-pointer">
                  <Upload className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                  {uploadedFile ? (
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatFileSize(uploadedFile.size)} {t("label.click_to_change")}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {t("label.click_to_upload_or_drag_and_drop")}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {t("label.pdf_doc_docx_txt_jpg_png_max_10mb")}
                      </p>
                    </div>
                  )}
                </label>
              </div>

              {isUploading && (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-xs text-center text-gray-500">
                    {t("label.uploading")} {uploadProgress}%
                  </p>
                </div>
              )}
            </div>

            {uploadedFile && !isUploading && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="uploadDocTitle">{t("label.document_title")}</Label>
                  <Input
                    id="uploadDocTitle"
                    placeholder={t("label.e_g_contract_agreement")}
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="uploadDocType">{t("label.document_type")}</Label>
                  <Select
                    value={documentType}
                    onValueChange={(value) =>
                      setDocumentType(value as DocumentType)
                    }
                  >
                    <SelectTrigger id="uploadDocType">
                      <SelectValue placeholder={t("label.select_document_type")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demand_letter">
                        {t("label.demand_letter")}
                      </SelectItem>
                      <SelectItem value="court_filing">{t("label.court_filing")}</SelectItem>
                      <SelectItem value="motion">{t("label.motion")}</SelectItem>
                      <SelectItem value="contract">{t("label.contract")}</SelectItem>
                      <SelectItem value="correspondence">
                        {t("label.correspondence")}
                      </SelectItem>
                      <SelectItem value="evidence">{t("label.evidence")}</SelectItem>
                      <SelectItem value="other">{t("label.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="uploadDocCase">
                    {t("label.associate_with_case_optional")}
                  </Label>
                  <Select
                    value={associatedCaseId}
                    onValueChange={setAssociatedCaseId}
                  >
                    <SelectTrigger id="uploadDocCase">
                      <SelectValue placeholder={t("label.select_a_case_optional")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t("label.no_case_association")}</SelectItem>
                      {cases.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.caseNumber} - {c.debtorName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="uploadDocDescription">
                    {t("label.description_optional")}
                  </Label>
                  <Textarea
                    id="uploadDocDescription"
                    placeholder={t("label.brief_description_of_the_document")}
                    value={documentDescription}
                    onChange={(e) => setDocumentDescription(e.target.value)}
                    rows={3}
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                
                setShowUploadDialog(false);
                setUploadedFile(null);
                setDocumentTitle("");
                setDocumentType("demand_letter");
                setAssociatedCaseId("");
                setDocumentDescription("");
                setDocumentContent("");
              }}
            >
              {t("button.cancel")}
            </Button>
            <Button
              onClick={handleUploadDocument}
              disabled={!uploadedFile || isUploading || !documentTitle.trim()}
            >
              <Upload className="mr-2 h-4 w-4" />
              {t("button.upload_document")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document Editor Dialog */}
      <Dialog
        open={showDocumentEditor}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseEditor(false);
          }
        }}
      >
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>
                {editingDocument ? "Edit Document" : "Create New Document"}
              </span>
              {autoSaveStatus && (
                <Badge variant="outline" className="text-xs">
                  {autoSaveStatus}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              {editingDocument
                ? `Editing: ${editingDocument.title}`
                : "Create a new legal document with templates and placeholders"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Document Metadata */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="document-title">{t("label.document_title")}</Label>
                <Input
                  id="document-title"
                  placeholder={t("label.e_g_demand_letter_john_doe")}
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="document-type">{t("label.document_type")}</Label>
                <Select
                  value={documentType}
                  onValueChange={(value) =>
                    setDocumentType(value as DocumentType)
                  }
                >
                  <SelectTrigger id="document-type">
                    <SelectValue placeholder={t("label.select_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="demand_letter">{t("label.demand_letter")}</SelectItem>
                    <SelectItem value="court_filing">{t("label.court_filing")}</SelectItem>
                    <SelectItem value="motion">{t("label.motion")}</SelectItem>
                    <SelectItem value="contract">{t("label.contract")}</SelectItem>
                    <SelectItem value="correspondence">
                      {t("label.correspondence")}
                    </SelectItem>
                    <SelectItem value="evidence">{t("label.evidence")}</SelectItem>
                    <SelectItem value="other">{t("label.other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="document-template">{t("label.template_title")}</Label>
                <Select
                  value={selectedTemplate}
                  onValueChange={handleTemplateSelect}
                >
                  <SelectTrigger id="document-template">
                    <SelectValue placeholder={t("label.select_template_optional")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t("label.blank_current_content")}</SelectItem>
                    <SelectItem value="demand_letter">
                      {t("label.demand_letter_template")}
                    </SelectItem>
                    <SelectItem value="complaint">
                      {t("label.civil_complaint_template")}
                    </SelectItem>
                    <SelectItem value="motion">{t("label.motion_template")}</SelectItem>
                    <SelectItem value="settlement_agreement">
                      {t("label.settlement_agreement_template")}
                    </SelectItem>
                    <SelectItem value="contract">{t("label.contract_template")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="document-case">{t("label.associated_case")}</Label>
                <Select
                  value={associatedCaseId}
                  onValueChange={setAssociatedCaseId}
                >
                  <SelectTrigger id="document-case">
                    <SelectValue placeholder={t("label.select_case_optional")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t("label.no_case_association")}</SelectItem>
                    {cases.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.caseNumber} - {c.debtorName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="document-description">{t("label.description")}</Label>
              <Input
                id="document-description"
                placeholder={t("label.brief_description")}
                value={documentDescription}
                onChange={(e) => setDocumentDescription(e.target.value)}
              />
            </div>

            {/* Placeholder Insertion Toolbar */}
            <div className="border rounded-lg p-3 bg-gray-50">
              <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                {t("label.quick_insert_placeholders")}
              </Label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertPlaceholder("[DATE]")}
                >
                  {t("button.date")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertPlaceholder("[DEBTOR_NAME]")}
                >
                  {t("button.debtor_name")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertPlaceholder("[DEBT_AMOUNT]")}
                >
                  {t("button.debt_amount")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertPlaceholder("[CASE_NUMBER]")}
                >
                  {t("button.case_number")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertPlaceholder("[ATTORNEY_NAME]")}
                >
                  {t("button.attorney_name")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleInsertPlaceholder("[COURT_NAME]")}
                >
                  {t("button.court_name")}
                </Button>
              </div>
            </div>

            {/* Document Content Editor */}
            <div className="space-y-2">
              <Label htmlFor="document-content">{t("label.document_content")}</Label>
              <Textarea
                id="document-content"
                placeholder={t("label.enter_document_content_here")}
                value={documentContent}
                onChange={(e) => setDocumentContent(e.target.value)}
                rows={20}
                className="font-mono text-sm"
              />
              <p className="text-xs text-gray-500">
                {documentContent.length} {t("label.characters")}{" "}
                {documentContent.split(/\s+/).filter(Boolean).length} {t("label.words")}
              </p>
            </div>
          </div>

          <DialogFooter className="flex justify-between items-center">
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSaveDocument(true)}
                disabled={loading}
              >
                <Save className="mr-2 h-4 w-4" />
                {t("button.save_as_draft")}
              </Button>
            </div>
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleCloseEditor(false)}
              >
                {t("button.cancel")}
              </Button>
              <Button
                type="button"
                onClick={() => handleSaveDocument(false)}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("button.saving")}
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    {t("button.save_and_submit")}
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Document Dialog */}
      <Dialog
        open={!!selectedDocument}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedDocument(null);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedDocument?.title}</span>
              <div className="flex items-center space-x-2">
                <Badge
                  className={getDocumentStatusColor(
                    selectedDocument?.status || "draft",
                  )}
                >
                  {selectedDocument?.status}
                </Badge>
                <Badge variant="outline">{selectedDocument?.type}</Badge>
              </div>
            </DialogTitle>
            <DialogDescription>
              {selectedDocument?.description || "No description available"}
            </DialogDescription>
          </DialogHeader>

          {selectedDocument && (
            <div className="space-y-4">
              {/* Document Metadata */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-xs text-gray-500">{t("label.created_by")}</Label>
                  <p className="text-sm font-medium">
                    {selectedDocument.createdBy}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">{t("label.created_date")}</Label>
                  <p className="text-sm font-medium">
                    {formatDate(selectedDocument.createdAt)}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">{t("label.last_updated")}</Label>
                  <p className="text-sm font-medium">
                    {formatDate(selectedDocument.updatedAt)}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-gray-500">{t("label.version")}</Label>
                  <p className="text-sm font-medium">
                    {selectedDocument.version}
                  </p>
                </div>
                {selectedDocument.caseId && (
                  <div className="col-span-2">
                    <Label className="text-xs text-gray-500">
                      {t("label.associated_case")}
                    </Label>
                    <p className="text-sm font-medium">
                      {cases.find((c) => c.id === selectedDocument.caseId)
                        ?.caseNumber || "Unknown Case"}
                    </p>
                  </div>
                )}
              </div>

              {/* Document Content */}
              <div className="space-y-2">
                <Label>{t("label.document_content_9h218")}</Label>
                <div className="border rounded-lg p-4 bg-white max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed">
                    {selectedDocument.content || "No content available"}
                  </pre>
                </div>
              </div>

              {/* Document Tags */}
              {selectedDocument.tags && selectedDocument.tags.length > 0 && (
                <div className="space-y-2">
                  <Label>{t("label.tags")}</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedDocument.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">
                        <Tag className="mr-1 h-3 w-3" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedDocument(null)}>
              {t("button.close")}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                if (selectedDocument) {
                  handleDocumentDownload(selectedDocument);
                }
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              {t("button.call_log_actions_download_button")}
            </Button>
            <Button
              onClick={() => {
                if (selectedDocument) {
                  handleDocumentEdit(selectedDocument);
                  setSelectedDocument(null);
                }
              }}
            >
              <Edit className="mr-2 h-4 w-4" />
              {t("button.edit_document")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DocumentDialogs;

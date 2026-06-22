import mammoth from "mammoth";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useLanguage } from "../../contexts/LanguageContext";

import { API_ENDPOINTS } from "@/constants";
import { apiClient } from "@/lib/api";
import { useApp } from "@/contexts/AppContext";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

import { AlertCircle, FileText, Trash2, Upload, Users } from "lucide-react";

type ValidationResult = {
  isValid: boolean;
  errors: Array<{ field: string; message: string }>;
  warnings: Array<{ field: string; message: string }>;
};

type FieldAgent = {
  id: number;
  name: string;
  username?: string;
  role?: { id: number; name?: string; slug?: string; level?: number };
};

type ContractDocumentVersion = {
  id: number;
  versionNo: number;
  contentHtml: string;
  savedAt: string;
};

type ContractDocument = {
  id: number;
  title: string;
  originalFileName: string;
  fileExt: string;
  mimeType?: string;
  fileSize?: number;
  storageUrl?: string;
  createdAt: string;
  updatedAt: string;
  currentVersion?: ContractDocumentVersion | null;
  versions?: ContractDocumentVersion[];
  fieldAgents?: FieldAgent[];
};

type AgentApiResponse = any;

const TEMPLATE_KEYWORDS = [
  { key: "{{USER_NAME}}", label: "User Name", description: "Full name of the user" },
  { key: "{{PINFL}}", label: "PINFL", description: "Personal identification number" },
  { key: "{{PASSPORT_NUMBER}}", label: "Passport Number", description: "Passport number" },
  { key: "{{CONTRACT_NUMBER}}", label: "Contract Number", description: "Contract reference number" },
  { key: "{{ADDRESS}}", label: "Address", description: "Debtor address" },
] as const;

const validateContractDocument = (contentHtml: string): ValidationResult => {
  const errors: Array<{ field: string; message: string }> = [];
  const warnings: Array<{ field: string; message: string }> = [];

  const text = (contentHtml || "").replace(/<[^>]+>/g, "").trim();
  if (!text || text.length < 100) {
    errors.push({ field: "content", message: "Document content must be at least 100 characters" });
  }

  const html = contentHtml || "";
  const recommendedNew = ["{{USER_NAME}}", "{{PASSPORT_NUMBER}}", "{{PINFL}}"]; 
  const missingNew = recommendedNew.filter((k) => !html.includes(k));
  if (missingNew.length > 0) {
    warnings.push({ field: "keywords", message: `Missing recommended keywords: ${missingNew.join(", ")}` });
  }

  const deprecatedUsed = ["{{DEBTOR_NAME}}", "{{DEBT_AMOUNT}}"].filter((k) => html.includes(k));
  if (deprecatedUsed.length > 0) {
    warnings.push({
      field: "keywords",
      message: `Deprecated keywords detected: ${deprecatedUsed.join(", ")}. Please replace with {{USER_NAME}} / {{PASSPORT_NUMBER}}.`,
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
};

export const HardCollectionContractDocumentsStepOne: React.FC = () => {
  const { t } = useLanguage();
  const {
    fieldAgents: contextFieldAgents,
    fieldAgentsLoading,
  } = useApp();
  const [documents, setDocuments] = useState<ContractDocument[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  const fieldAgents: FieldAgent[] = useMemo(() => {
    const list = Array.isArray(contextFieldAgents) ? contextFieldAgents : [];
    return list
      .map((a: any) => {
        const idNum = Number(a?.id);
        if (!Number.isFinite(idNum)) return null;
        return {
          id: idNum,
          name: String(a?.name ?? a?.username ?? a?.id ?? ""),
          username: a?.username,
          role: a?.role,
        } as FieldAgent;
      })
      .filter(Boolean) as FieldAgent[];
  }, [contextFieldAgents]);

  const loadingAgents = fieldAgentsLoading;

  const [validationByDocId, setValidationByDocId] = useState<Record<number, ValidationResult>>({});

  const [showEditor, setShowEditor] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ContractDocument | null>(null);

  const [showAgentSelect, setShowAgentSelect] = useState(false);
  const [agentSelectDoc, setAgentSelectDoc] = useState<ContractDocument | null>(null);

  const refreshDocuments = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const res = await apiClient.get<ContractDocument[]>(API_ENDPOINTS.CONTRACT_DOCUMENTS);
      if (res.success && res.data) {
        const list = Array.isArray(res.data) ? res.data : (res.data as any).data;
        const docs = Array.isArray(list) ? list : [];
        setDocuments(docs);
      } else {
        console.error("Failed to load contract documents:", res.error);
        setDocuments([]);
      }
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);


  const handleFileImport = useCallback(async (file: File) => {
    
    if (!file.name.endsWith(".doc") && !file.name.endsWith(".docx")) {
      alert("✗ Please upload a Word document (.doc or .docx)");
      return;
    }

    const fileExt = file.name.endsWith(".docx") ? "docx" : "doc";

    try {
      // 1) Convert Word -> HTML in browser
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      const contentHtml = result.value;

      // 2) Upload raw file to backend storage
      const form = new FormData();
      form.append("file", file);
      const uploadRes = await apiClient.post<{ url: string; filename: string; size: number }>(API_ENDPOINTS.UPLOAD_FILE, form);

      if (!uploadRes.success || !uploadRes.data) {
        throw new Error(uploadRes.error || "File upload failed");
      }

      // 3) Create contract document with initial version
      const title = file.name.replace(/\.[^/.]+$/, "");
      const createRes = await apiClient.post<ContractDocument>(API_ENDPOINTS.CONTRACT_DOCUMENTS, {
        title,
        originalFileName: file.name,
        fileExt,
        mimeType: file.type,
        fileSize: file.size,
        storageUrl: (uploadRes.data as any).url,
        contentHtml,
        fieldAgentIds: [],
      });

      if (!createRes.success || !createRes.data) {
        throw new Error(createRes.error || "Create contract document failed");
      }

      const created = createRes.data as any;
      setDocuments((prev) => [created, ...prev]);

      const validation = validateContractDocument(contentHtml);
      setValidationByDocId((prev) => ({ ...prev, [created.id]: validation }));

      if (!validation.isValid) {
        alert(`✗ Validation failed: ${validation.errors[0].message}`);
      } else if (validation.warnings.length > 0) {
        alert(`ℹ Warning: ${validation.warnings[0].message}`);
      } else {
        alert("✓ Contract document imported successfully");
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(`✗ Error importing document: ${msg}`);
    }
  }, []);

  const handleDelete = useCallback(async (docId: number) => {
    const ok = confirm("Delete this contract document?");
    if (!ok) return;

    const res = await apiClient.delete<{ success: boolean }>(`${API_ENDPOINTS.CONTRACT_DOCUMENTS}/${docId}`);
    if (!res.success) {
      alert(`✗ Delete failed: ${res.error || "unknown error"}`);
      return;
    }

    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  }, []);

  const openEditor = useCallback((doc: ContractDocument) => {
    setEditingDoc(doc);
    setShowEditor(true);
  }, []);

  const saveEditor = useCallback(async (docId: number, contentHtml: string) => {
    const res = await apiClient.post<ContractDocument>(
      `${API_ENDPOINTS.CONTRACT_DOCUMENTS}/${docId}/versions`,
      { contentHtml },
    );

    if (!res.success || !res.data) {
      alert(`✗ Save failed: ${res.error || "unknown error"}`);
      return;
    }

    const updatedDoc = res.data as any;
    setDocuments((prev) => prev.map((d) => (d.id === docId ? updatedDoc : d)));

    const validation = validateContractDocument(contentHtml);
    setValidationByDocId((prev) => ({ ...prev, [docId]: validation }));

    setShowEditor(false);
    setEditingDoc(null);
  }, []);

  const openAgentSelection = useCallback((doc: ContractDocument) => {
    setAgentSelectDoc(doc);
    setShowAgentSelect(true);
  }, []);

  const saveAgentSelection = useCallback(async (docId: number, userIds: number[]) => {
    const res = await apiClient.put<ContractDocument>(
      `${API_ENDPOINTS.CONTRACT_DOCUMENTS}/${docId}/field-agents`,
      { userIds },
    );

    if (!res.success || !res.data) {
      alert(`✗ Failed to save field agents: ${res.error || "unknown error"}`);
      return;
    }

    const updatedDoc = res.data as any;
    setDocuments((prev) => prev.map((d) => (d.id === docId ? updatedDoc : d)));

    setShowAgentSelect(false);
    setAgentSelectDoc(null);
  }, []);

  const emptyState = useMemo(() => {
    if (loadingDocs) return "Loading contract documents…";
    return "No contract documents yet. Upload a Word file to get started.";
  }, [loadingDocs]);

  return (
    <div className="space-y-6">
      <FileUploadZone onFileSelected={handleFileImport} />

      <Card>
        <CardHeader>
          <CardTitle>{t("label.contract_documents")}</CardTitle>
          <CardDescription>
            {t("label.step_1_import_edit_version_and_assign_field_agents")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {documents.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{emptyState}</AlertDescription>
            </Alert>
          ) : (
            <div className="grid gap-4">
              {documents.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  document={doc}
                  validation={validationByDocId[doc.id]}
                  onEdit={() => openEditor(doc)}
                  onEditFieldAgents={() => openAgentSelection(doc)}
                  onDelete={() => handleDelete(doc.id)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showEditor && editingDoc && (
        <DocumentEditorDialog
          document={editingDoc}
          isOpen={showEditor}
          onClose={() => {
            setShowEditor(false);
            setEditingDoc(null);
          }}
          onSave={(contentHtml) => saveEditor(editingDoc.id, contentHtml)}
        />
      )}

      {showAgentSelect && agentSelectDoc && (
        <FieldAgentSelectionDialog
          document={agentSelectDoc}
          isOpen={showAgentSelect}
          onClose={() => {
            setShowAgentSelect(false);
            setAgentSelectDoc(null);
          }}
          agents={fieldAgents}
          loading={loadingAgents}
          onSave={(userIds) => saveAgentSelection(agentSelectDoc.id, userIds)}
        />
      )}

      <KeywordReference />
    </div>
  );
};

const FileUploadZone: React.FC<{ onFileSelected: (file: File) => void }> = ({ onFileSelected }) => {
  const { t } = useLanguage();
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
    },
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) onFileSelected(acceptedFiles[0]);
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("label.import_word_document")}</CardTitle>
        <CardDescription>{t("label.upload_a_doc_or_docx_file")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
            isDragActive ? "border-primary bg-muted" : "border-border hover:border-border/80"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          {isDragActive ? (
            <p className="text-primary">{t("label.drop_the_file_here")}</p>
          ) : (
            <>
              <p className="font-semibold">{t("label.drag_and_drop_your_word_document_here")}</p>
              <p className="text-sm text-muted-foreground">{t("label.or_click_to_browse")}</p>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const DocumentCard: React.FC<{
  document: ContractDocument;
  validation?: ValidationResult;
  onEdit: () => void;
  onEditFieldAgents: () => void;
  onDelete: () => void;
}> = ({ document, validation, onEdit, onEditFieldAgents, onDelete }) => {
  const { t } = useLanguage();
  const agentNames = (document.fieldAgents || []).map((a) => a.name).join(", ");
  const versionCount = document.versions?.length ?? (document.currentVersion ? 1 : 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-base">{document.title}</CardTitle>
            <CardDescription className="text-xs mt-1">
              {t("label.uploaded")} {new Date(document.createdAt).toLocaleString()}
            </CardDescription>
          </div>
          <Badge>{versionCount} {t("label.version_s")}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {validation && (!validation.isValid || validation.warnings.length > 0) && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {!validation.isValid ? (
                <span className="text-destructive">{validation.errors[0]?.message}</span>
              ) : (
                <span className="text-muted-foreground">{validation.warnings[0]?.message}</span>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="bg-muted p-3 rounded-md border border-border">
          <p className="text-xs font-semibold text-muted-foreground mb-1">{t("label.assigned_field_agents")}</p>
          <p className="text-sm">
            {agentNames || <span className="text-muted-foreground italic">{t("label.no_field_agents_selected")}</span>}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{(document.fieldAgents || []).length} {t("label.selected")}</p>
        </div>

        <div className="flex gap-2">
          <Button onClick={onEdit} size="sm" variant="default" className="flex-1">
            <FileText className="w-4 h-4 mr-1" />
            {t("button.edit_document")}
          </Button>
          <Button onClick={onEditFieldAgents} size="sm" variant="outline" className="flex-1">
            <Users className="w-4 h-4 mr-1" />
            {t("button.select_field_agents")}
          </Button>
          <Button onClick={onDelete} size="sm" variant="destructive">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const DocumentEditorDialog: React.FC<{
  document: ContractDocument;
  isOpen: boolean;
  onClose: () => void;
  onSave: (contentHtml: string) => void;
}> = ({ document, isOpen, onClose, onSave }) => {
  const { t } = useLanguage();
  const [content, setContent] = useState(document.currentVersion?.contentHtml || "");
  const [showKeywords, setShowKeywords] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{t("label.edit_contract_document")} {document.title}</DialogTitle>
          <DialogDescription>{t("label.edit_your_document_and_insert_keywords")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Button onClick={() => setShowKeywords(!showKeywords)} variant="outline" className="w-full">
            {showKeywords ? "Hide Keywords" : "Show Keywords"}
          </Button>

          {showKeywords && <KeywordPanel onInsert={(k) => setContent((prev) => prev + ` ${k}`)} />}

          <ReactQuill theme="snow" value={content} onChange={setContent} modules={{ toolbar: true }} className="bg-white" />

          <Button onClick={() => onSave(content)} className="w-full">
            {t("button.save_changes")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const FieldAgentSelectionDialog: React.FC<{
  document: ContractDocument;
  isOpen: boolean;
  onClose: () => void;
  agents: FieldAgent[];
  loading: boolean;
  onSave: (userIds: number[]) => void;
}> = ({ document, isOpen, onClose, agents, loading, onSave }) => {
  const { t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    new Set((document.fieldAgents || []).map((a) => a.id)),
  );

  useEffect(() => {
    setSelectedIds(new Set((document.fieldAgents || []).map((a) => a.id)));
  }, [document]);

  const toggle = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>{t("label.select_field_agents_for")} {document.title}</DialogTitle>
          <DialogDescription>{t("label.users_with_role_level_4_field_agents")}</DialogDescription>
        </DialogHeader>

        {loading ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{t("label.loading_field_agents")}</AlertDescription>
          </Alert>
        ) : agents.length === 0 ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{t("label.no_field_agents_found")}</AlertDescription>
          </Alert>
        ) : (
          <ScrollArea className="h-96">
            <div className="space-y-2 pr-4">
              {agents.map((a) => (
                <label
                  key={a.id}
                  className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted"
                >
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={selectedIds.has(a.id)}
                    onChange={() => toggle(a.id)}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{a.name}</p>
                    <p className="text-xs text-muted-foreground">{a.username || ""}</p>
                  </div>
                </label>
              ))}
            </div>
          </ScrollArea>
        )}

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            {t("button.cancel")}
          </Button>
          <Button onClick={() => onSave(Array.from(selectedIds))}>
            {t("button.save_selection")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const KeywordReference: React.FC = () => {
  const { t } = useLanguage();
  return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{t("label.available_keywords")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-48">
            <div className="space-y-2">
              {TEMPLATE_KEYWORDS.map((k) => (
                  <div key={k.key} className="border-l-2 border-primary pl-3">
                    <p className="font-mono text-xs font-semibold text-primary">{k.key}</p>
                    <p className="text-xs text-muted-foreground">{k.description}</p>
                  </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
  )
};

const KeywordPanel: React.FC<{ onInsert: (keyword: string) => void }> = ({ onInsert }) => {
  const { t } = useLanguage();
  return (
      <div className="border border-border rounded-lg p-4 bg-muted">
        <h4 className="font-semibold mb-3">{t("label.insert_keyword")}</h4>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATE_KEYWORDS.map((k) => (
              <Button
                  key={k.key}
                  onClick={() => onInsert(k.key)}
                  size="sm"
                  variant="outline"
                  className="text-xs justify-start"
              >
                {k.label}
              </Button>
          ))}
        </div>
      </div>
  )
};

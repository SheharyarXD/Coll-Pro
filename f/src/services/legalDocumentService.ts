// Mock Legal Document Service
// This would typically connect to your backend API

import { LegalDocument } from "../types/legal-document";

class LegalDocumentService {
  private documents: Map<string, LegalDocument> = new Map();

  async getDocuments(
    filters?: any,
    currentPage?: number,
    documentsPerPage?: number,
  ): Promise<{ documents: LegalDocument[]; total: number }> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Generate mock documents
    let mockDocuments: LegalDocument[] = [
      {
        id: "doc-001",
        title: "Demand Letter - John Smith",
        type: "demand_letter" as any,
        status: "active" as any,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: "Legal Team",
        caseId: "case-001",
        debtorId: "debtor-001",
        fileSize: 245760,
        fileType: "pdf" as any,
        fileName: "demand_letter_john_smith.pdf",
        originalFileName: "demand_letter_john_smith.pdf",
        filePath: "/documents/demand_letter_john_smith.pdf",
        mimeType: "application/pdf",
        legalDeadline: new Date(
          Date.now() + 15 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        category: "legal_action" as any,
        priority: "high" as any,
        version: "2.1",
        isLatestVersion: true,
        workflowStage: "review" as any,
        accessLevel: "internal" as any,
        allowedRoles: ["lawyer", "paralegal"] as any,
        isConfidential: false,
        tags: ["urgent", "payment_overdue"],
        keywords: ["demand", "payment", "legal_action"],
        updatedBy: "Sarah Johnson",
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        uploadedBy: "Legal Team",
        uploadedAt: new Date(
          Date.now() - 5 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        description: "Formal demand letter for outstanding payment",
        documentType: "demand_letter", // Temporary fix for compatibility
      } as LegalDocument & { documentType: string },
      {
        id: "doc-002",
        title: "Court Filing - ABC Corp",
        type: "court_filing" as any,
        status: "pending_approval" as any,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: "Michael Brown",
        caseId: "case-002",
        debtorId: "debtor-002",
        fileSize: 512000,
        fileType: "pdf" as any,
        fileName: "court_filing_abc_corp.pdf",
        originalFileName: "court_filing_abc_corp.pdf",
        filePath: "/documents/court_filing_abc_corp.pdf",
        mimeType: "application/pdf",
        legalDeadline: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        category: "court_document" as any,
        priority: "high" as any,
        version: "1.3",
        isLatestVersion: true,
        workflowStage: "approval" as any,
        accessLevel: "confidential" as any,
        allowedRoles: ["lawyer"] as any,
        isConfidential: true,
        tags: ["court", "filing", "urgent"],
        keywords: ["court", "filing", "lawsuit"],
        updatedBy: "Michael Brown",
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        uploadedBy: "Michael Brown",
        uploadedAt: new Date(
          Date.now() - 3 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        description: "Court filing documents for ABC Corp case",
        documentType: "court_filing", // Temporary fix for compatibility
      } as LegalDocument & { documentType: string },
      {
        id: "doc-003",
        title: "Settlement Agreement - XYZ Ltd",
        type: "settlement_agreement" as any,
        status: "draft" as any,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: "Emily Davis",
        caseId: "case-003",
        debtorId: "debtor-003",
        fileSize: 189440,
        fileType: "docx" as any,
        fileName: "settlement_agreement_xyz_ltd.docx",
        originalFileName: "settlement_agreement_xyz_ltd.docx",
        filePath: "/documents/settlement_agreement_xyz_ltd.docx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        legalDeadline: new Date(
          Date.now() + 21 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        category: "settlement" as any,
        priority: "medium" as any,
        version: "1.0",
        isLatestVersion: true,
        workflowStage: "creation" as any,
        accessLevel: "internal" as any,
        allowedRoles: ["lawyer", "paralegal"] as any,
        isConfidential: false,
        tags: ["settlement", "negotiation"],
        keywords: ["settlement", "agreement", "payment_plan"],
        updatedBy: "Emily Davis",
        updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        uploadedBy: "Emily Davis",
        uploadedAt: new Date(
          Date.now() - 1 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        description: "Settlement agreement draft for XYZ Ltd",
        documentType: "settlement_agreement", // Temporary fix for compatibility
      } as LegalDocument & { documentType: string },
    ];

    // Filter by caseId if provided
    if (filters?.caseId) {
      mockDocuments = mockDocuments.filter(
        (doc) => doc.caseId === filters.caseId,
      );
    }

    // Filter by status if provided
    if (filters?.status) {
      mockDocuments = mockDocuments.filter(
        (doc) => doc.status === filters.status,
      );
    }

    // Filter by type if provided
    if (filters?.type) {
      mockDocuments = mockDocuments.filter((doc) => doc.type === filters.type);
    }

    const total = mockDocuments.length;

    // Apply pagination if provided
    if (currentPage && documentsPerPage) {
      const startIndex = (currentPage - 1) * documentsPerPage;
      mockDocuments = mockDocuments.slice(
        startIndex,
        startIndex + documentsPerPage,
      );
    }

    return { documents: mockDocuments, total };
  }

  async getDocument(documentId: string): Promise<LegalDocument | null> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Return mock data or from local storage
    const mockDocument: LegalDocument = {
      id: documentId,
      title: `Document ${documentId}`,
      type: "legal_notice" as any,
      status: "draft" as any,
      createdAt: new Date().toISOString(),
      createdBy: "Legal Team",
      caseId: "case-" + Math.floor(Math.random() * 1000),
      debtorId: "debtor-" + Math.floor(Math.random() * 100),
      fileSize: Math.floor(Math.random() * 1024 * 1024 * 5), // Random size up to 5MB
      fileType: "pdf" as any,
      fileName: `document_${documentId}.pdf`,
      originalFileName: `document_${documentId}.pdf`,
      filePath: `/documents/document_${documentId}.pdf`,
      mimeType: "application/pdf",
      legalDeadline: new Date(
        Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000,
      ).toISOString(), // Random deadline within 30 days
      category: "legal_action" as any,
      priority: "medium" as any,
      version: "1.0",
      isLatestVersion: true,
      workflowStage: "creation" as any,
      accessLevel: "internal" as any,
      allowedRoles: ["lawyer", "paralegal"] as any,
      isConfidential: false,
      tags: [],
      keywords: [],
      updatedBy: "Legal Team",
      updatedAt: new Date().toISOString(),
      uploadedBy: "Legal Team",
      uploadedAt: new Date().toISOString(),
      description: `Mock document ${documentId}`,
      relatedDocuments: [],
      attachments: [],
      isArchived: false,
      comments: [],
      annotations: [],
      isSigned: false,
    } as LegalDocument;

    return this.documents.get(documentId) || mockDocument;
  }

  async updateDocument(
    documentId: string,
    updates: Partial<LegalDocument>,
  ): Promise<LegalDocument> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    const existingDocument = await this.getDocument(documentId);
    if (!existingDocument) {
      throw new Error(`Document ${documentId} not found`);
    }

    const updatedDocument = { ...existingDocument, ...updates };
    this.documents.set(documentId, updatedDocument);

    return updatedDocument;
  }

  async uploadDocument(uploadRequest: any): Promise<LegalDocument> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 200));

    const newDocument: LegalDocument = {
      id: "doc-" + Date.now(),
      title: uploadRequest.title || "Uploaded Document",
      type: uploadRequest.type || ("document" as any),
      status: "active" as any,
      caseId: uploadRequest.caseId,
      debtorId:
        uploadRequest.debtorId || "debtor-" + Math.floor(Math.random() * 100),
      createdAt: new Date().toISOString(),
      createdBy: "Current User",
      fileSize:
        uploadRequest.file?.size || Math.floor(Math.random() * 1024 * 1024 * 5),
      fileType: uploadRequest.file?.type?.split("/")[1] || ("pdf" as any),
      fileName:
        uploadRequest.file?.name || `uploaded_document_${Date.now()}.pdf`,
      originalFileName:
        uploadRequest.file?.name || `uploaded_document_${Date.now()}.pdf`,
      filePath: `/documents/${uploadRequest.file?.name || `uploaded_document_${Date.now()}.pdf`}`,
      mimeType: uploadRequest.file?.type || "application/pdf",
      legalDeadline:
        uploadRequest.legalDeadline ||
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      category: uploadRequest.category || ("legal_action" as any),
      priority: uploadRequest.priority || ("medium" as any),
      version: "1.0",
      isLatestVersion: true,
      workflowStage: "creation" as any,
      accessLevel: uploadRequest.accessLevel || ("internal" as any),
      allowedRoles: ["lawyer", "paralegal"] as any,
      isConfidential: false,
      tags: uploadRequest.tags || [],
      keywords: [],
      updatedBy: "Current User",
      updatedAt: new Date().toISOString(),
      uploadedBy: "Current User",
      uploadedAt: new Date().toISOString(),
      description: uploadRequest.description || "Uploaded document",
      relatedDocuments: [],
      attachments: [],
      isArchived: false,
      comments: [],
      annotations: [],
      isSigned: false,
    } as LegalDocument;

    this.documents.set(newDocument.id, newDocument);
    return newDocument;
  }

  async deleteDocument(documentId: string): Promise<void> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));
    this.documents.delete(documentId);
  }

  async searchDocuments(
    filters: any,
  ): Promise<{ documents: LegalDocument[]; total: number }> {
    // Use the existing getDocuments method with filters
    return this.getDocuments(filters);
  }

  async downloadDocument(documentId: string): Promise<Blob> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Create a minimal PDF document for demonstration
    // This is a very basic PDF structure that browsers can display
    const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
72 720 Td
(Document ID: ${documentId}) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000274 00000 n 
0000000369 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
466
%%EOF`;

    return new Blob([pdfContent], { type: "application/pdf" });
  }

  async getDocumentStatistics(): Promise<any> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    return {
      total: this.documents.size,
      byType: { legal_notice: 5, court_filing: 3, settlement: 2 },
      byStatus: { draft: 4, active: 6 },
      storageUsed: 1024 * 1024 * 150, // 150 MB in bytes
      storageLimit: 1024 * 1024 * 1024 * 5, // 5 GB in bytes
      totalFiles: this.documents.size,
      averageFileSize: 1024 * 1024 * 2.5, // 2.5 MB average
      recentUploads: 12,
      pendingReview: 3,
    };
  }

  async getDocumentComments(documentId: string): Promise<any[]> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));
    return [];
  }

  async addDocumentComment(documentId: string, comment: string): Promise<any> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));
    return {
      id: "comment-" + Date.now(),
      documentId,
      comment,
      createdAt: new Date().toISOString(),
      createdBy: "Current User",
    };
  }
}

export const legalDocumentService = new LegalDocumentService();

// Mock services that components are trying to import
export const documentUtils = {
  formatDate: (date: string) => new Date(date).toLocaleDateString(),
  getFileIcon: (type: string) => "file",
  validateDocument: (doc: any) => true,

  // File size formatting function
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  },

  // File type validation
  isValidFileType: (file: File): boolean => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "image/jpeg",
      "image/png",
      "image/gif",
    ];
    return allowedTypes.includes(file.type);
  },

  // File size validation (max 10MB)
  isValidFileSize: (file: File): boolean => {
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    return file.size <= maxSize;
  },

  // Get file type icon
  getFileTypeIcon: (fileType: string): string => {
    switch (fileType?.toLowerCase()) {
      case "pdf":
      case "application/pdf":
        return "📄";
      case "doc":
      case "docx":
      case "application/msword":
      case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        return "📝";
      case "txt":
      case "text/plain":
        return "📃";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "image/jpeg":
      case "image/png":
      case "image/gif":
        return "🖼️";
      default:
        return "📄";
    }
  },

  // Check if document is overdue
  isDocumentOverdue: (document: any): boolean => {
    if (!document.legalDeadline) return false;
    const deadline = new Date(document.legalDeadline);
    const now = new Date();
    return deadline < now;
  },
};

export const authService = {
  getCurrentUser: () => ({ id: "user-1", name: "Current User" }),
  hasPermission: (permission: string) => true,
};

export const caseService = {
  getCaseById: async (caseId: string) => ({
    id: caseId,
    title: `Case ${caseId}`,
    status: "active",
  }),
  updateCase: async (caseId: string, updates: any) => ({ success: true }),
  getCases: async () => {
    // Return mock cases
    return Array.from({ length: 5 }, (_, i) => ({
      id: `case-${i + 1}`,
      caseNumber: `CN-${1000 + i}`,
      debtorId: `debtor-${i + 1}`,
      debtorName: `Debtor ${i + 1}`,
      debtorAddress: `123 Main St, City ${i + 1}`,
      debtorPhone: `555-000${i + 1}`,
      debtorEmail: `debtor${i + 1}@example.com`,
      debtorType: "individual" as const,
      originalAmount: Math.floor(Math.random() * 50000) + 10000,
      currentBalance: Math.floor(Math.random() * 40000) + 5000,
      interestRate: 5.5,
      penaltyAmount: 500,
      totalAmount: Math.floor(Math.random() * 50000) + 10000,
      contractNumber: `CT-${2000 + i}`,
      contractDate: new Date(
        Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      defaultDate: new Date(
        Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      daysPastDue: Math.floor(Math.random() * 180) + 30,
      legalStage: "pre_legal" as const,
      status: "active" as const,
      priority: "medium" as const,
      assignedLawyer: "John Lawyer",
      assignedAgent: "Jane Agent",
      legalFirm: "Legal Firm LLC",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastContactDate: new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      nextActionDate: new Date(
        Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      legalCosts: Math.floor(Math.random() * 5000),
      recoveredAmount: Math.floor(Math.random() * 10000),
      collectionCosts: Math.floor(Math.random() * 2000),
      documents: [`doc-${i + 1}`, `doc-${i + 6}`],
      documentCount: 2,
      regulatoryNotes: "Standard regulatory compliance",
      complianceFlags: [],
    }));
  },
  getCase: async (caseId: string) => ({
    id: caseId,
    caseNumber: `CN-${caseId}`,
    debtorId: `debtor-${caseId}`,
    debtorName: `Debtor for ${caseId}`,
    debtorAddress: `123 Main St, City for ${caseId}`,
    debtorPhone: `555-0001`,
    debtorEmail: `debtor-${caseId}@example.com`,
    debtorType: "individual" as const,
    originalAmount: Math.floor(Math.random() * 50000) + 10000,
    currentBalance: Math.floor(Math.random() * 40000) + 5000,
    interestRate: 5.5,
    penaltyAmount: 500,
    totalAmount: Math.floor(Math.random() * 50000) + 10000,
    contractNumber: `CT-${caseId}`,
    contractDate: new Date(
      Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    defaultDate: new Date(
      Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    daysPastDue: Math.floor(Math.random() * 180) + 30,
    legalStage: "pre_legal" as const,
    status: "active" as const,
    priority: "medium" as const,
    assignedLawyer: "John Lawyer",
    assignedAgent: "Jane Agent",
    legalFirm: "Legal Firm LLC",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastContactDate: new Date(
      Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    nextActionDate: new Date(
      Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    legalCosts: Math.floor(Math.random() * 5000),
    recoveredAmount: Math.floor(Math.random() * 10000),
    collectionCosts: Math.floor(Math.random() * 2000),
    documents: [`doc-${caseId}-1`, `doc-${caseId}-2`],
    documentCount: 2,
    regulatoryNotes: "Standard regulatory compliance",
    complianceFlags: [],
  }),
  getCaseDocuments: async (caseId: string) => {
    // Return mock case documents
    return Array.from({ length: 3 }, (_, i) => ({
      id: `doc-${caseId}-${i + 1}`,
      title: `Document ${i + 1} for ${caseId}`,
      type: "legal_notice",
      status: "active",
      createdAt: new Date().toISOString(),
      createdBy: "Legal Team",
    }));
  },
};

export const auditService = {
  logAction: async (action: string, details: any) => ({ success: true }),
};

export const documentTemplateService = {
  getTemplates: async () => [],
  createFromTemplate: async (templateId: string, data: any) => ({
    success: true,
  }),
  generateDocumentFromTemplate: async (
    templateId: string,
    data: any,
  ): Promise<LegalDocument> => {
    const generatedDoc: LegalDocument = {
      id: "generated-" + Date.now(),
      title: "Generated Document",
      type: "legal_notice" as any,
      status: "active" as any,
      caseId: data.caseId || "case-" + Math.floor(Math.random() * 1000),
      debtorId: data.debtorId || "debtor-" + Math.floor(Math.random() * 100),
      createdAt: new Date().toISOString(),
      createdBy: "Document Generator",
      fileSize: Math.floor(Math.random() * 1024 * 1024 * 2), // Random size up to 2MB
      fileType: "pdf" as any,
      fileName: `generated_document_${Date.now()}.pdf`,
      originalFileName: `generated_document_${Date.now()}.pdf`,
      filePath: `/documents/generated_document_${Date.now()}.pdf`,
      mimeType: "application/pdf",
      category: "legal_action" as any,
      priority: "medium" as any,
      version: "1.0",
      isLatestVersion: true,
      workflowStage: "creation" as any,
      accessLevel: "internal" as any,
      allowedRoles: ["lawyer", "paralegal"] as any,
      isConfidential: false,
      tags: [],
      keywords: [],
      updatedBy: "Document Generator",
      updatedAt: new Date().toISOString(),
      uploadedBy: "Document Generator",
      uploadedAt: new Date().toISOString(),
      description: "Generated document from template",
      relatedDocuments: [],
      attachments: [],
      isArchived: false,
      comments: [],
      annotations: [],
      isSigned: false,
    };
    return generatedDoc;
  },
};

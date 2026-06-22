"use client";

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertCircle, Upload, FileText, Send, Download, Eye, Clock, CheckCircle, Users, Plus, Trash2, ArrowRight, Phone, Calendar, DollarSign, User, CreditCard, MessageSquare, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import mammoth from 'mammoth';
import React, { useCallback, useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// ============================================================================
// CONSTANTS & CONFIGURATION
// ============================================================================

const DEBT_PRIORITY_THRESHOLDS = {
  HIGH: 5000,
  MEDIUM: 2000,
} as const;

const TIMELINE_STEPS = [
  { step: 1, title: 'Document Prepared', status: 'pending' as const },
  { step: 2, title: 'Sent to PPT', status: 'pending' as const },
  { step: 3, title: 'Sent to Adolat', status: 'pending' as const },
] as const;

const ADOLAT_ACTIONS = ['fine', 'case_opened', 'documents_requested', 'rejected'] as const;

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'check', label: 'Check' },
  { value: 'settlement', label: 'Settlement Agreement' },
] as const;

const PAYMENT_STATUS_OPTIONS = [
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
] as const;

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface DocumentKeyword {
  key: string;
  label: string;
  description: string;
}

interface DebtorRecord {
  id: string;
  name: string;
  pinfl?: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  contractNumber?: string;
  debtAmount: number;
  createdAt: string;
}

interface LegalDocument {
  id: string;
  debtorId: string;
  documentName: string;
  content: string;
  fileType: 'doc' | 'docx' | 'pdf';
  originalFileName: string;
  uploadedAt: string;
  updatedAt: string;
  uploadedBy: string;
}

interface StepOneData extends LegalDocument {
  versions: DocumentVersion[];
  selectedDebtors: string[];
}

interface DocumentVersion {
  id: string;
  version: number;
  content: string;
  savedBy: string;
  savedAt: string;
}

interface PPTResponse {
  id: string;
  documentId: string;
  status: 'sent' | 'received' | 'failed';
  sentAt: string;
  receivedAt?: string;
  pdfFile?: File;
  responseDocument?: File;
  comments?: string;
  result?: string;
}

interface AdolatAction {
  id: string;
  documentId: string;
  status: 'sent' | 'action_received' | 'failed';
  sentAt: string;
  actionReceivedAt?: string;
  action: 'fine' | 'case_opened' | 'documents_requested' | 'rejected' | null;
  amount?: number;
  caseNumber?: string;
  documents?: File[];
  comments?: string;
}

interface WorkflowTimeline {
  step: number;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  timestamp?: string;
  userName?: string;
  details?: string;
}

interface LegalCase {
  id: string;
  caseNumber: string;
  filedDate: string;
  courtName: string;
  judgeAssigned?: string;
  status: 'filed' | 'in_progress' | 'hearing_scheduled' | 'resolved' | 'dismissed';
  nextHearingDate?: string;
  caseDescription?: string;
  documents: string[];
}

interface CommunicationLog {
  id: string;
  timestamp: string;
  sender: 'system' | 'ppt' | 'adolat' | 'internal';
  type: 'document_sent' | 'document_received' | 'status_update' | 'action' | 'notification';
  subject: string;
  message: string;
  status: 'success' | 'pending' | 'failed';
  metadata?: Record<string, any>;
}

interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'check' | 'settlement';
  status: 'completed' | 'pending' | 'failed';
  notes?: string;
  settledAmount?: number;
  remainingDebt?: number;
}

interface NotificationAlert {
  id: string;
  type: 'deadline' | 'status_change' | 'action_required' | 'payment_due';
  title: string;
  message: string;
  createdAt: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  actionUrl?: string;
}

interface DocumentValidation {
  isValid: boolean;
  errors: Array<{ field: string; message: string }>;
  warnings: Array<{ field: string; message: string }>;
  validatedAt: string;
}

interface DebtorLegalProfile {
  debtorId: string;
  debtorName: string;
  pinfl?: string;
  address?: string;
  contractNumber?: string;
  debtAmount?: number;
  daysOverdue?: number;
  mobileNumber?: string;
  caseNumber?: string;
  documents: StepOneData[];
  pptResponse?: PPTResponse;
  adolatAction?: AdolatAction;
  timeline: WorkflowTimeline[];
  legalStatus: 'pending' | 'filed' | 'in_court' | 'resolved' | 'dismissed';
  legalCases: LegalCase[];
  communicationLogs: CommunicationLog[];
  paymentHistory: PaymentRecord[];
  notifications: NotificationAlert[];
  documentValidation?: DocumentValidation;
}

// ============================================================================
// TEMPLATE KEYWORDS - Auto-fill variables
// ============================================================================

const TEMPLATE_KEYWORDS: DocumentKeyword[] = [
  { key: '{{DEBTOR_NAME}}', label: 'Debtor Name', description: 'Full name of the debtor' },
  { key: '{{PINFL}}', label: 'PINFL', description: 'Personal identification number' },
  { key: '{{ADDRESS}}', label: 'Address', description: 'Debtor address' },
  { key: '{{CONTRACT_NUMBER}}', label: 'Contract Number', description: 'Contract reference number' },
  { key: '{{DEBT_AMOUNT}}', label: 'Debt Amount', description: 'Total debt amount' },
  { key: '{{DAYS_OVERDUE}}', label: 'Days Overdue', description: 'Number of days overdue' },
  { key: '{{MOBILE_NUMBER}}', label: 'Mobile Number', description: 'Debtor phone number' },
  { key: '{{CASE_NUMBER}}', label: 'Case Number', description: 'Legal case reference number' },
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const calculateDebtStatus = (amount: number): 'high' | 'medium' | 'low' => {
  if (amount > DEBT_PRIORITY_THRESHOLDS.HIGH) return 'high';
  if (amount > DEBT_PRIORITY_THRESHOLDS.MEDIUM) return 'medium';
  return 'low';
};

const getStatusColorClass = (status: 'high' | 'medium' | 'low'): string => {
  const colorMap = {
    high: 'bg-rose-100 text-rose-700',
    medium: 'bg-amber-100 text-amber-700',
    low: 'bg-emerald-100 text-emerald-700',
  };
  return colorMap[status];
};

const initializeTimeline = (): WorkflowTimeline[] => {
  return TIMELINE_STEPS.map(step => ({
    ...step,
    status: 'pending' as const,
  }));
};

const initializeProfileForDebtor = (debtor: DebtorRecord): DebtorLegalProfile => {
  return {
    debtorId: debtor.id,
    debtorName: debtor.name,
    documents: [],
    timeline: initializeTimeline(),
    legalStatus: 'pending',
    legalCases: [],
    communicationLogs: [],
    paymentHistory: [],
    notifications: [],
  };
};

const getSelectedDebtorsInfo = (profile: DebtorLegalProfile, allDebtors: DebtorRecord[]): DebtorRecord[] => {
  if (profile.documents.length === 0) return [];
  const primaryDoc = profile.documents[0];
  return allDebtors.filter(d => primaryDoc.selectedDebtors.includes(d.id));
};

const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info'): void => {
  const icons = {
    success: '✓',
    error: '✗',
    info: 'ℹ',
  };
  console.log(`[${type.toUpperCase()}] ${icons[type]} ${message}`);
  alert(`${icons[type]} ${message}`);
};

const createCommunicationLog = (
    sender: CommunicationLog['sender'],
    type: CommunicationLog['type'],
    subject: string,
    message: string,
    status: CommunicationLog['status'] = 'success',
    metadata?: Record<string, any>
): CommunicationLog => {
  return {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    sender,
    type,
    subject,
    message,
    status,
    metadata,
  };
};

const validateLegalDocument = (document: StepOneData, debtor: DebtorRecord): DocumentValidation => {
  const errors: Array<{ field: string; message: string }> = [];
  const warnings: Array<{ field: string; message: string }> = [];

  if (!document.content || document.content.trim().length < 100) {
    errors.push({ field: 'content', message: 'Document content must be at least 100 characters' });
  }

  if (!debtor.name || !debtor.name.trim()) {
    errors.push({ field: 'debtor_name', message: 'Debtor name is required' });
  }

  if (!debtor.pinfl || debtor.pinfl.toString().length < 14) {
    errors.push({ field: 'pinfl', message: 'Valid PINFL is required (14 digits minimum)' });
  }

  if (!debtor.contractNumber) {
    warnings.push({ field: 'contract_number', message: 'Contract number is missing - consider adding it' });
  }

  if (!debtor.address) {
    warnings.push({ field: 'address', message: 'Debtor address is missing - consider adding it' });
  }

  const requiredKeywords = ['{{DEBTOR_NAME}}', '{{DEBT_AMOUNT}}', '{{PINFL}}'];
  const missingKeywords = requiredKeywords.filter((k) => !(document.content || '').includes(k));
  if (missingKeywords.length > 0) {
    warnings.push({ field: 'keywords', message: `Missing recommended keywords: ${missingKeywords.join(', ')}` });
  }

  const unsupportedUsed = ['{{USER_NAME}}', '{{PASSPORT_NUMBER}}'].filter((k) => (document.content || '').includes(k));
  if (unsupportedUsed.length > 0) {
    warnings.push({
      field: 'keywords',
      message: `Unsupported keywords detected: ${unsupportedUsed.join(', ')}. Please replace with {{DEBTOR_NAME}} / {{DEBT_AMOUNT}}.`,
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validatedAt: new Date().toISOString(),
  };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

interface LegalCollectionModuleProps {
  debtorId?: string;
}

export const LegalCollectionModule: React.FC<LegalCollectionModuleProps> = ({ debtorId: initialDebtorId }) => {
  const { t } = useLanguage();
  const [debtors, setDebtors] = useState<DebtorRecord[]>([
    {
      id: '1',
      name: 'Ahmad Johnson',
      pinfl: '12345678901234',
      phoneNumber: '+1-555-0123',
      email: 'ahmad@example.com',
      address: '123 Main St, City',
      contractNumber: 'CONTRACT-001',
      debtAmount: 5000,
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Fatima Khan',
      pinfl: '98765432109876',
      phoneNumber: '+1-555-0456',
      email: 'fatima@example.com',
      address: '456 Oak Ave, Town',
      contractNumber: 'CONTRACT-002',
      debtAmount: 3500,
      createdAt: new Date().toISOString(),
    },
  ]);

  const [selectedDebtorId, setSelectedDebtorId] = useState<string>(initialDebtorId || '1');
  const [showAddDebtor, setShowAddDebtor] = useState(false);
  const [newDebtor, setNewDebtor] = useState<Partial<DebtorRecord>>({
    name: '',
    pinfl: '',
    phoneNumber: '',
    email: '',
    address: '',
    contractNumber: '',
    debtAmount: 0,
  });

  const selectedDebtor = debtors.find(d => d.id === selectedDebtorId);

  const [profile, setProfile] = useState<DebtorLegalProfile>(
      selectedDebtor ? initializeProfileForDebtor(selectedDebtor) : {
        debtorId: selectedDebtorId,
        debtorName: 'Loading...',
        documents: [],
        timeline: initializeTimeline(),
        legalStatus: 'pending',
        legalCases: [],
        communicationLogs: [],
        paymentHistory: [],
        notifications: [],
      }
  );

  const [activeTab, setActiveTab] = useState('step1');
  const [showDocumentEditor, setShowDocumentEditor] = useState(false);
  const [editingDocument, setEditingDocument] = useState<StepOneData | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'amount' | 'date'>('name');
  const [filterStatus, setFilterStatus] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedDebtors, setSelectedDebtors] = useState<Set<string>>(new Set());

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailDebtor, setDetailDebtor] = useState<any>(null);

  const handleAddDebtor = useCallback(() => {
    if (!newDebtor.name?.trim() || !newDebtor.phoneNumber?.trim()) {
      showNotification('Please fill in debtor name and phone number', 'error');
      return;
    }

    const debtor: DebtorRecord = {
      id: Date.now().toString(),
      name: newDebtor.name,
      pinfl: newDebtor.pinfl,
      phoneNumber: newDebtor.phoneNumber,
      email: newDebtor.email,
      address: newDebtor.address,
      contractNumber: newDebtor.contractNumber,
      debtAmount: newDebtor.debtAmount || 0,
      createdAt: new Date().toISOString(),
    };

    setDebtors((prev) => [...prev, debtor]);
    setSelectedDebtorId(debtor.id);
    setNewDebtor({ name: '', pinfl: '', phoneNumber: '', email: '', address: '', contractNumber: '', debtAmount: 0 });
    setShowAddDebtor(false);
    setProfile(initializeProfileForDebtor(debtor));
  }, [newDebtor]);

  const handleDeleteDebtor = useCallback((debtorId: string) => {
    setDebtors((prev) => prev.filter((d) => d.id !== debtorId));
    if (selectedDebtorId === debtorId && debtors.length > 1) {
      const nextDebtor = debtors.find((d) => d.id !== debtorId);
      if (nextDebtor) {
        setSelectedDebtorId(nextDebtor.id);
      }
    }
  }, [selectedDebtorId, debtors]);

  const handleSelectDebtor = useCallback((debtorId: string) => {
    setSelectedDebtorId(debtorId);
    const debtor = debtors.find((d) => d.id === debtorId);
    if (debtor) {
      setProfile(initializeProfileForDebtor(debtor));
    }
  }, [debtors]);



  const { filteredAndSortedDebtors, totalDebt, averageDebt, highPriorityCount } = useMemo(() => {
    const filtered = debtors
        .filter((debtor) => {
          const matchesSearch =
              debtor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              debtor.phoneNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              debtor.contractNumber?.toLowerCase().includes(searchTerm.toLowerCase());

          if (filterStatus === 'all') return matchesSearch;
          return matchesSearch && calculateDebtStatus(debtor.debtAmount) === filterStatus;
        })
        .sort((a, b) => {
          if (sortBy === 'name') return a.name.localeCompare(b.name);
          if (sortBy === 'amount') return b.debtAmount - a.debtAmount;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

    const total = debtors.reduce((sum, d) => sum + d.debtAmount, 0);
    const avg = debtors.length > 0 ? total / debtors.length : 0;
    const highCount = debtors.filter(d => calculateDebtStatus(d.debtAmount) === 'high').length;

    return {
      filteredAndSortedDebtors: filtered,
      totalDebt: total,
      averageDebt: avg,
      highPriorityCount: highCount,
    };
  }, [debtors, searchTerm, filterStatus, sortBy]);

  const toggleDebtorSelection = useCallback((debtorId: string) => {
    setSelectedDebtors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(debtorId)) {
        newSet.delete(debtorId);
      } else {
        newSet.add(debtorId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedDebtors.size === filteredAndSortedDebtors.length) {
      setSelectedDebtors(new Set());
    } else {
      setSelectedDebtors(new Set(filteredAndSortedDebtors.map(d => d.id)));
    }
  }, [filteredAndSortedDebtors, selectedDebtors]);

  const handleViewDetailModal = useCallback((debtor: DebtorRecord) => {
    const enrichedDebtor = {
      recordNo: debtor.id,
      account: debtor.contractNumber || '',
      cardNo: '',
      name: debtor.name,
      client: '',
      batchNo: '',
      newIC: debtor.pinfl || '',
      oldIC: '',
      statusColor: 'blue' as const,
      debtAmount: debtor.debtAmount,
      priority: 'medium' as const,
      lastContactDate: new Date().toLocaleDateString(),
      nextFollowUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      contactPreference: 'phone' as const,
      address: debtor.address || '',
      phoneNumber: debtor.phoneNumber || '',
      email: debtor.email || '',
      assignedCollector: 'Not Assigned',
      paymentHistory: 0,
      riskScore: 50,
    };
    setDetailDebtor(enrichedDebtor);
    setShowDetailModal(true);
  }, []);

  return (
      <div className="w-full space-y-6 p-6">
        {/* STATISTICS SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-500">{t("label.total_debtors")}</p>
                <p className="text-3xl font-bold text-primary">{debtors.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-500">{t("label.total_debt")}</p>
                <p className="text-2xl font-bold text-slate-700">{totalDebt.toLocaleString()} {t("label.uzs")}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-500">{t("label.average_debt")}</p>
                <p className="text-2xl font-bold text-indigo-600">{Math.round(averageDebt).toLocaleString()} {t("label.uzs")}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-500">{t("label.high_priority")}</p>
                <p className="text-3xl font-bold text-rose-600">{highPriorityCount}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* DEBTORS MANAGEMENT SECTION */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <CardTitle>{t("label.debtors_list")}</CardTitle>
              </div>
              <Button onClick={() => setShowAddDebtor(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                {t("button.add_debtor")}
              </Button>
            </div>
            <CardDescription>{t("label.manage_debtors_and_their_legal_collection_cases")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* ADD DEBTOR FORM */}
            {showAddDebtor && (
                <Card className="border-2 border-dashed border-slate-300 bg-slate-50">
                  <CardContent className="p-4 space-y-4">
                    <h4 className="font-semibold">{t("label.add_new_debtor")}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="debtor-name">{t("label.name")}</Label>
                        <Input
                            id="debtor-name"
                            placeholder={t("label.placeholder_full_name")}
                            value={newDebtor.name || ''}
                            onChange={(e) => setNewDebtor({ ...newDebtor, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="debtor-pinfl">{t("label.pinfl")}</Label>
                        <Input
                            id="debtor-pinfl"
                            placeholder={t("label.personal_id")}
                            value={newDebtor.pinfl || ''}
                            onChange={(e) => setNewDebtor({ ...newDebtor, pinfl: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="debtor-phone">{t("label.phone_number")}</Label>
                        <Input
                            id="debtor-phone"
                            placeholder={t("label.1_555_0000")}
                            value={newDebtor.phoneNumber || ''}
                            onChange={(e) => setNewDebtor({ ...newDebtor, phoneNumber: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="debtor-email">{t("label.email")}</Label>
                        <Input
                            id="debtor-email"
                            placeholder={t("label.email_example_com")}
                            value={newDebtor.email || ''}
                            onChange={(e) => setNewDebtor({ ...newDebtor, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="debtor-address">{t("label.address")}</Label>
                        <Input
                            id="debtor-address"
                            placeholder={t("label.street_address")}
                            value={newDebtor.address || ''}
                            onChange={(e) => setNewDebtor({ ...newDebtor, address: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="debtor-contract">{t("label.contract_number")}</Label>
                        <Input
                            id="debtor-contract"
                            placeholder={t("label.contract_001")}
                            value={newDebtor.contractNumber || ''}
                            onChange={(e) => setNewDebtor({ ...newDebtor, contractNumber: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="debtor-amount">{t("button.debt_amount")}</Label>
                        <Input
                            id="debtor-amount"
                            type="number"
                            placeholder={t("label.0")}
                            value={newDebtor.debtAmount || 0}
                            onChange={(e) => setNewDebtor({ ...newDebtor, debtAmount: parseFloat(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowAddDebtor(false)}>
                        {t("button.cancel")}
                      </Button>
                      <Button onClick={handleAddDebtor}>
                        <Plus className="h-4 w-4 mr-2" />
                        {t("button.add_debtor")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
            )}

            {/* SEARCH AND FILTER SECTION */}
            {debtors.length > 0 && (
                <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="search">{t("label.search_by_name_or_phone")}</Label>
                      <Input
                          id="search"
                          placeholder={t("label.search_by_name_or_phone")}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sort">{t("label.sort_by")}</Label>
                      <Select value={sortBy} onValueChange={(val) => setSortBy(val as 'name' | 'amount' | 'date')}>
                        <SelectTrigger id="sort">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="name">{t("label.name_a_z")}</SelectItem>
                          <SelectItem value="amount">{t("label.debt_amount_high_to_low")}</SelectItem>
                          <SelectItem value="date">{t("label.recently_added")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="filter">{t("label.priority")}</Label>
                      <Select value={filterStatus} onValueChange={(val) => setFilterStatus(val as 'all' | 'high' | 'medium' | 'low')}>
                        <SelectTrigger id="filter">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t("button.all")}</SelectItem>
                          <SelectItem value="high">{t("label.high")} {t("label.andgt_5000")}</SelectItem>
                          <SelectItem value="medium">{t("label.medium")} (2000-5000)</SelectItem>
                          <SelectItem value="low">{t("label.low")} {t("label.andlt_2000")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {selectedDebtors.size > 0 && (
                      <div className="flex items-center justify-between p-3 bg-indigo-50 rounded border border-indigo-200">
                  <span className="text-sm font-medium text-indigo-900">
                    {selectedDebtors.size} {t("label.debtor_s_selected")}
                  </span>
                        <div className="space-x-2">
                          <Button size="sm" variant="outline" className="text-indigo-600">
                            {t("button.send_sms")}
                          </Button>
                          <Button size="sm" variant="outline" className="text-indigo-600">
                            {t("button.export_selected")}
                          </Button>
                        </div>
                      </div>
                  )}
                </div>
            )}

            {/* DEBTORS LIST */}
            {debtors.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.no_debtors_added_yet_click_add_debtor_to_get_started")}</AlertDescription>
                </Alert>
            ) : filteredAndSortedDebtors.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.no_debtors_match_your_search_criteria_try_adjusting_your_fil")}</AlertDescription>
                </Alert>
            ) : (
                <div className="space-y-3">
                  {debtors.length > 0 && (
                      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 rounded border border-slate-200">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                              type="checkbox"
                              checked={selectedDebtors.size === filteredAndSortedDebtors.length && filteredAndSortedDebtors.length > 0}
                              onChange={handleSelectAll}
                              className="w-4 h-4"
                          />
                          <span className="text-sm font-medium">
                      {t("button.select_all")}{filteredAndSortedDebtors.length})
                    </span>
                        </label>
                      </div>
                  )}
                  {filteredAndSortedDebtors.map((debtor) => {
                    
                    const status = calculateDebtStatus(debtor.debtAmount);
                    const statusColor = getStatusColorClass(status);
                    const isSelected = selectedDebtors.has(debtor.id);

                    return (
                        <Card
                            key={debtor.id}
                            className={`transition-all ${
                                selectedDebtorId === debtor.id
                                    ? 'border-2 border-indigo-500 bg-indigo-50'
                                    : isSelected ? 'border-2 border-indigo-400 bg-indigo-50' : 'hover:border-slate-400'
                            }`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-start space-x-3 flex-1">
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleDebtorSelection(debtor.id)}
                                    className="w-4 h-4 mt-1"
                                />
                                <div
                                    className="flex-1 cursor-pointer"
                                    onClick={() => handleSelectDebtor(debtor.id)}
                                >
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold text-base">{debtor.name}</h4>
                                    <Badge className={statusColor} variant="outline">
                                      {status.toUpperCase()}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2 text-sm text-slate-600">
                                    {debtor.phoneNumber && (
                                        <p>{debtor.phoneNumber}</p>
                                    )}
                                    {debtor.contractNumber && (
                                        <p>{debtor.contractNumber}</p>
                                    )}
                                    <p className="font-semibold text-slate-700">{debtor.debtAmount.toLocaleString()} {t("label.uzs")}</p>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {selectedDebtorId === debtor.id && (
                                    <Badge variant="default">
                                      {t("button.in_progress")}
                                    </Badge>
                                )}
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleViewDetailModal(debtor);
                                    }}
                                    className="text-primary hover:bg-primary/10"
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  {t("button.details")}
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteDebtor(debtor.id);
                                    }}
                                    className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                    );
                  })}
                </div>
            )}
          </CardContent>
        </Card>

        {/* WORKFLOW TIMELINE */}
        <WorkflowTimeline timeline={profile.timeline} />

        {/* THREE-STEP WORKFLOW TABS WITH DEBTOR DETAILS PANEL */}
        {selectedDebtor && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* LEFT COLUMN: WORKFLOW STEPS */}
              <div className="lg:col-span-3">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="w-full grid grid-cols-4">
                    <TabsTrigger value="step1">{t("label.step_1_document")}</TabsTrigger>
                    <TabsTrigger value="step2">{t("label.step_2_ppt")}</TabsTrigger>
                    <TabsTrigger value="step3">{t("label.step_3_adolat")}</TabsTrigger>
                    <TabsTrigger value="communications">{t("label.communications")}</TabsTrigger>
                  </TabsList>

                  {/* STEP 1: DOCUMENT IMPORT, EDITING & AUTO-FILL */}
                  <TabsContent value="step1">
                    <StepOneDocumentManagement
                        profile={profile}
                        setProfile={setProfile}
                        debtor={selectedDebtor}
                        allDebtors={debtors}
                        onEditDocument={(doc) => {
                          setEditingDocument(doc);
                          setShowDocumentEditor(true);
                        }}
                    />
                  </TabsContent>

                  {/* STEP 2: SEND TO PPT & RECEIVE BACK */}
                  <TabsContent value="step2">
                    <StepTwoPPTIntegration profile={profile} setProfile={setProfile} allDebtors={debtors} />
                  </TabsContent>

                  {/* STEP 3: SEND TO ADOLAT & RECEIVE ACTION */}
                  <TabsContent value="step3">
                    <StepThreeAdolatIntegration profile={profile} setProfile={setProfile} allDebtors={debtors} />
                  </TabsContent>

                  {/* COMMUNICATIONS & NOTIFICATIONS */}
                  <TabsContent value="communications">
                    <CommunicationsPanel profile={profile} setProfile={setProfile} />
                  </TabsContent>
                </Tabs>
              </div>

              {/* RIGHT COLUMN: DEBTOR DETAILS PANEL */}
              <div className="lg:col-span-1">
                <DebtorDetailsPanel debtor={selectedDebtor} profile={profile} />
              </div>
            </div>
        )}

        {/* PAYMENT MANAGEMENT */}
        <PaymentManagementPanel profile={profile} setProfile={setProfile} selectedDebtor={selectedDebtor} />

        {/* DOCUMENT EDITOR DIALOG */}
        {showDocumentEditor && editingDocument && (
            <DocumentEditorDialog
                document={editingDocument}
                isOpen={showDocumentEditor}
                onClose={() => setShowDocumentEditor(false)}
                onSave={(updatedDoc) => {
                  setProfile((prev) => ({
                    ...prev,
                    documents: prev.documents.map((doc) => (doc.id === updatedDoc.id ? updatedDoc : doc)),
                  }));
                  setShowDocumentEditor(false);
                }}
            />
        )}

        {/* DEBTOR DETAIL MODAL */}
        {showDetailModal && detailDebtor && (
            <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <DialogTitle className="text-2xl">{detailDebtor.name}</DialogTitle>
                      <DialogDescription>
                        {t("label.account")} {detailDebtor.account || 'N/A'}
                      </DialogDescription>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowDetailModal(false)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </DialogHeader>

                <div className="space-y-6">
                  {/* Status Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-emerald-600" />
                          <div>
                            <p className="text-xs text-gray-500">{t("button.debt_amount")}</p>
                            <p className="font-semibold text-sm">{detailDebtor.debtAmount.toLocaleString()} {t("label.uzs")}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-rose-600" />
                          <div>
                            <p className="text-xs text-gray-500">{t("label.risk_score")}</p>
                            <p className="font-semibold text-sm text-rose-600">{detailDebtor.riskScore}%</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-indigo-600" />
                          <div>
                            <p className="text-xs text-gray-500">{t("label.last_contact")}</p>
                            <p className="font-semibold text-sm">{detailDebtor.lastContactDate}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-amber-600" />
                          <div>
                            <p className="text-xs text-gray-500">{t("label.next_follow_up")}</p>
                            <p className="font-semibold text-sm">{detailDebtor.nextFollowUpDate}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Tabs */}
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-6">
                      <TabsTrigger value="overview">{t("button.overview")}</TabsTrigger>
                      <TabsTrigger value="contact">{t("label.contact_info")}</TabsTrigger>
                      <TabsTrigger value="collection">{t("label.collection_info")}</TabsTrigger>
                      <TabsTrigger value="payments">{t("label.payments")}</TabsTrigger>
                      <TabsTrigger value="documents">{t("label.documents")}</TabsTrigger>
                      <TabsTrigger value="process">{t("button.process")}</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center text-base">
                            <User className="h-4 w-4 mr-2" />
                            {t("label.account_information")}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.record_no")}</span>
                            <span className="font-medium">{detailDebtor.recordNo || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.account")}</span>
                            <span className="font-medium">{detailDebtor.account || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.card_no")}</span>
                            <span className="font-medium">{detailDebtor.cardNo || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.status")}</span>
                            <Badge>{detailDebtor.statusColor?.toUpperCase() || 'UNKNOWN'}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="contact" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center text-base">
                            <Phone className="h-4 w-4 mr-2" />
                            {t("label.contact_information")}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          {detailDebtor.phoneNumber && (
                              <div className="flex justify-between items-center">
                                <span className="text-gray-500">{t("label.phone")}</span>
                                <span className="font-medium">{detailDebtor.phoneNumber}</span>
                              </div>
                          )}
                          {detailDebtor.email && (
                              <div className="flex justify-between items-center">
                                <span className="text-gray-500">{t("label.email")}</span>
                                <span className="font-medium text-indigo-600">{detailDebtor.email}</span>
                              </div>
                          )}
                          {detailDebtor.address && (
                              <div className="flex justify-between items-center">
                                <span className="text-gray-500">{t("label.address")}</span>
                                <span className="font-medium">{detailDebtor.address}</span>
                              </div>
                          )}
                          {detailDebtor.newIC && (
                              <div className="flex justify-between items-center">
                                <span className="text-gray-500">{t("label.id_pinfl")}</span>
                                <span className="font-medium">{detailDebtor.newIC}</span>
                              </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="collection" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center text-base">
                            <CreditCard className="h-4 w-4 mr-2" />
                            {t("label.collection_information")}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.assigned_collector")}</span>
                            <span className="font-medium">{detailDebtor.assignedCollector || 'Not Assigned'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.priority")}</span>
                            <Badge variant="outline">{detailDebtor.priority?.toUpperCase() || 'MEDIUM'}</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.contact_preference_f3pw8v")}</span>
                            <span className="font-medium">{detailDebtor.contactPreference?.toUpperCase() || 'PHONE'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">{t("label.payment_history")}</span>
                            <span className="font-medium">{detailDebtor.paymentHistory || 0} {t("label.payments")}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="payments" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center text-base">
                            <DollarSign className="h-4 w-4 mr-2" />
                            {t("label.payment_history_and_settlement")}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="border rounded p-3 bg-slate-50 border-slate-200">
                              <p className="text-xs text-gray-500">{t("label.total_debt")}</p>
                              <p className="font-bold text-lg text-slate-700">{detailDebtor.debtAmount?.toLocaleString()} {t("label.uzs")}</p>
                            </div>
                            <div className="border rounded p-3 bg-emerald-50 border-emerald-200">
                              <p className="text-xs text-gray-500">{t("label.status")}</p>
                              <p className="font-bold text-lg text-emerald-600">{t("message.active")}</p>
                            </div>
                          </div>
                          <div className="border-t pt-3">
                            <p className="font-semibold mb-2">{t("label.recent_payments")}</p>
                            <p className="text-xs text-gray-500 italic">{t("label.no_payment_history_recorded_yet")}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="documents" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center text-base">
                            <FileText className="h-4 w-4 mr-2" />
                            {t("label.process_documents")}
                          </CardTitle>
                          <CardDescription>{t("label.all_uploaded_and_processed_documents_for_this_debtor")}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {profile.documents.length === 0 ? (
                              <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>{t("label.no_documents_uploaded_yet")}</AlertDescription>
                              </Alert>
                          ) : (
                              <div className="space-y-3">
                                {profile.documents.map((doc) => (
                                    <div key={doc.id} className="border rounded-lg p-4 hover:bg-slate-50 transition border-slate-200">
                                      <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3 flex-1">
                                          <FileText className="h-5 w-5 text-indigo-500 mt-1 flex-shrink-0" />
                                          <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm">{doc.documentName}</p>
                                            <p className="text-xs text-gray-500">
                                              {doc.fileType.toUpperCase()} • {(doc.content.length / 1024).toFixed(2)} {t("label.kb")}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                              {t("label.uploaded")} {new Date(doc.uploadedAt).toLocaleString()}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                              {t("label.last_updated")} {new Date(doc.updatedAt).toLocaleString()}
                                            </p>
                                          </div>
                                        </div>
                                        <Badge variant="outline" className="ml-2">
                                          {doc.fileType}
                                        </Badge>
                                      </div>
                                      <div className="mt-3 pt-3 border-t flex gap-2">
                                        <Button size="sm" variant="outline" className="text-xs">
                                          <Eye className="h-3 w-3 mr-1" />
                                          {t("button.hard_collection_view_label")}
                                        </Button>
                                        <Button size="sm" variant="outline" className="text-xs">
                                          <Download className="h-3 w-3 mr-1" />
                                          {t("button.call_log_actions_download_button")}
                                        </Button>
                                      </div>
                                    </div>
                                ))}
                              </div>
                          )}
                          <div className="border-t pt-4">
                            <div className="grid grid-cols-3 gap-3 text-center">
                              <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                                <p className="text-xs text-gray-600">{t("label.total_documents")}</p>
                                <p className="font-bold text-lg text-indigo-600">{profile.documents.length}</p>
                              </div>
                              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                                <p className="text-xs text-gray-600">{t("label.total_size")}</p>
                                <p className="font-bold text-lg text-emerald-600">
                                  {(profile.documents.reduce((sum, d) => sum + d.content.length, 0) / 1024).toFixed(1)} {t("label.kb")}
                                </p>
                              </div>
                              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                                <p className="text-xs text-gray-600">{t("label.versions")}</p>
                                <p className="font-bold text-lg text-amber-600">
                                  {profile.documents.reduce((sum, d) => sum + (d.versions?.length || 0), 0)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="process" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center text-base">
                            <Clock className="h-4 w-4 mr-2" />
                            {t("label.complete_process_view")}
                          </CardTitle>
                          <CardDescription>{t("label.process_timeline_communications_and_case_status")}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                              <p className="text-xs text-gray-600">{t("label.legal_status")}</p>
                              <p className="font-bold text-sm text-indigo-700">{profile.legalStatus.toUpperCase()}</p>
                            </div>
                            <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
                              <p className="text-xs text-gray-600">{t("label.active_cases")}</p>
                              <p className="font-bold text-sm text-slate-700">{profile.legalCases.length}</p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h4 className="font-semibold text-sm">{t("label.process_timeline")}</h4>
                            {profile.timeline.length === 0 ? (
                                <p className="text-xs text-gray-500">{t("label.no_timeline_events_yet")}</p>
                            ) : (
                                <div className="space-y-2">
                                  {profile.timeline.map((item, idx) => (
                                      <div key={idx} className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                          <div
                                              className={`h-3 w-3 rounded-full border-2 ${
                                                  item.status === 'completed'
                                                      ? 'bg-emerald-500 border-emerald-500'
                                                      : item.status === 'in_progress'
                                                          ? 'bg-indigo-500 border-indigo-500'
                                                          : 'bg-slate-300 border-slate-300'
                                              }`}
                                          />
                                          {idx < profile.timeline.length - 1 && (
                                              <div className="h-6 w-0.5 bg-gray-200 my-1" />
                                          )}
                                        </div>
                                        <div className="pb-2 text-xs">
                                          <p className="font-semibold text-gray-700">{item.title}</p>
                                          <Badge variant="outline" className="text-xs mt-1">
                                            {item.status}
                                          </Badge>
                                          {item.timestamp && (
                                              <p className="text-gray-500 text-xs mt-1">
                                                {new Date(item.timestamp).toLocaleString()}
                                              </p>
                                          )}
                                        </div>
                                      </div>
                                  ))}
                                </div>
                            )}
                          </div>

                          <div className="border-t pt-4 space-y-3">
                            <h4 className="font-semibold text-sm">{t("label.communication_summary")}</h4>
                            <div className="grid grid-cols-2 gap-3 text-xs">
                              <div className="p-2 bg-amber-50 rounded border border-amber-100">
                                <p className="text-gray-600">{t("label.total_communications")}</p>
                                <p className="font-bold text-amber-700">{profile.communicationLogs.length}</p>
                              </div>
                              <div className="p-2 bg-emerald-50 rounded border border-emerald-100">
                                <p className="text-gray-600">{t("label.successful")}</p>
                                <p className="font-bold text-emerald-700">
                                  {profile.communicationLogs.filter(l => l.status === 'success').length}
                                </p>
                              </div>
                            </div>
                          </div>

                          {profile.legalCases.length > 0 && (
                              <div className="border-t pt-4 space-y-3">
                                <h4 className="font-semibold text-sm">{t("label.active_legal_cases")}</h4>
                                <div className="space-y-2">
                                  {profile.legalCases.map((caseItem) => (
                                      <div key={caseItem.id} className="p-3 border rounded-lg bg-slate-50 border-slate-200">
                                        <p className="font-semibold text-sm">{caseItem.caseNumber}</p>
                                        <p className="text-xs text-gray-600">{t("label.court")} {caseItem.courtName}</p>
                                        <Badge variant="secondary" className="text-xs mt-2">
                                          {caseItem.status}
                                        </Badge>
                                      </div>
                                  ))}
                                </div>
                              </div>
                          )}

                          <div className="border-t pt-4">
                            <div className="grid grid-cols-3 gap-2 text-center text-xs">
                              <div className="p-2 bg-indigo-50 rounded border border-indigo-200">
                                <p className="text-gray-600">{t("label.payments")}</p>
                                <p className="font-bold text-indigo-700">{profile.paymentHistory.length}</p>
                              </div>
                              <div className="p-2 bg-amber-50 rounded border border-amber-200">
                                <p className="text-gray-600">{t("label.notifications")}</p>
                                <p className="font-bold text-amber-700">{profile.notifications.length}</p>
                              </div>
                              <div className="p-2 bg-emerald-50 rounded border border-emerald-200">
                                <p className="text-gray-600">{t("label.documents")}</p>
                                <p className="font-bold text-emerald-700">{profile.documents.length}</p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>

                  {/* Action Buttons */}
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                      {t("button.close")}
                    </Button>
                    <Button className="bg-indigo-600 hover:bg-indigo-700">
                      <Phone className="h-4 w-4 mr-2" />
                      {t("button.call")}
                    </Button>
                    <Button variant="outline" className="text-indigo-600">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {t("button.sms")}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
        )}
      </div>
  );
};

// ============================================================================
// DEBTOR SELECTION DIALOG
// ============================================================================

interface DebtorSelectionDialogProps {
  document: StepOneData;
  allDebtors: DebtorRecord[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (debtorIds: string[]) => void;
}

const DebtorSelectionDialog: React.FC<DebtorSelectionDialogProps> = ({
                                                                       document,
                                                                       allDebtors,
                                                                       isOpen,
                                                                       onClose,
                                                                       onSave,
                                                                     }) => {
  const { t } = useLanguage();
  const [selectedDebtorIds, setSelectedDebtorIds] = useState<Set<string>>(
      new Set(document.selectedDebtors)
  );

  const handleToggleDebtor = (debtorId: string) => {
    setSelectedDebtorIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(debtorId)) {
        newSet.delete(debtorId);
      } else {
        newSet.add(debtorId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedDebtorIds.size === allDebtors.length) {
      setSelectedDebtorIds(new Set());
    } else {
      setSelectedDebtorIds(new Set(allDebtors.map((d) => d.id)));
    }
  };

  return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("label.select_debtors_for")} {document.documentName}</DialogTitle>
            <DialogDescription>
              {t("label.choose_which_debtors_this_document_should_be_sent_to")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded border border-slate-200">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                    type="checkbox"
                    checked={selectedDebtorIds.size === allDebtors.length && allDebtors.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4"
                />
                <span className="text-sm font-medium">
                {t("button.select_all")}{allDebtors.length})
              </span>
              </label>
              <span className="text-sm text-slate-600">
              {selectedDebtorIds.size} {t("label.selected")}
            </span>
            </div>

            {allDebtors.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.no_debtors_available")}</AlertDescription>
                </Alert>
            ) : (
                <div className="space-y-2">
                  {allDebtors.map((debtor) => (
                      <label
                          key={debtor.id}
                          className="flex items-center space-x-3 p-3 border rounded cursor-pointer hover:bg-slate-50 border-slate-200"
                      >
                        <input
                            type="checkbox"
                            checked={selectedDebtorIds.has(debtor.id)}
                            onChange={() => handleToggleDebtor(debtor.id)}
                            className="w-4 h-4"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{debtor.name}</p>
                          <p className="text-xs text-gray-500">
                            {debtor.phoneNumber} • {debtor.contractNumber}
                          </p>
                        </div>
                        <Badge variant="outline">{debtor.debtAmount.toLocaleString()} {t("label.uzs")}</Badge>
                      </label>
                  ))}
                </div>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              {t("button.cancel")}
            </Button>
            <Button
                onClick={() => onSave(Array.from(selectedDebtorIds))}
                className="bg-indigo-600 hover:bg-indigo-700"
            >
              {t("button.save_selection")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
  );
};

// ============================================================================
// STEP 1: DOCUMENT IMPORT, EDITING & AUTO-FILL
// ============================================================================

interface StepOneProps {
  profile: DebtorLegalProfile;
  setProfile: React.Dispatch<React.SetStateAction<DebtorLegalProfile>>;
  onEditDocument: (doc: StepOneData) => void;
  debtor?: DebtorRecord;
  allDebtors?: DebtorRecord[];
}

const StepOneDocumentManagement: React.FC<StepOneProps> = ({ profile, setProfile, onEditDocument, debtor, allDebtors = [] }) => {
  const { t } = useLanguage();
  const [showDebtorSelection, setShowDebtorSelection] = useState(false);
  const [editingDocumentDebtors, setEditingDocumentDebtors] = useState<StepOneData | null>(null);

  const handleFileImport = useCallback(async (file: File) => {
    if (!file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
      showNotification('Please upload a Word document (.doc or .docx)', 'error');
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      const content = result.value;

      const newDocument: StepOneData = {
        id: Date.now().toString(),
        debtorId: profile.debtorId,
        documentName: file.name.replace(/\.[^/.]+$/, ''),
        content,
        fileType: file.name.endsWith('.docx') ? 'docx' : 'doc',
        originalFileName: file.name,
        uploadedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        uploadedBy: 'Current User',
        versions: [
          {
            id: Date.now().toString(),
            version: 1,
            content,
            savedBy: 'Current User',
            savedAt: new Date().toISOString(),
          },
        ],
        selectedDebtors: [],
      };

      const validation = debtor ? validateLegalDocument(newDocument, debtor) : { isValid: true, errors: [], warnings: [], validatedAt: new Date().toISOString() };

      setProfile((prev) => ({
        ...prev,
        documents: [...prev.documents, newDocument],
        documentValidation: validation,
        timeline: prev.timeline.map((item) =>
            item.step === 1 ? { ...item, status: 'in_progress' } : item
        ),
      }));

      if (!validation.isValid) {
        showNotification(`Validation failed: ${validation.errors[0].message}`, 'error');
      } else if (validation.warnings.length > 0) {
        showNotification(`Warning: ${validation.warnings[0].message}`, 'info');
      } else {
        showNotification('Document imported successfully', 'success');
      }
    } catch (error) {
      showNotification(`Error importing document: ${error instanceof Error ? error.message : String(error)}`, 'error');
    }
  }, [profile.debtorId, setProfile, debtor]);

  const handleSaveDebtorSelection = useCallback((debtorIds: string[]) => {
    if (!editingDocumentDebtors) return;

    setProfile((prev) => ({
      ...prev,
      documents: prev.documents.map((doc) =>
          doc.id === editingDocumentDebtors.id
              ? { ...doc, selectedDebtors: debtorIds }
              : doc
      ),
    }));

    setShowDebtorSelection(false);
    setEditingDocumentDebtors(null);
  }, [editingDocumentDebtors, setProfile]);

  return (
      <div className="space-y-6">
        {/* FILE UPLOAD */}
        <FileUploadZone onFileSelected={handleFileImport} />

        {/* VALIDATION RESULTS */}
        {profile.documentValidation && (
            <>
              {!profile.documentValidation.isValid && (
                  <Alert className="bg-rose-50 border-rose-200">
                    <AlertCircle className="h-4 w-4 text-rose-600" />
                    <AlertDescription className="text-rose-700">
                      <strong>{t("label.validation_errors")}</strong>
                      <ul className="mt-2 ml-4 list-disc space-y-1">
                        {profile.documentValidation.errors.map((err, idx) => (
                            <li key={idx}>{err.message}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
              )}
              {profile.documentValidation.warnings.length > 0 && (
                  <Alert className="bg-amber-50 border-amber-200">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-700">
                      <strong>{t("label.warnings")}</strong>
                      <ul className="mt-2 ml-4 list-disc space-y-1">
                        {profile.documentValidation.warnings.map((warn, idx) => (
                            <li key={idx}>{warn.message}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
              )}
            </>
        )}

        {/* DOCUMENT LIST */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">{t("label.imported_documents")}</h3>
          {profile.documents.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{t("label.no_documents_imported_yet_upload_a_word_file_to_get_started")}</AlertDescription>
              </Alert>
          ) : (
              <div className="grid gap-4">
                {profile.documents.map((doc) => (
                    <DocumentCard
                        key={doc.id}
                        document={doc}
                        onEdit={() => onEditDocument(doc)}
                        onDelete={() => {
                          setProfile((prev) => ({
                            ...prev,
                            documents: prev.documents.filter((d) => d.id !== doc.id),
                          }));
                        }}
                        onEditDebtors={() => {
                          setEditingDocumentDebtors(doc);
                          setShowDebtorSelection(true);
                        }}
                        allDebtors={allDebtors}
                    />
                ))}
              </div>
          )}
        </div>

        {/* DEBTOR SELECTION DIALOG */}
        {showDebtorSelection && editingDocumentDebtors && (
            <DebtorSelectionDialog
                document={editingDocumentDebtors}
                allDebtors={allDebtors}
                isOpen={showDebtorSelection}
                onClose={() => {
                  setShowDebtorSelection(false);
                  setEditingDocumentDebtors(null);
                }}
                onSave={handleSaveDebtorSelection}
            />
        )}

        {/* KEYWORD REFERENCE */}
        <KeywordReference />
      </div>
  );
};

// ============================================================================
// STEP 2: SEND TO PPT & RECEIVE BACK
// ============================================================================

interface StepTwoProps {
  profile: DebtorLegalProfile;
  setProfile: React.Dispatch<React.SetStateAction<DebtorLegalProfile>>;
  allDebtors?: DebtorRecord[];
}

const StepTwoPPTIntegration: React.FC<StepTwoProps> = ({ profile, setProfile, allDebtors = [] }) => {
  const { t } = useLanguage();
  const [sending, setSending] = useState(false);

  const handleSendToPPT = useCallback(async () => {
    if (profile.documents.length === 0) {
      showNotification('No documents to send. Please upload a document first.', 'error');
      return;
    }

    setSending(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const pptResponse: PPTResponse = {
        id: Date.now().toString(),
        documentId: profile.documents[0].id,
        status: 'sent',
        sentAt: new Date().toISOString(),
      };

      const communicationLog = createCommunicationLog(
          'system',
          'document_sent',
          'Document Sent to PPT',
          `Document "${profile.documents[0].documentName}" sent to PPT system for processing`,
          'success',
          { documentId: profile.documents[0].id, pptResponseId: pptResponse.id }
      );

      setProfile((prev) => ({
        ...prev,
        pptResponse,
        communicationLogs: [...prev.communicationLogs, communicationLog],
        timeline: prev.timeline.map((item) =>
            item.step === 2 ? { ...item, status: 'in_progress', timestamp: new Date().toISOString() } : item
        ),
      }));

      showNotification('Document sent to PPT successfully', 'success');
    } catch (error) {
      showNotification(`Error sending to PPT: ${error instanceof Error ? error.message : String(error)}`, 'error');
    } finally {
      setSending(false);
    }
  }, [profile.documents, setProfile]);

  const handleReceiveFromPPT = useCallback(async () => {
    setSending(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const communicationLog = createCommunicationLog(
          'ppt',
          'document_received',
          'Document Processed - Response from PPT',
          'Document has been processed successfully by PPT system',
          'success',
          { result: 'Document processed successfully' }
      );

      setProfile((prev) => ({
        ...prev,
        pptResponse: prev.pptResponse
            ? {
              ...prev.pptResponse,
              status: 'received',
              receivedAt: new Date().toISOString(),
              result: 'Document processed successfully',
            }
            : undefined,
        communicationLogs: [...prev.communicationLogs, communicationLog],
        timeline: prev.timeline.map((item) =>
            item.step === 2 ? { ...item, status: 'completed', timestamp: new Date().toISOString() } : item
        ),
      }));

      showNotification('Response received from PPT', 'success');
    } catch (error) {
      showNotification(`Error receiving from PPT: ${error instanceof Error ? error.message : String(error)}`, 'error');
    } finally {
      setSending(false);
    }
  }, [setProfile]);

  const selectedDebtors = getSelectedDebtorsInfo(profile, allDebtors);

  return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("label.ppt_system_integration")}</CardTitle>
            <CardDescription>{t("label.send_documents_to_ppt_for_selected_debtors_and_receive_proce")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.documents.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.please_create_and_import_documents_in_step_1_first")}</AlertDescription>
                </Alert>
            ) : (
                <>
                  {/* SELECTED DEBTORS INFO */}
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                    <h4 className="font-semibold text-sm mb-2 flex items-center">
                      <Users className="w-4 h-4 mr-2" />
                      {t("label.document")} {profile.documents[0].documentName}
                    </h4>
                    {selectedDebtors.length === 0 ? (
                        <p className="text-sm text-gray-600 italic">{t("label.no_debtors_selected_for_this_document")}</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {selectedDebtors.map((debtor) => (
                              <div key={debtor.id} className="bg-white p-2 rounded border border-indigo-100 text-xs">
                                <p className="font-medium">{debtor.name}</p>
                                <p className="text-gray-600">{debtor.phoneNumber}</p>
                              </div>
                          ))}
                        </div>
                    )}
                    <p className="text-xs text-gray-600 mt-2">{t("label.total")} {selectedDebtors.length} {t("label.debtor_s")}</p>
                  </div>

                  {/* SEND TO PPT */}
                  <div>
                    <h4 className="font-semibold mb-2">{t("label.1_send_document_to_ppt")}</h4>
                    <Button
                        onClick={handleSendToPPT}
                        disabled={sending || profile.pptResponse?.status === 'sent'}
                        className="w-full"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {t("button.send_to_ppt")}
                    </Button>
                    {profile.pptResponse?.sentAt && (
                        <p className="text-sm text-gray-500 mt-2">
                          {t("label.sent_at")} {new Date(profile.pptResponse.sentAt).toLocaleString()}
                        </p>
                    )}
                  </div>

                  {/* RECEIVE FROM PPT */}
                  <div>
                    <h4 className="font-semibold mb-2">{t("label.2_receive_response_from_ppt")}</h4>
                    <Button
                        onClick={handleReceiveFromPPT}
                        disabled={sending || !profile.pptResponse || profile.pptResponse.status === 'received'}
                        className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {t("button.receive_response")}
                    </Button>
                    {profile.pptResponse?.receivedAt && (
                        <p className="text-sm text-gray-500 mt-2">
                          {t("label.received_at")} {new Date(profile.pptResponse.receivedAt).toLocaleString()}
                        </p>
                    )}
                  </div>

                  {/* DISPLAY RESPONSE */}
                  {profile.pptResponse?.status === 'received' && (
                      <Alert className="bg-indigo-50 border-indigo-200">
                        <AlertCircle className="h-4 w-4 text-indigo-600" />
                        <AlertDescription>
                          {t("label.result")} {profile.pptResponse.result || 'Processing complete'}
                        </AlertDescription>
                      </Alert>
                  )}
                </>
            )}
          </CardContent>
        </Card>
      </div>
  );
};

// ============================================================================
// STEP 3: SEND TO ADOLAT & RECEIVE ACTION
// ============================================================================

interface StepThreeProps {
  profile: DebtorLegalProfile;
  setProfile: React.Dispatch<React.SetStateAction<DebtorLegalProfile>>;
  allDebtors?: DebtorRecord[];
}

const StepThreeAdolatIntegration: React.FC<StepThreeProps> = ({ profile, setProfile, allDebtors = [] }) => {
  const { t } = useLanguage();
  const [sending, setSending] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSendToAdolat = useCallback(async () => {
    if (!profile.pptResponse || profile.pptResponse.status !== 'received') {
      showNotification('Please complete Step 2 (PPT) first before sending to Adolat', 'error');
      return;
    }

    setShowConfirmation(true);
  }, [profile.pptResponse]);

  const handleConfirmAndSendToAdolat = useCallback(async () => {
    setSending(true);
    setShowConfirmation(false);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const adolatAction: AdolatAction = {
        id: Date.now().toString(),
        documentId: profile.documents[0].id,
        status: 'sent',
        sentAt: new Date().toISOString(),
        action: null,
      };

      const selectedDebtorsInfo = getSelectedDebtorsInfo(profile, allDebtors);
      const communicationLog = createCommunicationLog(
          'system',
          'document_sent',
          'Case Submitted to Adolat',
          `Legal case submitted to Adolat court system for ${selectedDebtorsInfo.length} debtor(s)`,
          'success',
          { documentId: profile.documents[0].id, adolatActionId: adolatAction.id, debtorCount: selectedDebtorsInfo.length }
      );

      setProfile((prev) => ({
        ...prev,
        adolatAction,
        legalStatus: 'filed',
        communicationLogs: [...prev.communicationLogs, communicationLog],
        timeline: prev.timeline.map((item) =>
            item.step === 3 ? { ...item, status: 'in_progress', timestamp: new Date().toISOString() } : item
        ),
      }));

      showNotification('Document sent to Adolat successfully', 'success');
    } catch (error) {
      showNotification(`Error sending to Adolat: ${error instanceof Error ? error.message : String(error)}`, 'error');
    } finally {
      setSending(false);
    }
  }, [profile, setProfile, allDebtors]);

  const selectedDebtors = getSelectedDebtorsInfo(profile, allDebtors);

  const handleReceiveAdolatAction = useCallback(async () => {
    setSending(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const randomAction = ADOLAT_ACTIONS[Math.floor(Math.random() * ADOLAT_ACTIONS.length)];
      const caseNumber = randomAction === 'case_opened' ? `CASE-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}` : undefined;

      const legalCase: LegalCase | null = randomAction === 'case_opened' ? {
        id: Date.now().toString(),
        caseNumber: caseNumber!,
        filedDate: new Date().toISOString(),
        courtName: 'Adolat Court of Justice',
        status: 'filed',
        documents: profile.documents.map(d => d.id),
      } : null;

      const notification: NotificationAlert = {
        id: Date.now().toString(),
        type: randomAction === 'fine' ? 'action_required' : 'status_change',
        title: `Adolat Action: ${randomAction.replace('_', ' ').toUpperCase()}`,
        message: randomAction === 'case_opened'
            ? `Case ${caseNumber} has been opened. Court hearing may be scheduled soon.`
            : randomAction === 'documents_requested'
                ? 'Adolat has requested additional documents. Please provide them as soon as possible.'
                : randomAction === 'rejected'
                    ? 'Your case submission has been rejected. Please review and resubmit.'
                    : 'Fine has been imposed. Payment is required.',
        createdAt: new Date().toISOString(),
        dueDate: randomAction === 'fine' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : undefined,
        priority: randomAction === 'fine' ? 'high' : 'medium',
        isRead: false,
      };

      const communicationLog = createCommunicationLog(
          'adolat',
          'action',
          `Adolat Action: ${randomAction.toUpperCase()}`,
          `Action received from Adolat: ${randomAction}${caseNumber ? ` - Case Number: ${caseNumber}` : ''}`,
          'success',
          { action: randomAction, caseNumber, amount: randomAction === 'fine' ? 500000 : undefined }
      );

      setProfile((prev) => ({
        ...prev,
        adolatAction: prev.adolatAction
            ? {
              ...prev.adolatAction,
              status: 'action_received',
              actionReceivedAt: new Date().toISOString(),
              action: randomAction,
              amount: randomAction === 'fine' ? 500000 : undefined,
              caseNumber: caseNumber || undefined,
            }
            : undefined,
        legalStatus: randomAction === 'case_opened' ? 'in_court' : randomAction === 'rejected' ? 'dismissed' : prev.legalStatus,
        legalCases: legalCase ? [...prev.legalCases, legalCase] : prev.legalCases,
        communicationLogs: [...prev.communicationLogs, communicationLog],
        notifications: [...prev.notifications, notification],
        timeline: prev.timeline.map((item) =>
            item.step === 3 ? { ...item, status: 'completed', timestamp: new Date().toISOString() } : item
        ),
      }));

      showNotification(`Action received from Adolat: ${randomAction.replace('_', ' ').toUpperCase()}`, 'success');
    } catch (error) {
      showNotification(`Error receiving from Adolat: ${error instanceof Error ? error.message : String(error)}`, 'error');
    } finally {
      setSending(false);
    }
  }, [profile, setProfile]);

  return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("label.adolat_system_integration")}</CardTitle>
            <CardDescription>{t("label.send_documents_to_government_adolat_system_and_receive_legal")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!profile.pptResponse || profile.pptResponse.status !== 'received' ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.please_complete_step_2_ppt_before_proceeding")}</AlertDescription>
                </Alert>
            ) : (
                <>
                  {/* DOCUMENTS CONFIRMATION */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h4 className="font-semibold text-sm mb-3 flex items-center">
                      <FileText className="w-4 h-4 mr-2" />
                      {t("label.documents_to_send")}
                    </h4>
                    <div className="space-y-2">
                      {profile.documents.map((doc) => (
                          <div key={doc.id} className="bg-white p-3 rounded border border-amber-100">
                            <p className="font-medium text-sm">{doc.documentName}</p>
                            <p className="text-xs text-gray-600">{doc.versions.length} {t("label.version_s")} {new Date(doc.updatedAt).toLocaleDateString()}</p>
                          </div>
                      ))}
                    </div>
                  </div>

                  {/* SELECTED DEBTORS INFO */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <h4 className="font-semibold text-sm mb-3 flex items-center">
                      <Users className="w-4 h-4 mr-2" />
                      {t("label.debtors_to_include")}
                    </h4>
                    {selectedDebtors.length === 0 ? (
                        <p className="text-sm text-gray-600 italic">{t("label.no_debtors_selected")}</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {selectedDebtors.map((debtor) => (
                              <div key={debtor.id} className="bg-white p-2 rounded border border-emerald-100 text-xs">
                                <p className="font-medium">{debtor.name}</p>
                                <p className="text-gray-600">{debtor.phoneNumber}</p>
                                <p className="text-gray-500 mt-1">{t("label.debt")} {debtor.debtAmount.toLocaleString()} {t("label.uzs")}</p>
                              </div>
                          ))}
                        </div>
                    )}
                    <p className="text-xs text-gray-600 mt-2">{t("label.total")} {selectedDebtors.length} {t("label.debtor_s")}</p>
                  </div>

                  {/* SEND TO ADOLAT */}
                  <div>
                    <h4 className="font-semibold mb-2">{t("label.1_send_to_adolat")}</h4>
                    <Button
                        onClick={handleSendToAdolat}
                        disabled={sending || profile.adolatAction?.status === 'sent' || selectedDebtors.length === 0}
                        className="w-full"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {t("button.send_to_adolat")}
                    </Button>
                    {profile.adolatAction?.sentAt && (
                        <p className="text-sm text-gray-500 mt-2">
                          {t("label.sent_at")} {new Date(profile.adolatAction.sentAt).toLocaleString()}
                        </p>
                    )}
                  </div>

                  {/* RECEIVE ADOLAT ACTION */}
                  <div>
                    <h4 className="font-semibold mb-2">{t("label.2_receive_adolat_action")}</h4>
                    <Button
                        onClick={handleReceiveAdolatAction}
                        disabled={sending || !profile.adolatAction || profile.adolatAction.status === 'action_received'}
                        className="w-full"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      {t("button.check_action_result")}
                    </Button>
                    {profile.adolatAction?.actionReceivedAt && (
                        <p className="text-sm text-gray-500 mt-2">
                          {t("label.received_at")} {new Date(profile.adolatAction.actionReceivedAt).toLocaleString()}
                        </p>
                    )}
                  </div>

                  {/* DISPLAY ACTION RESULT */}
                  {profile.adolatAction?.status === 'action_received' && profile.adolatAction?.action && (
                      <ActionResultDisplay action={profile.adolatAction} />
                  )}
                </>
            )}
          </CardContent>
        </Card>

        {/* LEGAL CASES */}
        {profile.legalCases.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("label.active_legal_cases")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {profile.legalCases.map((legalCase) => (
                      <div key={legalCase.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold">{legalCase.caseNumber}</p>
                            <p className="text-sm text-gray-600">{legalCase.courtName}</p>
                          </div>
                          <Badge>{legalCase.status}</Badge>
                        </div>
                        <div className="text-sm space-y-1">
                          <p>{t("label.filed")} {new Date(legalCase.filedDate).toLocaleDateString()}</p>
                          {legalCase.judgeAssigned && <p>{t("label.judge")} {legalCase.judgeAssigned}</p>}
                          {legalCase.nextHearingDate && <p>{t("label.next_hearing")} {new Date(legalCase.nextHearingDate).toLocaleDateString()}</p>}
                        </div>
                      </div>
                  ))}
                </div>
              </CardContent>
            </Card>
        )}

        {/* CONFIRMATION DIALOG */}
        {showConfirmation && (
            <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{t("label.confirm_send_to_adolat")}</DialogTitle>
                  <DialogDescription>
                    {t("label.please_review_the_documents_and_debtors_before_sending_to_ad")}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-2">{t("label.documents")}</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {profile.documents.map((doc) => (
                          <li key={doc.id}>• {doc.documentName}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm mb-2">{t("label.debtors")}{selectedDebtors.length}):</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {selectedDebtors.map((debtor) => (
                          <li key={debtor.id}>• {debtor.name}</li>
                      ))}
                    </ul>
                  </div>

                  <Alert className="bg-indigo-50 border-indigo-200">
                    <AlertCircle className="h-4 w-4 text-indigo-600" />
                    <AlertDescription className="text-indigo-900 text-sm">
                      {t("label.the_documents_will_be_automatically_attached_to_debtor_detai")}
                    </AlertDescription>
                  </Alert>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowConfirmation(false)}>
                    {t("button.cancel")}
                  </Button>
                  <Button
                      onClick={handleConfirmAndSendToAdolat}
                      disabled={sending}
                      className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    {sending ? 'Sending...' : 'Confirm & Send'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
        )}
      </div>
  );
};

// ============================================================================
// PAYMENT MANAGEMENT PANEL
// ============================================================================

interface PaymentManagementPanelProps {
  profile: DebtorLegalProfile;
  setProfile: React.Dispatch<React.SetStateAction<DebtorLegalProfile>>;
  selectedDebtor?: DebtorRecord;
}

const PaymentManagementPanel: React.FC<PaymentManagementPanelProps> = ({ profile, setProfile, selectedDebtor }) => {
  const { t } = useLanguage();
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [newPayment, setNewPayment] = useState<Partial<PaymentRecord>>({
    amount: 0,
    paymentMethod: 'bank_transfer',
    status: 'completed',
  });

  const { totalPaid, remainingDebt, settlementPercentage } = useMemo(() => {
    const paid = profile.paymentHistory
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);

    const remaining = (selectedDebtor?.debtAmount || 0) - paid;
    const percentage = selectedDebtor?.debtAmount ? (paid / selectedDebtor.debtAmount) * 100 : 0;

    return {
      totalPaid: paid,
      remainingDebt: remaining,
      settlementPercentage: percentage,
    };
  }, [profile.paymentHistory, selectedDebtor?.debtAmount]);

  const handleAddPayment = useCallback(() => {
    if (!newPayment.amount || newPayment.amount <= 0) {
      showNotification('Please enter a valid payment amount', 'error');
      return;
    }

    const payment: PaymentRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: newPayment.amount,
      paymentMethod: (newPayment.paymentMethod || 'bank_transfer') as PaymentRecord['paymentMethod'],
      status: (newPayment.status || 'completed') as PaymentRecord['status'],
      notes: newPayment.notes,
      remainingDebt: remainingDebt - newPayment.amount,
    };

    setProfile((prev) => ({
      ...prev,
      paymentHistory: [...prev.paymentHistory, payment],
      legalStatus: remainingDebt - (newPayment.amount || 0) <= 0 ? 'resolved' : prev.legalStatus,
    }));

    setNewPayment({ amount: 0, paymentMethod: 'bank_transfer', status: 'completed' });
    setShowAddPayment(false);
  }, [newPayment, remainingDebt, setProfile]);

  return (
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>{t("label.payment_management")}</CardTitle>
              <CardDescription>{t("label.track_and_manage_debt_payments_and_settlements")}</CardDescription>
            </div>
            <Button onClick={() => setShowAddPayment(!showAddPayment)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              {t("button.add_payment")}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* PAYMENT SUMMARY */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border border-indigo-200 rounded-lg p-4 bg-indigo-50">
              <p className="text-xs text-gray-600">{t("label.original_debt")}</p>
              <p className="text-2xl font-bold text-indigo-700">{(selectedDebtor?.debtAmount || 0).toLocaleString()} {t("label.uzs")}</p>
            </div>
            <div className="border border-emerald-200 rounded-lg p-4 bg-emerald-50">
              <p className="text-xs text-gray-600">{t("label.total_paid")}</p>
              <p className="text-2xl font-bold text-emerald-700">{totalPaid.toLocaleString()} {t("label.uzs")}</p>
            </div>
            <div className="border border-amber-200 rounded-lg p-4 bg-amber-50">
              <p className="text-xs text-gray-600">{t("label.remaining")}</p>
              <p className="text-2xl font-bold text-amber-700">{Math.max(0, remainingDebt).toLocaleString()} {t("label.uzs")}</p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
              <p className="text-xs text-gray-600">{t("label.settlement")}</p>
              <p className="text-2xl font-bold text-slate-700">{Math.min(100, Math.round(settlementPercentage))}%</p>
            </div>
          </div>

          {/* ADD PAYMENT FORM */}
          {showAddPayment && (
              <Card className="border-2 border-dashed border-slate-300 bg-slate-50">
                <CardContent className="p-4 space-y-4">
                  <h4 className="font-semibold">{t("label.record_new_payment")}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="payment-amount">{t("label.amount_uzs")}</Label>
                      <Input
                          id="payment-amount"
                          type="number"
                          placeholder={t("label.0")}
                          value={newPayment.amount || 0}
                          onChange={(e) => setNewPayment({ ...newPayment, amount: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="payment-method">{t("label.payment_method")}</Label>
                      <Select value={newPayment.paymentMethod || 'bank_transfer'} onValueChange={(val) => setNewPayment({ ...newPayment, paymentMethod: val as PaymentRecord['paymentMethod'] })}>
                        <SelectTrigger id="payment-method">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_METHODS.map((method) => (
                              <SelectItem key={method.value} value={method.value}>
                                {method.label}
                              </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="payment-status">{t("label.status")}</Label>
                      <Select value={newPayment.status || 'completed'} onValueChange={(val) => setNewPayment({ ...newPayment, status: val as PaymentRecord['status'] })}>
                        <SelectTrigger id="payment-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_STATUS_OPTIONS.map((status) => (
                              <SelectItem key={status.value} value={status.value}>
                                {status.label}
                              </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="payment-notes">{t("label.notes")}</Label>
                      <Input
                          id="payment-notes"
                          placeholder={t("label.calls_removal_form_notes")}
                          value={newPayment.notes || ''}
                          onChange={(e) => setNewPayment({ ...newPayment, notes: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setShowAddPayment(false)}>
                      {t("button.cancel")}
                    </Button>
                    <Button onClick={handleAddPayment} className="bg-emerald-600 hover:bg-emerald-700">
                      {t("button.record_payment")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
          )}

          {/* PAYMENT HISTORY */}
          <div>
            <h4 className="font-semibold mb-4">{t("button.payment_history")}</h4>
            {profile.paymentHistory.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.no_payments_recorded_yet")}</AlertDescription>
                </Alert>
            ) : (
                <ScrollArea className="h-64">
                  <div className="space-y-3 pr-4">
                    {[...profile.paymentHistory].reverse().map((payment) => (
                        <div key={payment.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-sm">{payment.amount.toLocaleString()} {t("label.uzs")}</p>
                              <p className="text-xs text-gray-500">{payment.paymentMethod.replace('_', ' ').toUpperCase()}</p>
                            </div>
                            <Badge variant={payment.status === 'completed' ? 'default' : payment.status === 'pending' ? 'secondary' : 'destructive'}>
                              {payment.status}
                            </Badge>
                          </div>
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>{new Date(payment.date).toLocaleDateString()}</span>
                            {payment.remainingDebt !== undefined && <span>{t("label.remaining")} {payment.remainingDebt.toLocaleString()} {t("label.uzs")}</span>}
                          </div>
                          {payment.notes && <p className="text-xs text-gray-600 mt-2 italic">{payment.notes}</p>}
                        </div>
                    ))}
                  </div>
                </ScrollArea>
            )}
          </div>
        </CardContent>
      </Card>
  );
};

// ============================================================================
// COMMUNICATIONS & NOTIFICATIONS PANEL
// ============================================================================

interface CommunicationsPanelProps {
  profile: DebtorLegalProfile;
  setProfile: React.Dispatch<React.SetStateAction<DebtorLegalProfile>>;
}

const CommunicationsPanel: React.FC<CommunicationsPanelProps> = ({ profile, setProfile }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'notifications' | 'logs'>('notifications');

  const handleMarkAsRead = useCallback((notificationId: string) => {
    setProfile((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  }, [setProfile]);

  const unreadCount = profile.notifications.filter(n => !n.isRead).length;

  return (
      <div className="space-y-6">
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as 'notifications' | 'logs')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="notifications">
              {t("label.notifications")} {unreadCount > 0 && <Badge className="ml-2">{unreadCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="logs">{t("label.communication_logs")}</TabsTrigger>
          </TabsList>

          <TabsContent value="notifications" className="space-y-4">
            {profile.notifications.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.no_notifications_at_this_time")}</AlertDescription>
                </Alert>
            ) : (
                <div className="space-y-3">
                  {profile.notifications.map((notification) => (
                      <Card key={notification.id} className={notification.isRead ? 'opacity-60' : 'border-2 border-indigo-300'}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">{notification.title}</h4>
                                <Badge variant={notification.priority === 'high' ? 'destructive' : notification.priority === 'medium' ? 'default' : 'outline'}>
                                  {notification.priority}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                              <div className="flex gap-4 text-xs text-gray-500">
                                <span>{new Date(notification.createdAt).toLocaleString()}</span>
                                {notification.dueDate && <span>{t("label.due")} {new Date(notification.dueDate).toLocaleDateString()}</span>}
                              </div>
                            </div>
                            {!notification.isRead && (
                                <Button size="sm" variant="outline" onClick={() => handleMarkAsRead(notification.id)}>
                                  {t("button.mark_read")}
                                </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                  ))}
                </div>
            )}
          </TabsContent>

          <TabsContent value="logs" className="space-y-4">
            {profile.communicationLogs.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{t("label.no_communication_history_yet")}</AlertDescription>
                </Alert>
            ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-3 pr-4">
                    {[...profile.communicationLogs].reverse().map((log) => (
                        <div key={log.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-sm">{log.subject}</p>
                              <p className="text-xs text-gray-500">{log.sender.toUpperCase()} - {log.type}</p>
                            </div>
                            <Badge variant={log.status === 'success' ? 'default' : log.status === 'pending' ? 'secondary' : 'destructive'}>
                              {log.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{log.message}</p>
                          <p className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</p>
                        </div>
                    ))}
                  </div>
                </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </div>
  );
};

// ============================================================================
// REUSABLE COMPONENTS
// ============================================================================

const FileUploadZone: React.FC<{ onFileSelected: (file: File) => void }> = ({ onFileSelected }) => {
  const { t } = useLanguage();
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'application/msword': ['.doc'] },
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onFileSelected(acceptedFiles[0]);
      }
    },
  });

  return (
      <Card>
        <CardHeader>
          <CardTitle>{t("label.import_word_document")}</CardTitle>
          <CardDescription>{t("label.upload_a_doc_or_docx_file_to_get_started")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
                  isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-slate-400'
              }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-8 h-8 mx-auto mb-2 text-slate-400" />
            {isDragActive ? (
                <p className="text-indigo-600">{t("label.drop_the_file_here")}</p>
            ) : (
                <>
                  <p className="font-semibold">{t("label.drag_and_drop_your_word_document_here")}</p>
                  <p className="text-sm text-gray-500">{t("label.or_click_to_browse")}</p>
                </>
            )}
          </div>
        </CardContent>
      </Card>
  );
};

const DocumentCard: React.FC<{
  document: StepOneData;
  onEdit: () => void;
  onDelete: () => void;
  onEditDebtors: () => void;
  allDebtors: DebtorRecord[];
}> = ({ document, onEdit, onDelete, onEditDebtors, allDebtors }) => {
  const { t } = useLanguage();
  const selectedDebtorsNames = allDebtors
      .filter(d => document.selectedDebtors.includes(d.id))
      .map(d => d.name)
      .join(', ');

  return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-base">{document.documentName}</CardTitle>
              <CardDescription className="text-xs mt-1">
                {t("label.uploaded")} {new Date(document.uploadedAt).toLocaleString()}
              </CardDescription>
            </div>
            <Badge>{document.versions.length} {t("label.version_s_b387mi")}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="bg-slate-50 p-3 rounded border border-slate-200">
            <p className="text-xs font-semibold text-slate-600 mb-1">{t("label.associated_debtors")}</p>
            <p className="text-sm text-slate-700">
              {selectedDebtorsNames || <span className="text-slate-400 italic">{t("label.no_debtors_selected")}</span>}
            </p>
            <p className="text-xs text-slate-500 mt-1">{document.selectedDebtors.length} {t("label.debtor_s_selected")}</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={onEdit} size="sm" variant="default" className="flex-1">
              <FileText className="w-4 h-4 mr-1" />
              {t("button.edit_document")}
            </Button>
            <Button onClick={onEditDebtors} size="sm" variant="outline" className="flex-1">
              <Users className="w-4 h-4 mr-1" />
              {t("button.select_debtors")}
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
  document: StepOneData;
  isOpen: boolean;
  onClose: () => void;
  onSave: (doc: StepOneData) => void;
}> = ({ document, isOpen, onClose, onSave }) => {
  const { t } = useLanguage();
  const [content, setContent] = useState(document.content);
  const [showKeywords, setShowKeywords] = useState(false);

  return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{t("label.edit_document")} {document.documentName}</DialogTitle>
            <DialogDescription>{t("label.edit_your_document_and_insert_keywords_for_auto_fill")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* KEYWORDS BUTTON */}
            <Button onClick={() => setShowKeywords(!showKeywords)} variant="outline" className="w-full">
              {showKeywords ? 'Hide Keywords' : 'Show Keywords'}
            </Button>

            {/* KEYWORDS PANEL */}
            {showKeywords && <KeywordPanel onInsert={(keyword) => setContent(content + ` ${keyword}`)} />}

            {/* EDITOR */}
            <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={{ toolbar: true }}
                className="bg-white"
            />

            {/* SAVE BUTTON */}
            <Button
                onClick={() => {
                  const updatedDoc: StepOneData = {
                    ...document,
                    content,
                    updatedAt: new Date().toISOString(),
                    versions: [
                      ...document.versions,
                      {
                        id: Date.now().toString(),
                        version: document.versions.length + 1,
                        content,
                        savedBy: 'Current User',
                        savedAt: new Date().toISOString(),
                      },
                    ],
                  };
                  onSave(updatedDoc);
                }}
                className="w-full"
            >
              {t("button.save_changes")}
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
          <CardTitle className="text-sm">{t("label.available_keywords_for_auto_fill")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-48">
            <div className="space-y-2">
              {TEMPLATE_KEYWORDS.map((keyword) => (
                  <div key={keyword.key} className="border-l-2 border-indigo-500 pl-3">
                    <p className="font-mono text-xs font-semibold text-indigo-600">{keyword.key}</p>
                    <p className="text-xs text-gray-600">{keyword.description}</p>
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
      <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
        <h4 className="font-semibold mb-3">{t("label.insert_keyword")}</h4>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATE_KEYWORDS.map((keyword) => (
              <Button
                  key={keyword.key}
                  onClick={() => onInsert(keyword.key)}
                  size="sm"
                  variant="outline"
                  className="text-xs justify-start"
              >
                {keyword.label}
              </Button>
          ))}
        </div>
      </div>
  )
};

const WorkflowTimeline: React.FC<{ timeline: WorkflowTimeline[] }> = ({ timeline }) => {
  const { t } = useLanguage();
  return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{t("label.workflow_progress")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {timeline.map((item) => (
                <div key={item.step} className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200">
                    {item.status === 'completed' ? (
                        <CheckCircle className="w-5 h-5 text-emerald-600"/>
                    ) : item.status === 'in_progress' ? (
                        <Clock className="w-5 h-5 text-indigo-600"/>
                    ) : (
                        <span className="text-xs font-semibold">{item.step}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.title}</p>
                    {item.timestamp &&
                        <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</p>}
                  </div>
                  <Badge
                      variant={
                        item.status === 'completed'
                            ? 'default'
                            : item.status === 'in_progress'
                                ? 'secondary'
                                : 'outline'
                      }
                  >
                    {item.status}
                  </Badge>
                </div>
            ))}
          </div>
        </CardContent>
      </Card>
  )
};

const ActionResultDisplay: React.FC<{ action: AdolatAction }> = ({ action }) => {
  const { t } = useLanguage();
  return (
      <Alert className="bg-emerald-50 border-emerald-200">
        <CheckCircle className="h-4 w-4 text-emerald-600"/>
        <AlertDescription className="text-emerald-900">
          <strong>{t("label.action_received")}</strong> {action.action?.replace('_', ' ').toUpperCase()}
          {action.amount && <p>{t("label.amount")} {action.amount} {t("label.sum")}</p>}
          {action.caseNumber && <p>{t("label.case_number")} {action.caseNumber}</p>}
        </AlertDescription>
      </Alert>
  )
};

const DebtorDetailsPanel: React.FC<{ debtor: DebtorRecord; profile: DebtorLegalProfile }> = ({ debtor, profile }) => {
  const { t } = useLanguage();
  const debtStatus = calculateDebtStatus(debtor.debtAmount);
  const statusColorClass = getStatusColorClass(debtStatus);

  const totalPayments = profile.paymentHistory.reduce((sum, p) => sum + p.amount, 0);
  const remainingDebt = debtor.debtAmount - totalPayments;
  const paymentPercentage = Math.round((totalPayments / debtor.debtAmount) * 100);

  return (
      <div className="sticky top-6 space-y-4">
        {/* DEBTOR HEADER */}
        <Card className="border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{debtor.name}</CardTitle>
            <CardDescription className="text-xs">{debtor.contractNumber}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600">{t("label.status")}</span>
              <Badge className={statusColorClass}>
                {debtStatus.toUpperCase()}
              </Badge>
            </div>
            <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
              <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.min(paymentPercentage, 100)}%` }}
              />
            </div>
            <div className="text-xs text-center text-gray-600">
              {paymentPercentage}{t("label.settled")}
            </div>
          </CardContent>
        </Card>

        {/* CONTACT INFORMATION */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <Phone className="h-4 w-4 mr-2" />
              {t("label.contact")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="space-y-1">
              <p className="text-gray-600">{t("label.phone")}</p>
              <p className="font-medium">{debtor.phoneNumber || 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">{t("label.email")}</p>
              <p className="font-medium break-words">{debtor.email || 'N/A'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">{t("label.address")}</p>
              <p className="font-medium text-xs">{debtor.address || 'N/A'}</p>
            </div>
          </CardContent>
        </Card>

        {/* FINANCIAL INFORMATION */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <DollarSign className="h-4 w-4 mr-2" />
              {t("label.financial")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">{t("label.total_deb")}</span>
              <span className="font-semibold text-slate-700">{debtor.debtAmount.toLocaleString()} {t("label.uzs")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t("label.paid")}</span>
              <span className="font-semibold text-emerald-600">{totalPayments.toLocaleString()} {t("label.uzs")}</span>
            </div>
            <div className="flex justify-between pt-2 border-t">
              <span className="text-gray-600">{t("label.remaining")}</span>
              <span className="font-semibold text-amber-600">{remainingDebt.toLocaleString()} {t("label.uzs")}</span>
            </div>
            {profile.pinfl && (
                <div className="flex justify-between pt-2 text-gray-600">
                  <span>{t("label.pinfl")}</span>
                  <span className="font-mono text-xs">{profile.pinfl}</span>
                </div>
            )}
          </CardContent>
        </Card>

        {/* LEGAL STATUS */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <CheckCircle className="h-4 w-4 mr-2" />
              {t("label.legal_status")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">{t("label.status")}</span>
              <Badge variant="outline" className="text-xs">
                {profile.legalStatus}
              </Badge>
            </div>
            {profile.legalCases.length > 0 && (
                <div className="space-y-1 pt-2 border-t">
                  <p className="text-gray-600 font-semibold">{t("label.cases")} {profile.legalCases.length}</p>
                  {profile.legalCases.slice(0, 2).map(caseItem => (
                      <p key={caseItem.id} className="text-gray-700 truncate">
                        {caseItem.caseNumber}
                      </p>
                  ))}
                </div>
            )}
          </CardContent>
        </Card>

        {/* RECENT ACTIVITY */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <MessageSquare className="h-4 w-4 mr-2" />
              {t("label.activity")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="space-y-1">
              <p className="text-gray-600">{t("label.documents")}</p>
              <p className="font-semibold">{profile.documents.length} {t("label.uploaded")}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">{t("label.payments")}</p>
              <p className="font-semibold">{profile.paymentHistory.length} {t("label.recorded")}</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-600">{t("label.communications")}</p>
              <p className="font-semibold">{profile.communicationLogs.length} {t("label.logs")}</p>
            </div>
          </CardContent>
        </Card>

        {/* TIMELINE SUMMARY */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              {t("label.progress")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {profile.timeline.map(item => (
                <div key={item.step} className="flex items-center justify-between py-1">
                  <span className="text-gray-600">{item.title}:</span>
                  <Badge
                      variant={
                        item.status === 'completed' ? 'default' :
                            item.status === 'in_progress' ? 'secondary' :
                                'outline'
                      }
                      className="text-xs"
                  >
                    {item.status}
                  </Badge>
                </div>
            ))}
          </CardContent>
        </Card>
      </div>
  );
};

// ============================================================================
// PROCESS MANAGEMENT COMPONENTS
// ============================================================================

interface ProcessDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  status: 'pending' | 'sent' | 'received' | 'archived';
}

interface ProcessArchive {
  debtorId: string;
  documents: ProcessDocument[];
  createdAt: string;
  lastModified: string;
}

const DebtorsListEnhanced: React.FC<{
  debtors: DebtorRecord[];
  profile: DebtorLegalProfile;
  selectedDebtorId: string;
  onSelectDebtor: (id: string) => void;
}> = ({ debtors, profile, selectedDebtorId, onSelectDebtor }) => {
  const { t } = useLanguage();
  const [processArchives, setProcessArchives] = useState<Map<string, ProcessArchive>>(new Map());
  const [viewingProcessId, setViewingProcessId] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting'>('idle');

  const handleSaveProcessDocuments = useCallback((debtorId: string) => {
    const debtor = debtors.find(d => d.id === debtorId);
    if (!debtor) return;

    const archiveData: ProcessArchive = {
      debtorId,
      documents: profile.documents.map(doc => ({
        id: doc.id,
        name: doc.documentName,
        type: doc.fileType,
        size: doc.content.length,
        uploadedAt: doc.uploadedAt,
        status: 'archived',
      })),
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    setProcessArchives(prev => new Map(prev).set(debtorId, archiveData));
    showNotification(`Process documents saved for ${debtor.name}`, 'success');
  }, [debtors, profile, setProcessArchives]);

  const handleExportProcessZip = useCallback(async (debtorId: string) => {
    const debtor = debtors.find(d => d.id === debtorId);
    if (!debtor) return;

    setExportStatus('exporting');
    try {
      const archive = processArchives.get(debtorId);
      if (!archive) {
        showNotification('No archived documents found. Save documents first.', 'error');
        return;
      }

      const exportData = {
        debtorName: debtor.name,
        debtorId: debtorId,
        contactNumber: debtor.phoneNumber,
        contractNumber: debtor.contractNumber,
        debtAmount: debtor.debtAmount,
        exportedAt: new Date().toISOString(),
        documents: archive.documents,
        timeline: profile.timeline,
        paymentHistory: profile.paymentHistory,
        communicationLogs: profile.communicationLogs,
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `debtor_process_${debtor.name}_${new Date().getTime()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showNotification(`Process documents exported for ${debtor.name}`, 'success');
    } catch (error) {
      showNotification('Error exporting documents', 'error');
    } finally {
      setExportStatus('idle');
    }
  }, [debtors, processArchives, profile]);

  return (
      <div className="space-y-6">
        {debtors.map((debtor) => {
          
          const archive = processArchives.get(debtor.id);
          const status = calculateDebtStatus(debtor.debtAmount);
          const statusColor = getStatusColorClass(status);
          const isSelected = selectedDebtorId === debtor.id;

          return (
              <Card
                  key={debtor.id}
                  className={`transition-all cursor-pointer ${
                      isSelected ? 'border-2 border-indigo-500 shadow-lg' : 'hover:shadow-md border'
                  }`}
                  onClick={() => onSelectDebtor(debtor.id)}
              >
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold">{debtor.name}</h3>
                          <Badge className={statusColor}>
                            {status.toUpperCase()}
                          </Badge>
                          {archive && (
                              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                {t("label.archived")}
                              </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-3">
                          {debtor.phoneNumber && (
                              <div>
                                <p className="text-gray-500">{t("label.phone")}</p>
                                <p className="font-medium">{debtor.phoneNumber}</p>
                              </div>
                          )}
                          {debtor.contractNumber && (
                              <div>
                                <p className="text-gray-500">{t("label.contract")}</p>
                                <p className="font-medium text-indigo-600">{debtor.contractNumber}</p>
                              </div>
                          )}
                          {debtor.pinfl && (
                              <div>
                                <p className="text-gray-500">{t("label.pinfl")}</p>
                                <p className="font-medium">{debtor.pinfl.slice(-4)}</p>
                              </div>
                          )}
                          <div>
                            <p className="text-gray-500">{t("button.debt_amount")}</p>
                            <p className="font-bold text-slate-700">{debtor.debtAmount.toLocaleString()} {t("label.uzs")}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveProcessDocuments(debtor.id);
                            }}
                            className="text-indigo-600 hover:bg-indigo-50"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          {t("button.save")}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExportProcessZip(debtor.id);
                            }}
                            disabled={exportStatus === 'exporting'}
                            className="text-emerald-600 hover:bg-emerald-50"
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          {t("button.export")}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewingProcessId(debtor.id);
                            }}
                            className="text-indigo-600 hover:bg-indigo-50"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          {t("button.hard_collection_view_label")}
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-amber-600 hover:bg-amber-50"
                        >
                          <Clock className="h-4 w-4 mr-1" />
                          {t("button.process")}
                        </Button>
                        {archive && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="text-gray-600 hover:bg-gray-50"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              {archive.documents.length} {t("button.docs")}
                            </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
          );
        })}

        {viewingProcessId && (
            <ProcessViewDialog
                debtorId={viewingProcessId}
                debtors={debtors}
                profile={profile}
                archive={processArchives.get(viewingProcessId)}
                isOpen={viewingProcessId !== null}
                onClose={() => setViewingProcessId(null)}
            />
        )}
      </div>
  );
};

interface ProcessViewDialogProps {
  debtorId: string;
  debtors: DebtorRecord[];
  profile: DebtorLegalProfile;
  archive?: ProcessArchive;
  isOpen: boolean;
  onClose: () => void;
}

const ProcessViewDialog: React.FC<ProcessViewDialogProps> = ({
                                                               debtorId,
                                                               debtors,
                                                               profile,
                                                               archive,
                                                               isOpen,
                                                               onClose,
                                                             }) => {
  const { t } = useLanguage();
  const debtor = debtors.find(d => d.id === debtorId);
  if (!debtor) return null;

  return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-600" />
              {t("label.process_view")} {debtor.name}
            </DialogTitle>
            <DialogDescription>
              {t("label.complete_process_timeline_documents_and_communications")}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="timeline" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="timeline">{t("button.timeline")}</TabsTrigger>
              <TabsTrigger value="documents">{t("label.documents")}</TabsTrigger>
              <TabsTrigger value="communications">{t("label.communications")}</TabsTrigger>
              <TabsTrigger value="summary">{t("label.summary")}</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("label.process_timeline")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.timeline.length === 0 ? (
                      <p className="text-gray-500">{t("label.no_timeline_events_recorded")}</p>
                  ) : (
                      <div className="space-y-4">
                        {profile.timeline.map((item, idx) => (
                            <div key={idx} className="flex gap-4">
                              <div className="flex flex-col items-center">
                                <div
                                    className={`h-4 w-4 rounded-full border-2 ${
                                        item.status === 'completed'
                                            ? 'bg-emerald-500 border-emerald-500'
                                            : item.status === 'in_progress'
                                                ? 'bg-indigo-500 border-indigo-500'
                                                : 'bg-slate-300 border-slate-300'
                                    }`}
                                />
                                {idx < profile.timeline.length - 1 && (
                                    <div className="h-12 w-0.5 bg-slate-300 my-2" />
                                )}
                              </div>
                              <div className="pb-4">
                                <p className="font-semibold">{item.title}</p>
                                <p className="text-sm text-gray-600">{t("label.status")} {item.status}</p>
                                {item.timestamp && (
                                    <p className="text-xs text-gray-500">
                                      {new Date(item.timestamp).toLocaleString()}
                                    </p>
                                )}
                                {item.userName && (
                                    <p className="text-xs text-gray-500">{t("label.by")} {item.userName}</p>
                                )}
                                {item.details && (
                                    <p className="text-sm text-gray-600 mt-2">{item.details}</p>
                                )}
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("label.archived_documents")}</CardTitle>
                </CardHeader>
                <CardContent>
                  {!archive || archive.documents.length === 0 ? (
                      <p className="text-gray-500">{t("label.no_documents_archived_yet")}</p>
                  ) : (
                      <div className="space-y-3">
                        {archive.documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                            >
                              <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-indigo-500" />
                                <div>
                                  <p className="font-medium text-sm">{doc.name}</p>
                                  <p className="text-xs text-gray-500">
                                    {(doc.size / 1024).toFixed(2)} {t("label.kb")} {new Date(doc.uploadedAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <Badge variant="outline">{doc.type}</Badge>
                            </div>
                        ))}
                      </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="communications" className="space-y-4 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("label.communication_logs")}</CardTitle>
                </CardHeader>
                <CardContent>
                  {profile.communicationLogs.length === 0 ? (
                      <p className="text-gray-500">{t("label.no_communications_recorded")}</p>
                  ) : (
                      <ScrollArea className="h-96">
                        <div className="space-y-3 pr-4">
                          {[...profile.communicationLogs].reverse().map((log) => (
                              <div key={log.id} className="border rounded-lg p-3">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <p className="font-semibold text-sm">{log.subject}</p>
                                    <p className="text-xs text-gray-500">
                                      {log.sender.toUpperCase()} • {log.type}
                                    </p>
                                  </div>
                                  <Badge
                                      variant={
                                        log.status === 'success'
                                            ? 'default'
                                            : log.status === 'pending'
                                                ? 'secondary'
                                                : 'destructive'
                                      }
                                  >
                                    {log.status}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{log.message}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(log.timestamp).toLocaleString()}
                                </p>
                              </div>
                          ))}
                        </div>
                      </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="summary" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">{t("button.debtor_name")}</p>
                    <p className="font-bold text-lg">{debtor.name}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">{t("button.debt_amount")}</p>
                    <p className="font-bold text-lg text-slate-700">
                      {debtor.debtAmount.toLocaleString()} {t("label.uzs")}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">{t("label.documents")}</p>
                    <p className="font-bold text-lg">{profile.documents.length}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">{t("label.payments")}</p>
                    <p className="font-bold text-lg">{profile.paymentHistory.length}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">{t("label.communications")}</p>
                    <p className="font-bold text-lg">{profile.communicationLogs.length}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">{t("label.legal_cases")}</p>
                    <p className="font-bold text-lg">{profile.legalCases.length}</p>
                  </CardContent>
                </Card>
              </div>

              {archive && (
                  <Card className="bg-emerald-50 border-emerald-200">
                    <CardContent className="p-4">
                      <p className="text-sm font-semibold text-emerald-800 mb-2">
                        {t("label.process_archived")}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {t("message.created")} {new Date(archive.createdAt).toLocaleString()}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {t("label.documents")} {archive.documents.length} {t("label.files")}
                      </p>
                    </CardContent>
                  </Card>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={onClose}>
              {t("button.close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
  );
};

export default LegalCollectionModule;

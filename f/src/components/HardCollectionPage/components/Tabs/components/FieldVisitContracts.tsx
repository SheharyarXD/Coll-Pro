import React, { useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { 
  FileSignature,
  FilePlus,
  Edit,
  Send,
  Trash2,
  FileText,
  Eye,
  Download,
  Search,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  FileEdit
} from 'lucide-react';
import { useHardCollectionContext } from '@/contexts/HardCollectionContext';
import { useLanguage } from "../../../../../contexts/LanguageContext";

interface DocumentKeyword {
  key: string;
  label: string;
  description: string;
}

interface OfficerContract {
  id: string;
  officerId: string;
  officerName: string;
  contractTitle: string;
  contractType: 'employment' | 'service' | 'commission' | 'other';
  status: 'draft' | 'pending' | 'sent' | 'signed' | 'rejected' | 'expired';
  createdBy: string;
  createdDate: string;
  updatedDate: string;
  effectiveDate?: string;
  expiryDate?: string;
  contractAmount?: number;
  contractTerms: string;
  documentContent?: string;
  fileUrl?: string;
  fileName?: string;
  fileDisplayName?: string;
  fileDescription?: string;
  fileSize?: number;
  uploadedAt?: string;
  sentAt?: string;
  sentTo?: string;
  signedAt?: string;
  signatureUrl?: string;
  rejectionReason?: string;
  rejectedAt?: string;
  notes?: string;
}

const CONTRACT_TEMPLATE_KEYWORDS: DocumentKeyword[] = [
  { key: '{{OFFICER_NAME}}', label: 'Officer Name', description: 'Full name of the field officer' },
  { key: '{{OFFICER_ID}}', label: 'Officer ID', description: 'Officer identification number' },
  { key: '{{CONTRACT_TITLE}}', label: 'Contract Title', description: 'Title of the contract' },
  { key: '{{CONTRACT_TYPE}}', label: 'Contract Type', description: 'Type of contract (employment, service, etc.)' },
  { key: '{{CONTRACT_AMOUNT}}', label: 'Contract Amount', description: 'Contract monetary amount' },
  { key: '{{EFFECTIVE_DATE}}', label: 'Effective Date', description: 'Contract start date' },
  { key: '{{EXPIRY_DATE}}', label: 'Expiry Date', description: 'Contract end date' },
  { key: '{{CREATED_DATE}}', label: 'Created Date', description: 'Contract creation date' },
  { key: '{{CREATED_BY}}', label: 'Created By', description: 'Name of contract creator' },
];

export const FieldVisitContracts: React.FC = () => {
  const { t } = useLanguage();
  const { fieldAgents } = useHardCollectionContext();
  const { toast } = useToast();

  const [contracts, setContracts] = useState<OfficerContract[]>([]);
  const [selectedContract, setSelectedContract] = useState<OfficerContract | null>(null);
  const [showContractDialog, setShowContractDialog] = useState<boolean>(false);
  const [showViewDialog, setShowViewDialog] = useState<boolean>(false);
  const [showDocumentEditor, setShowDocumentEditor] = useState<boolean>(false);
  const [editingContract, setEditingContract] = useState<OfficerContract | null>(null);
  const [contractFormData, setContractFormData] = useState<Partial<OfficerContract>>({
    contractType: 'employment',
    status: 'draft',
    contractTerms: ''
  });
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const handleCreateContract = () => {
    setContractFormData({
      contractType: 'employment',
      status: 'draft',
      contractTerms: ''
    });
    setSelectedContract(null);
    setUploadedFile(null);
    setShowContractDialog(true);
  };

  const handleEditContract = (contract: OfficerContract) => {
    setContractFormData(contract);
    setSelectedContract(contract);
    setShowContractDialog(true);
  };

  const handleViewContract = (contract: OfficerContract) => {
    setSelectedContract(contract);
    setShowViewDialog(true);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: t("label.error"),
          description: t("message.file_size_should_not_exceed_10mb"),
          variant: "destructive"
        });
        return;
      }
      setUploadedFile(file);
      toast({
        title: t("message.file_uploaded_successfully"),
        description: `${file.name} tanlandi`,
      });
    }
  };

  const handleSaveContract = () => {
    
    if (!contractFormData.contractTitle || !contractFormData.contractTerms || !contractFormData.officerId) {
      toast({
        title: t("label.error"),
        description: t("message.please_fill_in_all_required_fields"),
        variant: "destructive"
      });
      return;
    }

    const now = new Date().toISOString();
    
    if (selectedContract) {
      setContracts(prev => prev.map(contract => 
        contract.id === selectedContract.id
          ? {
              ...contract,
              ...contractFormData,
              updatedDate: now,
              fileName: uploadedFile?.name || contract.fileName,
              fileDisplayName: contractFormData.fileDisplayName || contract.fileDisplayName,
              fileDescription: contractFormData.fileDescription || contract.fileDescription,
              fileSize: uploadedFile?.size || contract.fileSize,
              uploadedAt: uploadedFile ? now : contract.uploadedAt
            } as OfficerContract
          : contract
      ));
      toast({
        title: t("message.contract_renewed"),
        description: t("message.contract_renewed_successfully"),
      });
    } else {
      const newContract: OfficerContract = {
        id: `CON${Date.now()}`,
        officerId: contractFormData.officerId!,
        officerName: contractFormData.officerName!,
        contractTitle: contractFormData.contractTitle!,
        contractType: contractFormData.contractType || 'employment',
        status: contractFormData.status || 'draft',
        createdBy: 'Current User',
        createdDate: now,
        updatedDate: now,
        effectiveDate: contractFormData.effectiveDate,
        expiryDate: contractFormData.expiryDate,
        contractAmount: contractFormData.contractAmount,
        contractTerms: contractFormData.contractTerms!,
        fileName: uploadedFile?.name,
        fileDisplayName: contractFormData.fileDisplayName,
        fileDescription: contractFormData.fileDescription,
        fileSize: uploadedFile?.size,
        uploadedAt: uploadedFile ? now : undefined,
        notes: contractFormData.notes
      };
      setContracts(prev => [...prev, newContract]);
      toast({
        title: t("message.contract_created"),
        description: t("message.new_contract_created_successfully"),
      });
    }
    
    setShowContractDialog(false);
    setContractFormData({
      contractType: 'employment',
      status: 'draft',
      contractTerms: ''
    });
    setUploadedFile(null);
  };

  const handleSendContract = (contractId: string) => {
    
    const contract = contracts.find(c => c.id === contractId);
    if (!contract) return;

    setContracts(prev => prev.map(c => 
      c.id === contractId
        ? {
            ...c,
            status: 'sent',
            sentAt: new Date().toISOString(),
            sentTo: c.officerName
          }
        : c
    ));

    toast({
      title: t("message.contract_sent"),
      description: `Shartnoma ${contract.officerName}ga yuborildi`,
    });
  };

  const handleDeleteContract = (contractId: string) => {
    
    if (confirm("Shartnomani o'chirishni xohlaysizmi?")) {
      setContracts(prev => prev.filter(c => c.id !== contractId));
      toast({
        title: t("message.contract_deleted"),
        description: t("message.contract_successfully_deleted"),
      });
    }
  };

  const handleDownloadContract = (contract: OfficerContract) => {
    
    toast({
      title: t("message.loading"),
      description: `${contract.contractTitle} yuklanyapti...`,
    });
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.contractTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.officerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    const matchesType = typeFilter === 'all' || contract.contractType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'signed': return 'default';
      case 'sent': return 'secondary';
      case 'rejected': return 'destructive';
      case 'expired': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'signed': return CheckCircle;
      case 'sent': return Send;
      case 'rejected': return XCircle;
      case 'expired': return AlertCircle;
      default: return Clock;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'signed': return 'text-green-600 bg-green-50';
      case 'sent': return 'text-blue-600 bg-blue-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      case 'expired': return 'text-gray-600 bg-gray-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  const statistics = {
    total: contracts.length,
    draft: contracts.filter(c => c.status === 'draft').length,
    sent: contracts.filter(c => c.status === 'sent').length,
    signed: contracts.filter(c => c.status === 'signed').length,
    pending: contracts.filter(c => c.status === 'pending').length,
  };

  const handleEditDocument = (contract: OfficerContract) => {
    setEditingContract(contract);
    setShowDocumentEditor(true);
  };

  const handleSaveDocument = (updatedContract: OfficerContract) => {
    
    setContracts(prev => prev.map(c => 
      c.id === updatedContract.id ? updatedContract : c
    ));
    setShowDocumentEditor(false);
    setEditingContract(null);
    toast({
      title: t("message.document_updated"),
      description: t("message.contract_document_successfully_updated"),
    });
  };

  const KeywordPanel: React.FC<{ onInsert: (keyword: string) => void }> = ({ onInsert }) => (
    <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
      <h4 className="font-semibold mb-3">{t("label.add_keywords")}</h4>
      <div className="grid grid-cols-2 gap-2">
        {CONTRACT_TEMPLATE_KEYWORDS.map((keyword) => (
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
  );

  const DocumentEditorDialog: React.FC<{
    contract: OfficerContract;
    isOpen: boolean;
    onClose: () => void;
    onSave: (contract: OfficerContract) => void;
  }> = ({ contract, isOpen, onClose, onSave }) => {
    
    const [content, setContent] = useState(contract.documentContent || contract.contractTerms || '');
    const [showKeywords, setShowKeywords] = useState(false);

    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileEdit className="h-5 w-5" />
              {t("label.edit_document")} {contract.contractTitle}
            </DialogTitle>
            <DialogDescription>
              {t("label.edit_contract_document_for_automatic_filling")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Button 
              onClick={() => setShowKeywords(!showKeywords)} 
              variant="outline" 
              className="w-full"
            >
              {showKeywords ? "Kalit so'zlarni yashirish" : "Kalit so'zlarni ko'rsatish"}
            </Button>

            {showKeywords && <KeywordPanel onInsert={(keyword) => setContent(content + ` ${keyword}`)} />}

            <div className="border rounded-lg overflow-hidden">
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={{ 
                  toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    [{ 'align': [] }],
                    ['link'],
                    ['clean']
                  ]
                }}
                className="bg-white"
                style={{ minHeight: '300px' }}
              />
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">{t("label.existing_keywords")}</h4>
              <ScrollArea className="h-32">
                <div className="space-y-2">
                  {CONTRACT_TEMPLATE_KEYWORDS.map((keyword) => (
                    <div key={keyword.key} className="border-l-2 border-blue-500 pl-3 py-1">
                      <p className="font-mono text-xs font-semibold text-blue-600">{keyword.key}</p>
                      <p className="text-xs text-gray-600">{keyword.description}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <Button
              onClick={() => {
                const updatedContract: OfficerContract = {
                  ...contract,
                  documentContent: content,
                  updatedDate: new Date().toISOString(),
                };
                onSave(updatedContract);
              }}
              className="w-full"
            >
              <FileText className="h-4 w-4 mr-2" />
              {t("button.save_changes")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{statistics.total}</p>
              <p className="text-xs text-gray-600">{t("label.total_contracts")}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{statistics.draft}</p>
              <p className="text-xs text-gray-600">{t("label.draft")}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statistics.sent}</p>
              <p className="text-xs text-gray-600">{t("label.yuborilgan")}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{statistics.signed}</p>
              <p className="text-xs text-gray-600">{t("label.imzolangan")}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{statistics.pending}</p>
              <p className="text-xs text-gray-600">{t("label.kutilmoqda")}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <CardTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5 text-primary" />
              {t("label.dala_tashrifi_xodimlari_shartnomalari")}
            </CardTitle>
            <Button onClick={handleCreateContract}>
              <FilePlus className="h-4 w-4 mr-2" />
              {t("button.yangi_shartnoma")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t("label.qidirish")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder={t("label.holat")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all")}</SelectItem>
                <SelectItem value="draft">{t("label.draft")}</SelectItem>
                <SelectItem value="pending">{t("label.pending")}</SelectItem>
                <SelectItem value="sent">{t("label.sent")}</SelectItem>
                <SelectItem value="signed">{t("label.sign")}</SelectItem>
                <SelectItem value="rejected">{t("label.rejected")}</SelectItem>
                <SelectItem value="expired">{t("label.expired")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder={t("label.turi")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.barcha_turlar")}</SelectItem>
                <SelectItem value="employment">{t("label.mehnat_shartnomas")}</SelectItem>
                <SelectItem value="service">{t("label.xizmat_shartnomasi")}</SelectItem>
                <SelectItem value="commission">{t("label.komissiya_shartnomasi")}</SelectItem>
                <SelectItem value="other">{t("label.boshqa")}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              {t("button.yangilash")}
            </Button>
          </div>

          {/* Contracts Table */}
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("label.shartnoma")}</TableHead>
                  <TableHead>{t("label.xodim")}</TableHead>
                  <TableHead>{t("label.turi")}</TableHead>
                  <TableHead>{t("label.summa")}</TableHead>
                  <TableHead>{t("label.sana")}</TableHead>
                  <TableHead>{t("label.holat")}</TableHead>
                  <TableHead className="text-right">{t("label.harakatlar")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContracts.map((contract) => {
                  
                  const StatusIcon = getStatusIcon(contract.status);
                  return (
                    <TableRow key={contract.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{contract.contractTitle}</p>
                          {contract.fileName && (
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                              <FileText className="h-3 w-3" />
                              {contract.fileDisplayName || contract.fileName}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{contract.officerName}</TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {contract.contractType === 'employment' ? 'Mehnat' :
                           contract.contractType === 'service' ? 'Xizmat' :
                           contract.contractType === 'commission' ? 'Komissiya' : 'Boshqa'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {contract.contractAmount ? 
                          `${contract.contractAmount.toLocaleString()} UZS` : 
                          '-'}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{new Date(contract.createdDate).toLocaleDateString()}</p>
                          {contract.effectiveDate && (
                            <p className="text-xs text-gray-500">
                              {t("label.amal")} {new Date(contract.effectiveDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(contract.status)} className="flex items-center gap-1 w-fit">
                          <StatusIcon className="h-3 w-3" />
                          {contract.status === 'draft' ? 'Qoralama' :
                           contract.status === 'pending' ? 'Kutilmoqda' :
                           contract.status === 'sent' ? 'Yuborilgan' :
                           contract.status === 'signed' ? 'Imzolangan' :
                           contract.status === 'rejected' ? 'Rad etilgan' : 'Muddati o\'tgan'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleViewContract(contract)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditContract(contract)}
                            title={t("button.shartnomani_tahrirlash")}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditDocument(contract)}
                            title={t("label.edit_document")}
                          >
                            <FileEdit className="h-4 w-4" />
                          </Button>
                          {(contract.status === 'draft' || contract.status === 'pending') && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleSendContract(contract.id)}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          {contract.fileName && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDownloadContract(contract)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteContract(contract.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {filteredContracts.length === 0 && (
              <div className="text-center py-12">
                <FileSignature className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg font-medium">{t("label.shartnomalar_topilmadi")}</p>
                <p className="text-gray-400 text-sm">{t("label.yangi_shartnoma_yaratish_uchun_yuqoridagi_tugmani_bosing")}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* View Contract Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5" />
              {t("label.shartnoma_tafsilotlari")}
            </DialogTitle>
          </DialogHeader>
          
          {selectedContract && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">{t("label.shartnoma_nomi")}</Label>
                  <p className="font-medium">{selectedContract.contractTitle}</p>
                </div>
                <div>
                  <Label className="text-gray-500">{t("label.xodim")}</Label>
                  <p className="font-medium">{selectedContract.officerName}</p>
                </div>
                <div>
                  <Label className="text-gray-500">{t("label.turi")}</Label>
                  <p>
                    {selectedContract.contractType === 'employment' ? 'Mehnat shartnoması' :
                     selectedContract.contractType === 'service' ? 'Xizmat shartnomasi' :
                     selectedContract.contractType === 'commission' ? 'Komissiya shartnomasi' : 'Boshqa'}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-500">{t("label.holat")}</Label>
                  <Badge variant={getStatusBadge(selectedContract.status)}>
                    {selectedContract.status === 'draft' ? 'Qoralama' :
                     selectedContract.status === 'pending' ? 'Kutilmoqda' :
                     selectedContract.status === 'sent' ? 'Yuborilgan' :
                     selectedContract.status === 'signed' ? 'Imzolangan' :
                     selectedContract.status === 'rejected' ? 'Rad etilgan' : 'Muddati o\'tgan'}
                  </Badge>
                </div>
                {selectedContract.contractAmount && (
                  <div>
                    <Label className="text-gray-500">{t("label.summa")}</Label>
                    <p className="font-medium">{selectedContract.contractAmount.toLocaleString()} {t("label.uzs")}</p>
                  </div>
                )}
                {selectedContract.effectiveDate && (
                  <div>
                    <Label className="text-gray-500">{t("label.amal_qilish_sanasi")}</Label>
                    <p>{new Date(selectedContract.effectiveDate).toLocaleDateString()}</p>
                  </div>
                )}
                {selectedContract.expiryDate && (
                  <div>
                    <Label className="text-gray-500">{t("label.tugash_sanasi")}</Label>
                    <p>{new Date(selectedContract.expiryDate).toLocaleDateString()}</p>
                  </div>
                )}
                <div>
                  <Label className="text-gray-500">{t("label.yaratilgan")}</Label>
                  <p>{new Date(selectedContract.createdDate).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <Label className="text-gray-500">{t("label.shartnoma_shartlari")}</Label>
                <div className="bg-gray-50 p-4 rounded-lg mt-2">
                  <p className="whitespace-pre-wrap">{selectedContract.contractTerms}</p>
                </div>
              </div>

              {selectedContract.notes && (
                <div>
                  <Label className="text-gray-500">{t("label.izohlar")}</Label>
                  <div className="bg-gray-50 p-4 rounded-lg mt-2">
                    <p className="whitespace-pre-wrap">{selectedContract.notes}</p>
                  </div>
                </div>
              )}

              {selectedContract.fileName && (
                <div className="space-y-2">
                  <Label className="text-gray-500">{t("label.biriktirilgan_fayl")}</Label>
                  <div className="bg-gray-50 p-3 rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-blue-600" />
                      <span className="flex-1 font-medium">
                        {selectedContract.fileDisplayName || selectedContract.fileName}
                      </span>
                      <Button size="sm" variant="outline" onClick={() => handleDownloadContract(selectedContract)}>
                        <Download className="h-4 w-4 mr-2" />
                        {t("button.yuklash")}
                      </Button>
                    </div>
                    {selectedContract.fileDisplayName && (
                      <p className="text-xs text-gray-500 pl-6">
                        {t("label.fayl")} {selectedContract.fileName}
                      </p>
                    )}
                    {selectedContract.fileDescription && (
                      <p className="text-sm text-gray-600 pl-6">
                        {selectedContract.fileDescription}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewDialog(false)}>
              {t("button.yopish")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Contract Dialog */}
      <Dialog open={showContractDialog} onOpenChange={setShowContractDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="h-5 w-5" />
              {selectedContract ? 'Shartnomani tahrirlash' : 'Yangi shartnoma yaratish'}
            </DialogTitle>
            <DialogDescription>
              {t("label.dala_tashrifi_xodimi_bilan_shartnoma_tuzish")}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("label.xodim_3tb9k5")}</Label>
                <Select 
                  value={contractFormData.officerId} 
                  onValueChange={(value) => {
                    const agent = fieldAgents?.find(a => a.id === value);
                    setContractFormData(prev => ({
                      ...prev,
                      officerId: value,
                      officerName: agent?.name || ''
                    }));
                  }}
                  disabled={!!selectedContract}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("label.xodimni_tanlang")} />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldAgents?.map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {agent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t("label.shartnoma_turi")}</Label>
                <Select 
                  value={contractFormData.contractType} 
                  onValueChange={(value) => setContractFormData(prev => ({
                    ...prev, 
                    contractType: value as OfficerContract['contractType']
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employment">{t("label.mehnat_shartnomas")}</SelectItem>
                    <SelectItem value="service">{t("label.xizmat_shartnomasi")}</SelectItem>
                    <SelectItem value="commission">{t("label.komissiya_shartnomasi")}</SelectItem>
                    <SelectItem value="other">{t("label.boshqa")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>{t("label.shartnoma_nomi_muayws")}</Label>
              <Input
                value={contractFormData.contractTitle || ''}
                onChange={(e) => setContractFormData(prev => ({
                  ...prev,
                  contractTitle: e.target.value
                }))}
                placeholder={t("label.shartnoma_nomini_kiriting")}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{t("label.amal_qilish_sanasi")}</Label>
                <Input
                  type="date"
                  value={contractFormData.effectiveDate || ''}
                  onChange={(e) => setContractFormData(prev => ({
                    ...prev,
                    effectiveDate: e.target.value
                  }))}
                />
              </div>
              <div>
                <Label>{t("label.tugash_sanasi")}</Label>
                <Input
                  type="date"
                  value={contractFormData.expiryDate || ''}
                  onChange={(e) => setContractFormData(prev => ({
                    ...prev,
                    expiryDate: e.target.value
                  }))}
                />
              </div>
            </div>

            <div>
              <Label>{t("label.shartnoma_summasi_uzs")}</Label>
              <Input
                type="number"
                value={contractFormData.contractAmount || ''}
                onChange={(e) => setContractFormData(prev => ({
                  ...prev,
                  contractAmount: parseFloat(e.target.value)
                }))}
                placeholder={t("label.0")}
              />
            </div>

            <div>
              <Label>{t("label.shartnoma_shartlari_9gw8nt")}</Label>
              <Textarea
                value={contractFormData.contractTerms || ''}
                onChange={(e) => setContractFormData(prev => ({
                  ...prev,
                  contractTerms: e.target.value
                }))}
                placeholder={t("label.shartnoma_shartlarini_kiriting")}
                rows={6}
                className="resize-none"
              />
            </div>

            <div className="space-y-3">
              <Label>{t("label.shartnoma_fayli")}</Label>
              
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx"
                  className="flex-1"
                />
                {uploadedFile && (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {uploadedFile.name}
                    </Badge>
                    <Button 
                      type="button"
                      size="sm" 
                      variant="ghost"
                      onClick={() => {
                        setUploadedFile(null);
                        setContractFormData(prev => ({
                          ...prev,
                          fileDisplayName: undefined,
                          fileDescription: undefined
                        }));
                        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                        if (fileInput) fileInput.value = '';
                      }}
                    >
                      <XCircle className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                )}
              </div>
              
              {(uploadedFile || (contractFormData.fileName && !uploadedFile)) && (
                <div className="space-y-2 p-3 bg-gray-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600" />
                    <span className="flex-1 text-sm font-medium">
                      {uploadedFile ? uploadedFile.name : contractFormData.fileName}
                    </span>
                    {!uploadedFile && contractFormData.fileName && (
                      <Button 
                        type="button"
                        size="sm" 
                        variant="ghost"
                        onClick={() => {
                          
                          setContractFormData(prev => ({
                            ...prev,
                            fileName: undefined,
                            fileDisplayName: undefined,
                            fileDescription: undefined,
                            fileSize: undefined,
                            uploadedAt: undefined
                          }));
                          toast({
                            title: t("button.fayl_o_chirildi"),
                            description: t("button.mavjud_fayl_olib_tashlandi"),
                          });
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                  
                  <div>
                    <Label className="text-xs">{t("label.ko_rsatiladigan_nom")}</Label>
                    <Input
                      value={contractFormData.fileDisplayName || ''}
                      onChange={(e) => setContractFormData(prev => ({
                        ...prev,
                        fileDisplayName: e.target.value
                      }))}
                      placeholder={t("label.fayl_nomi_masalan_mehnat_shartnomasi_2024")}
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-xs">{t("label.tavsif")}</Label>
                    <Textarea
                      value={contractFormData.fileDescription || ''}
                      onChange={(e) => setContractFormData(prev => ({
                        ...prev,
                        fileDescription: e.target.value
                      }))}
                      placeholder={t("label.fayl_haqida_qo_shimcha_ma_lumot")}
                      rows={2}
                      className="resize-none mt-1"
                    />
                  </div>
                </div>
              )}
              
              <p className="text-xs text-gray-500">
                {uploadedFile 
                  ? "Ma'lumotlarni tahrirlang va shartnomani saqlang" 
                  : contractFormData.fileName 
                  ? "Yangi fayl yuklang yoki mavjudini tahrirlang" 
                  : "PDF yoki Word hujjati (Maks. 10MB)"}
              </p>
            </div>

            <div>
              <Label>{t("label.izohlar")}</Label>
              <Textarea
                value={contractFormData.notes || ''}
                onChange={(e) => setContractFormData(prev => ({
                  ...prev,
                  notes: e.target.value
                }))}
                placeholder={t("label.qo_shimcha_izohlar")}
                rows={3}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowContractDialog(false)}>
              {t("button.bekor_qilish")}
            </Button>
            <Button onClick={handleSaveContract}>
              <FileSignature className="h-4 w-4 mr-2" />
              {t("button.saqlash")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document Editor Dialog */}
      {editingContract && (
        <DocumentEditorDialog
          contract={editingContract}
          isOpen={showDocumentEditor}
          onClose={() => {
            setShowDocumentEditor(false);
            setEditingContract(null);
          }}
          onSave={handleSaveDocument}
        />
      )}
    </div>
  );
};

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Search, MapPin, Phone, Mail, User, Calendar, AlertCircle, CheckCircle2, Download, RotateCw, Trash2, Edit2, TrendingUp, Clock, Target, ArrowLeft, Save, X, FileText, Plus } from 'lucide-react';
import apiClient from "@/lib/api.ts";
import {API_ENDPOINTS} from "@/constants";
import {ApiResponse} from "@/types/api.ts";
import {useAuth} from "@/contexts/AuthContext.tsx";
import { useLanguage } from "../contexts/LanguageContext";

interface SkipTraceRecord {
  id: string;
  debtorName: string;
  originalPhone: string;
  currentPhone?: string;
  address?: string;
  email?: string;
  lastUpdate: string;
  status: 'pending' | 'found' | 'verified' | 'unreachable';
  traceProgress?: number;
  traceStartTime?: string;
  attemptCount?: number;
  notes?: string;
  requestedBy?: string;
  accountId?: number;
}

interface TraceStats {
  total: number;
  pending: number;
  found: number;
  verified: number;
  unreachable: number;
  successRate: number;
  avgTraceTime: number;
}

interface TraceNote {
  id: string;
  title: string;
  content: string;
  type: 'note' | 'action' | 'follow-up' | 'finding';
  createdBy: string;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
}

export default function SkipTracePage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('search');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'status'>('date');
  const [filterMinAttempts, setFilterMinAttempts] = useState<string>('0');
  const [filterProgressRange, setFilterProgressRange] = useState<string>('all');
  const [filterHasContact, setFilterHasContact] = useState<string>('all');
  const [filterDateRange, setFilterDateRange] = useState<string>('all');
  const [filterRequestedBy, setFilterRequestedBy] = useState<string>('all');
  const [selectedRecord, setSelectedRecord] = useState<SkipTraceRecord | null>(null);
  const [viewingRecord, setViewingRecord] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<SkipTraceRecord | null>(null);
  const [records, setRecords] = useState<SkipTraceRecord[]>([]);

  useEffect(() => {
    getSkipTrace();
  }, []);

  const getSkipTrace = async () => {
    // 20 status is Skip Trace
    const response: ApiResponse = await apiClient.get(`${API_ENDPOINTS.SKIP_TRACE}`);
    if(response.success){
        setRecords(response.data);
    }
  }


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'found':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'verified':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'unreachable':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'found':
      case 'verified':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4" />;
      case 'unreachable':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const filteredAndSortedRecords = useMemo(() => {
    let filtered = records;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(r => r.status === filterStatus);
    }

    if (searchTerm.trim()) {
      filtered = filtered.filter(r =>
        r.debtorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.originalPhone.includes(searchTerm) ||
        r.currentPhone?.includes(searchTerm) ||
        r.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    const minAttempts = parseInt(filterMinAttempts) || 0;
    if (minAttempts > 0) {
      filtered = filtered.filter(r => (r.attemptCount || 0) >= minAttempts);
    }

    if (filterProgressRange !== 'all') {
      filtered = filtered.filter(r => {
        const progress = r.traceProgress || 0;
        switch (filterProgressRange) {
          case '0-25':
            return progress >= 0 && progress <= 25;
          case '26-50':
            return progress >= 26 && progress <= 50;
          case '51-75':
            return progress >= 51 && progress <= 75;
          case '76-100':
            return progress >= 76 && progress <= 100;
          default:
            return true;
        }
      });
    }

    if (filterHasContact !== 'all') {
      filtered = filtered.filter(r => {
        const hasPhone = !!r.currentPhone;
        const hasEmail = !!r.email;
        const hasAddress = !!r.address;
        
        switch (filterHasContact) {
          case 'has-phone':
            return hasPhone;
          case 'has-email':
            return hasEmail;
          case 'has-address':
            return hasAddress;
          case 'complete':
            return hasPhone && hasEmail && hasAddress;
          case 'incomplete':
            return !hasPhone || !hasEmail || !hasAddress;
          default:
            return true;
        }
      });
    }

    if (filterDateRange !== 'all') {
      const today = new Date();
      const recordDate = (dateStr: string) => new Date(dateStr);
      
      filtered = filtered.filter(r => {
        const rDate = recordDate(r.lastUpdate);
        const daysDiff = Math.floor((today.getTime() - rDate.getTime()) / (1000 * 60 * 60 * 24));
        
        switch (filterDateRange) {
          case 'today':
            return daysDiff === 0;
          case '7days':
            return daysDiff >= 0 && daysDiff <= 7;
          case '30days':
            return daysDiff >= 0 && daysDiff <= 30;
          case '90days':
            return daysDiff >= 0 && daysDiff <= 90;
          case 'older':
            return daysDiff > 90;
          default:
            return true;
        }
      });
    }

    if (filterRequestedBy !== 'all') {
      filtered = filtered.filter(r => r.requestedBy === filterRequestedBy);
    }

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.debtorName.localeCompare(b.debtorName);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'date':
        default:
          return new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime();
      }
    });
  }, [records, filterStatus, searchTerm, sortBy, filterMinAttempts, filterProgressRange, filterHasContact, filterDateRange, filterRequestedBy]);

  const stats: TraceStats = useMemo(() => {
    const total = records.length;
    const pending = records.filter(r => r.status === 'pending').length;
    const found = records.filter(r => r.status === 'found').length;
    const verified = records.filter(r => r.status === 'verified').length;
    const unreachable = records.filter(r => r.status === 'unreachable').length;
    const successful = found + verified;
    const successRate = total > 0 ? Math.round((successful / total) * 100) : 0;
    const avgTraceTime = records.length > 0
      ? Math.round(records.reduce((sum, r) => sum + (r.traceProgress || 0), 0) / records.length)
      : 0;

    return { total, pending, found, verified, unreachable, successRate, avgTraceTime };
  }, [records]);

  const handleSearch = useCallback(() => {
    if (!searchTerm.trim()) {
      setSearchTerm('');
    }
  }, [searchTerm]);

  const handleInitiateTrace = useCallback((recordId: string) => {
    setRecords(prev => prev.map(r => {
      if (r.id === recordId) {
        const startTime = new Date().toISOString();
        return {
          ...r,
          status: 'pending',
          traceProgress: 10,
          traceStartTime: startTime,
          attemptCount: (r.attemptCount || 0) + 1
        };
      }
      return r;
    }));

    simulateTraceProgress(recordId);
  }, []);

  const simulateTraceProgress = (recordId: string) => {
    let progress = 10;
    const interval = setInterval(() => {
      progress += Math.random() * 25;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);

        setRecords(prev => prev.map(r => {
          if (r.id === recordId) {
            const foundChance = Math.random();
            const status = foundChance > 0.7 ? 'verified' : foundChance > 0.3 ? 'found' : 'unreachable';
            return {
              ...r,
              status,
              traceProgress: 100,
              lastUpdate: new Date().toISOString().split('T')[0],
              currentPhone: status !== 'unreachable' ? `555-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}` : undefined,
              address: status !== 'unreachable' ? `${Math.floor(Math.random() * 999) + 1} Main St, City, State` : undefined
            };
          }
          return r;
        }));
      } else {
        setRecords(prev => prev.map(r => r.id === recordId ? { ...r, traceProgress: progress } : r));
      }
    }, 500 + Math.random() * 1000);
  };

  const handleDeleteRecord = useCallback((recordId: string) => {
    setRecords(prev => prev.filter(r => r.id !== recordId));
  }, []);

  const handleUpdateStatus = useCallback((recordId: string, newStatus: SkipTraceRecord['status']) => {
    setRecords(prev => prev.map(r =>
      r.id === recordId
        ? { ...r, status: newStatus, lastUpdate: new Date().toISOString().split('T')[0], traceProgress: 100 }
        : r
    ));
  }, []);



  const handleExportData = useCallback(() => {
    const csvContent = [
      ['Name', 'Original Phone', 'Current Phone', 'Address', 'Email', 'Status', 'Last Update', 'Attempts'].join(','),
      ...filteredAndSortedRecords.map(r =>
        [r.debtorName, r.originalPhone, r.currentPhone || '', r.address || '', r.email || '', r.status, r.lastUpdate, r.attemptCount || 0].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skip-trace-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }, [filteredAndSortedRecords]);

  const handleViewRecord = useCallback((recordId: string) => {
    setViewingRecord(recordId);
  }, []);

  const handleEditRecord = useCallback((record: SkipTraceRecord) => {
    setEditingRecord(record);
    setViewingRecord(null);
  }, []);

  const handleSaveRecord = useCallback(async (updatedRecord: SkipTraceRecord) => {
    if (editingRecord) {
      const response: ApiResponse = await apiClient.patch(`${API_ENDPOINTS.SKIP_TRACE}/${updatedRecord.id}`,updatedRecord);
      if(response.success){
        setRecords(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
        setEditingRecord(null);
      }
    }
  }, [editingRecord]);

  if (viewingRecord && !editingRecord) {
    const record = records.find(r => r.id === viewingRecord);
    if (!record) return null;
    return (
      <DebitorDetailsView 
        record={record} 
        onBack={() => setViewingRecord(null)}
        onEdit={() => handleEditRecord(record)}
      />
    );
  }

  if (editingRecord) {
    return (
      <EditRecordView 
        record={editingRecord}
        onBack={() => setEditingRecord(null)}
        onSave={handleSaveRecord}
      />
    );
  }

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      {/* Header */}
      <motion.div className="flex justify-between items-center" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t("label.skip_trace_management")}</h1>
          <p className="text-muted-foreground mt-1">{t("label.advanced_debtor_locating_and_contact_verification_system")}</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button onClick={handleExportData} className="bg-green-600 hover:bg-green-700">
            <Download className="w-4 h-4 mr-2" />
            {t("button.export_report")}
          </Button>
        </motion.div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        {[
          { label: 'Total Records', value: stats.total, icon: Target, color: 'from-blue-500 to-blue-600' },
          { label: 'Pending', value: stats.pending, icon: Clock, color: 'from-yellow-500 to-yellow-600' },
          { label: 'Found', value: stats.found, icon: CheckCircle2, color: 'from-cyan-500 to-cyan-600' },
          { label: 'Verified', value: stats.verified, icon: CheckCircle2, color: 'from-green-500 to-green-600' },
          { label: 'Success Rate', value: `${stats.successRate}%`, icon: TrendingUp, color: 'from-purple-500 to-purple-600' }
        ].map((stat, idx) => (
          <motion.div key={idx} whileHover={{ scale: 1.05 }} className={`bg-gradient-to-r ${stat.color} rounded-lg p-4 text-white shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium opacity-90">{stat.label}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <stat.icon className="w-8 h-8 opacity-60" />
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Filters and Controls */}
      <motion.div className="bg-card border rounded-lg p-4" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="flex-1 relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("label.search_name_phone_address")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
            title={t("label.filter_status")}
          >
            <option value="all">{t("label.all_status")}</option>
            <option value="pending">{t("label.pending")}</option>
            <option value="found">{t("label.found")}</option>
            <option value="verified">{t("label.verified")}</option>
            <option value="unreachable">{t("label.unreachable")}</option>
          </select>
          <select
            value={filterProgressRange}
            onChange={(e) => setFilterProgressRange(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
            title={t("label.filter_by_progress")}
          >
            <option value="all">{t("label.all_progress")}</option>
            <option value="0-25">0-25%</option>
            <option value="26-50">26-50%</option>
            <option value="51-75">51-75%</option>
            <option value="76-100">76-100%</option>
          </select>
          <select
            value={filterHasContact}
            onChange={(e) => setFilterHasContact(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
            title={t("label.filter_by_contact_info")}
          >
            <option value="all">{t("label.all_contact")}</option>
            <option value="has-phone">{t("label.has_phone")}</option>
            <option value="has-email">{t("label.has_email")}</option>
            <option value="has-address">{t("label.has_address")}</option>
            <option value="complete">{t("label.complete_info")}</option>
            <option value="incomplete">{t("label.incomplete_info")}</option>
          </select>
          <select
            value={filterDateRange}
            onChange={(e) => setFilterDateRange(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
            title={t("label.filter_by_date")}
          >
            <option value="all">{t("label.all_dates")}</option>
            <option value="today">{t("label.today")}</option>
            <option value="7days">{t("label.last_7_days")}</option>
            <option value="30days">{t("label.last_30_days")}</option>
            <option value="90days">{t("label.last90days")}</option>
            <option value="older">{t("label.older")}</option>
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-foreground">{t("label.min_attempts")}</label>
            <input
              type="number"
              min="0"
              max="10"
              value={filterMinAttempts}
              onChange={(e) => setFilterMinAttempts(e.target.value)}
              className="w-16 px-2 py-2 border rounded-lg bg-background text-foreground text-sm"
              title={t("label.minimum_number_of_attempts")}
            />
          </div>
          <select
            value={filterRequestedBy}
            onChange={(e) => setFilterRequestedBy(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
            title={t("label.filter_by_requester")}
          >
            <option value="all">{t("label.all_requesters")}</option>
            {Array.from(new Set(records.filter(r => r.requestedBy).map(r => r.requestedBy))).map((requester) => (
              <option key={requester} value={requester}>{requester}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
            title={t("label.sort_records")}
          >
            <option value="date">{t("label.sort_by_date")}</option>
            <option value="name">{t("label.sort_by_name")}</option>
            <option value="status">{t("label.sort_by_status")}</option>
          </select>
        </div>
      </motion.div>



      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="search">{t("label.all_records")}{filteredAndSortedRecords.length})</TabsTrigger>
          <TabsTrigger value="pending">{t("label.in_progress")}{records.filter(r => r.status === 'pending').length})</TabsTrigger>
          <TabsTrigger value="history">{t("label.history")}</TabsTrigger>
        </TabsList>

        {/* Search Tab */}
        <TabsContent value="search" className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredAndSortedRecords.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
                <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">{t("label.no_records_found_matching_your_search")}</p>
              </motion.div>
            ) : (
              filteredAndSortedRecords.map((record, idx) => (
                <RecordCard
                  key={record.id}
                  record={record}
                  idx={idx}
                  onInitiateTrace={handleInitiateTrace}
                  onDelete={handleDeleteRecord}
                  onUpdateStatus={handleUpdateStatus}
                  onView={handleViewRecord}
                  getStatusColor={getStatusColor}
                  getStatusIcon={getStatusIcon}
                />
              ))
            )}
          </AnimatePresence>
        </TabsContent>

        {/* Pending Tab */}
        <TabsContent value="pending" className="space-y-4">
          <motion.div className="grid grid-cols-1 gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {records.filter(r => r.status === 'pending').map((record, idx) => (
              <PendingTraceCard
                key={record.id}
                record={record}
                idx={idx}
                onInitiateTrace={handleInitiateTrace}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
            {records.filter(r => r.status === 'pending').length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>{t("label.no_pending_traces")}</p>
              </motion.div>
            )}
          </motion.div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card>
              <CardHeader>
                <CardTitle>{t("label.trace_activity_timeline")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {records.map((record, idx) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center gap-4 p-3 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex-shrink-0">{getStatusIcon(record.status)}</div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{record.debtorName}</p>
                        <p className="text-xs text-muted-foreground">{new Date(record.lastUpdate).toLocaleString()}</p>
                      </div>
                      <Badge className={getStatusColor(record.status)}>
                        {record.status} {t("label.attempt")}{record.attemptCount || 1})
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Summary Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <p className="font-medium text-blue-900 dark:text-blue-200">{t("label.total_processed")}</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <p className="font-medium text-green-900 dark:text-green-200">{t("label.success_rate")}</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.successRate}%</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <p className="font-medium text-purple-900 dark:text-purple-200">{t("label.avg_progress")}</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.avgTraceTime}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
const RecordCard = React.forwardRef<HTMLDivElement, any>(({ record, idx, onInitiateTrace, onDelete, onUpdateStatus, onView, getStatusColor, getStatusIcon }: any)  => {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: idx * 0.05 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{record.debtorName}</h3>
                  <Badge className={`mt-2 ${getStatusColor(record.status)}`}>
                    <span className="mr-1">{getStatusIcon(record.status)}</span>
                    {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span className="font-medium">{t("label.original")}</span>
                  <span>{record.originalPhone}</span>
                </div>
                {record.currentPhone && (
                  <div className="flex items-center gap-2 text-foreground">
                    <Phone className="w-4 h-4" />
                    <span className="font-medium">{t("label.current")}</span>
                    <span className="text-green-600 dark:text-green-400 font-semibold">{record.currentPhone}</span>
                  </div>
                )}
                {record.notes && (
                  <div className="mt-2 p-2 bg-muted rounded text-xs">
                    <p className="font-medium mb-1">{t("label.notes_wcg56v")}</p>
                    <p>{record.notes}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {record.address && (
                <div className="flex gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-muted-foreground">{t("label.address")}</p>
                    <p className="text-foreground">{record.address}</p>
                  </div>
                </div>
              )}
              {record.email && (
                <div className="flex gap-2 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-muted-foreground">{t("label.email")}</p>
                    <p className="text-foreground">{record.email}</p>
                  </div>
                </div>
              )}
              <div className="flex gap-2 text-sm">
                <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-muted-foreground">{t("label.last_updated")}</p>
                  <p className="text-foreground">{new Date(record.lastUpdate).toLocaleDateString()}</p>
                </div>
              </div>
              {record.requestedBy && (
                <div className="flex gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-muted-foreground">{t("label.requested_by")}</p>
                    <p className="text-foreground">{record.requestedBy}</p>
                  </div>
                </div>
              )}
              {record.traceProgress !== undefined && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">{t("label.trace_progress")}</p>
                  <motion.div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${record.traceProgress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </motion.div>
                  <p className="text-xs text-muted-foreground text-right">{Math.round(record.traceProgress)}%</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {record.status === 'pending' ? (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="outline" size="sm" disabled className="opacity-50">
                  <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                  {t("button.in_progress")}
                </Button>
              </motion.div>
            ) : (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button onClick={() => onInitiateTrace(record.id)} variant="outline" size="sm" className="bg-blue-600 text-white hover:bg-blue-700">
                  <RotateCw className="w-4 h-4 mr-2" />
                  {t("button.re_trace")}
                </Button>
              </motion.div>
            )}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button onClick={() => onView(record.id)} variant="outline" size="sm" className="bg-primary/10 text-primary hover:bg-primary/20">
                <User className="w-4 h-4 mr-2" />
                {t("button.view_details")}
              </Button>
            </motion.div>
            {/*<select
              value={record.status}
              onChange={(e) => onUpdateStatus(record.id, e.target.value)}
              className="px-2 py-1 text-sm border rounded bg-background text-foreground"
            >
              <option value="found">Found</option>
              <option value="verified">Verified</option>
              <option value="unreachable">Unreachable</option>
              <option value="pending">Pending</option>
            </select>*/}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="ml-auto">
              <Button onClick={() => onDelete(record.id)} variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                <Trash2 className="w-4 h-4" />
              </Button>
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
})

function PendingTraceCard({ record, idx, onInitiateTrace, onUpdateStatus }: any) {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.05 }}
      whileHover={{ scale: 1.02 }}
      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent bg-card shadow-sm"
    >
      <div className="flex items-center gap-4 flex-1">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
        </motion.div>
        <div className="flex-1">
          <p className="font-medium">{record.debtorName}</p>
          <p className="text-sm text-muted-foreground">{record.originalPhone}</p>
          {record.traceProgress !== undefined && (
            <div className="mt-2 flex items-center gap-2">
              <motion.div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-500 to-orange-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${record.traceProgress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </motion.div>
              <span className="text-xs font-medium">{Math.round(record.traceProgress)}%</span>
            </div>
          )}
        </div>
      </div>
      {record.status === 'pending' && record.traceProgress === 100 ? (
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button variant="outline" size="sm" className="bg-green-600 text-white hover:bg-green-700">
            {t("button.field_visit_actions_complete")}
          </Button>
        </motion.div>
      ) : (
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button onClick={() => onInitiateTrace(record.id)} variant="outline" size="sm">
            {record.status === 'pending' ? 'Retry' : 'Initiate'} {t("button.trace")}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}


function DebitorDetailsView({ record, onBack, onEdit }: {
  record: SkipTraceRecord; 
  onBack: () => void; 
  onEdit: () => void;
}) {
  const { t } = useLanguage();
    const { user } = useAuth();
  const [notes, setNotes] = useState<TraceNote[]>([]);
  const [showAddNote, setShowAddNote] = useState(false);
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    type: 'note' as TraceNote['type'],
    priority: 'medium' as TraceNote['priority']
  });

  useEffect(() => {
    if(record.id){
      getSkipTraceNotes(record.id)
    }
  }, [record.id]);
  const getSkipTraceNotes = async (skipTraceId: string) => {
    // 20 status is Skip Trace
    const response: ApiResponse = await apiClient.get(`${API_ENDPOINTS.SKIP_TRACE}/notes/${skipTraceId}`);
    if(response.success){
      setNotes(response.data);
    }
  }
  const onDeleteNote = async (noteId: string) => {
    const response: ApiResponse = await apiClient.delete(`${API_ENDPOINTS.SKIP_TRACE}/notes/delete/${noteId}`);
    if(response.success){
        setNotes(prev => prev.filter(n => n.id !== noteId));
    }
  }

  const handleAddNote = async () => {
    if (newNote.title.trim() && newNote.content.trim()) {
      const response: ApiResponse = await apiClient.post(`${API_ENDPOINTS.SKIP_TRACE}/notes/save`,{
        ...newNote,
        skipTraceId: record.id,
        createdBy: user?.id || null ,
      });
      if(response.success){
        setNotes(prev => [...prev, response.data]);
      }
      setNewNote({ title: '', content: '', type: 'note', priority: 'medium' });
      setShowAddNote(false);
    }
  };

  const getTypeColor = (type: TraceNote['type']) => {
    switch (type) {
      case 'note': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'action': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'follow-up': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'finding': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: TraceNote['priority']) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <motion.div className="flex items-center justify-between" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{record.debtorName}</h1>
            <p className="text-muted-foreground">{t("label.skip_trace_record_id")} {record.id}</p>
          </div>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button onClick={onEdit}>
            <Edit2 className="h-4 w-4 mr-2" />
            {t("button.edit")}
          </Button>
        </motion.div>
      </motion.div>

      <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("label.status")}</p>
                <Badge className={record.status === 'found' ? 'bg-blue-100 text-blue-800' : record.status === 'verified' ? 'bg-green-100 text-green-800' : record.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}>
                  {record.status.toUpperCase()}
                </Badge>
              </div>
              <CheckCircle2 className="h-10 w-10 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("label.attempts")}</p>
                <p className="text-3xl font-bold">{record.attemptCount || 0}</p>
              </div>
              <Clock className="h-10 w-10 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("label.progress")}</p>
                <p className="text-3xl font-bold">{record.traceProgress || 0}%</p>
              </div>
              <TrendingUp className="h-10 w-10 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{t("label.last_update")}</p>
                <p className="font-semibold text-sm">{new Date(record.lastUpdate).toLocaleDateString()}</p>
              </div>
              <Calendar className="h-10 w-10 opacity-20" />
            </div>
          </CardContent>
        </Card>

        {record.requestedBy && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{t("label.requested_by")}</p>
                  <p className="font-semibold text-sm">{record.requestedBy}</p>
                </div>
                <User className="h-10 w-10 opacity-20" />
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      <Tabs defaultValue="contact" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="contact">{t("label.contact_information")}</TabsTrigger>
          <TabsTrigger value="trace">{t("label.trace_details")}</TabsTrigger>
          <TabsTrigger value="notes">{t("label.notes_8abpuf")}{notes.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="contact" className="space-y-4">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Phone className="h-5 w-5 mr-2" />
                  {t("label.phone_numbers")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">{t("label.original_phone")}</p>
                      <p className="font-semibold">{record.originalPhone}</p>
                    </div>
                  </div>
                  {record.currentPhone && (
                    <div className="flex justify-between items-center p-3 border rounded-lg bg-green-50 dark:bg-green-900/20">
                      <div>
                        <p className="text-sm text-muted-foreground">{t("label.current_phone")}</p>
                        <p className="font-semibold text-green-600 dark:text-green-400">{record.currentPhone}</p>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  {t("label.address")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground">{record.address || 'Not provided'}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Mail className="h-5 w-5 mr-2" />
                  {t("label.email")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground">{record.email || 'Not provided'}</p>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="trace" className="space-y-4">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader>
                <CardTitle>{t("label.trace_information")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{t("label.status")}</p>
                    <Badge className={record.status === 'found' ? 'bg-blue-100 text-blue-800' : record.status === 'verified' ? 'bg-green-100 text-green-800' : record.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}>
                      {record.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{t("label.progress")}</p>
                    <p className="font-semibold">{record.traceProgress || 0}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{t("label.attempts_made")}</p>
                    <p className="font-semibold">{record.attemptCount || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{t("label.last_updated")}</p>
                    <p className="font-semibold">{new Date(record.lastUpdate).toLocaleDateString()}</p>
                  </div>
                </div>
                {record.traceProgress !== undefined && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">{t("label.trace_progress")}</p>
                    <motion.div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${record.traceProgress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </motion.div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
            <div className="flex justify-end mb-4">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button onClick={() => setShowAddNote(!showAddNote)} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.add_note")}
                </Button>
              </motion.div>
            </div>

            <AnimatePresence>
              {showAddNote && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-4">
                  <Card>
                    <CardContent className="p-4 space-y-4">
                      <Input
                        placeholder={t("label.note_title")}
                        value={newNote.title}
                        onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                      />
                      <Textarea
                        placeholder={t("label.note_content")}
                        value={newNote.content}
                        onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                        rows={3}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newNote.type}
                          onChange={(e) => setNewNote({ ...newNote, type: e.target.value as any })}
                          className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="note">{t("label.note")}</option>
                          <option value="action">{t("label.action")}</option>
                          <option value="follow-up">{t("label.follow_up")}</option>
                          <option value="finding">{t("label.finding")}</option>
                        </select>
                        <select
                          value={newNote.priority}
                          onChange={(e) => setNewNote({ ...newNote, priority: e.target.value as any })}
                          className="px-3 py-2 border rounded-lg bg-background text-foreground text-sm"
                        >
                          <option value="low">{t("label.low_priority")}</option>
                          <option value="medium">{t("label.medium_priority")}</option>
                          <option value="high">{t("label.high_priority")}</option>
                        </select>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={() => setShowAddNote(false)}>{t("button.cancel")}</Button>
                        <Button size="sm" onClick={handleAddNote} className="bg-[#0C2247] hover:bg-[#0C2247]/90">{t("button.save_note")}</Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {notes.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                <p className="text-muted-foreground">{t("label.no_notes_yet")}</p>
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                {notes.map((note, idx) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`p-4 border-l-4 border rounded-lg mb-3 ${getPriorityColor(note.priority)} bg-card`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1">
                        <Badge className={getTypeColor(note.type)} variant="outline">{note.type}</Badge>
                        <h3 className="font-semibold text-sm">{note.title}</h3>
                      </div>
                      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeleteNote(note.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    </div>
                    <p className="text-sm text-foreground mb-2">{note.content}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{note.createdBy}</span>
                      <span>{note.createdAt}</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EditRecordView({ record, onBack, onSave }: {
  record: SkipTraceRecord;
  onBack: () => void;
  onSave: (record: SkipTraceRecord) => void;
}) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState(record);

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <div className="p-6 space-y-6">
      <motion.div className="flex items-center justify-between" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back")}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{t("label.edit_debtor_details")}</h1>
            <p className="text-muted-foreground">{t("label.record_id")} {record.id}</p>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="basic">{t("label.basic_information")}</TabsTrigger>
            <TabsTrigger value="contact">{t("label.contact_information")}</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("label.basic_information")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>{t("button.debtor_name")}</Label>
                  <Input
                    value={formData.debtorName}
                    onChange={(e) => setFormData({ ...formData, debtorName: e.target.value })}
                    placeholder={t("label.hard_collection_dialogs_case_details_placeholders_name")}
                  />
                </div>
                <div>
                  <Label>{t("label.original_phone")}</Label>
                  <Input
                    value={formData.originalPhone}
                    onChange={(e) => setFormData({ ...formData, originalPhone: e.target.value })}
                    placeholder={t("label.enter_original_phone_number")}
                  />
                </div>
                <div>
                  <Label>{t("label.current_phone_if_found")}</Label>
                  <Input
                    value={formData.currentPhone || ''}
                    onChange={(e) => setFormData({ ...formData, currentPhone: e.target.value })}
                    placeholder={t("label.enter_current_phone_number")}
                  />
                </div>
                <div>
                  <Label>{t("label.status")}</Label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-lg bg-background text-foreground"
                  >
                    <option value="pending">{t("label.pending")}</option>
                    <option value="found">{t("label.found")}</option>
                    <option value="verified">{t("label.verified")}</option>
                    <option value="unreachable">{t("label.unreachable")}</option>
                  </select>
                </div>
                <div>
                  <Label>{t("label.requested_by")}</Label>
                  <Input
                    value={formData.requestedBy || ''}
                    onChange={(e) => setFormData({ ...formData, requestedBy: e.target.value })}
                    placeholder={t("label.enter_name_of_person_who_requested_this_trace")}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contact" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("label.contact_information")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>{t("label.address")}</Label>
                  <Input
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder={t("label.hard_collection_dialogs_case_details_placeholders_address")}
                  />
                </div>
                <div>
                  <Label>{t("label.email")}</Label>
                  <Input
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t("label.enter_email")}
                    type="email"
                  />
                </div>
                <div>
                  <Label>{t("label.notes")}</Label>
                  <Textarea
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder={t("label.enter_notes_about_this_debtor")}
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      <motion.div className="flex gap-2 justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <Button variant="outline" onClick={onBack}>{t("button.cancel")}</Button>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button onClick={handleSave} className="bg-[#0C2247] hover:bg-[#0C2247]/90">
            <Save className="h-4 w-4 mr-2" />
            {t("button.save_changes")}
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}

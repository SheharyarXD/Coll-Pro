import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Download,
  Search,
  RefreshCw,
  FileText,
  Filter,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  Eye,
  Archive,
  ChevronDown,
  ArrowLeft,
  CalendarIcon,
  X,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { customerRecordsService, CustomerRecord } from '@/services/customerRecordsService';
import {useAuth} from "@/contexts/AuthContext.tsx";
import {useApp} from "@/contexts/AppContext.tsx";

export const CustomerRecords: React.FC = () => {
  const { t } = useLanguage();
  const { statuses,statusObj } = useAuth();
  const { clients } = useApp();
  const navigate = useNavigate();
  const [data, setData] = useState<CustomerRecord[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [archivedFilter, setArchivedFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortField, setSortField] = useState<keyof CustomerRecord>('recordNumber');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from API
  const fetchData = useCallback(async () => {
    
    setIsLoading(true);
    setError(null);
    
    try {
      const filters = {
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        source: sourceFilter !== 'all' ? sourceFilter : undefined,
        archived: archivedFilter !== 'all' ? archivedFilter : undefined,
        dateFrom: dateFrom ? format(dateFrom, 'yyyy-MM-dd') : undefined,
        dateTo: dateTo ? format(dateTo, 'yyyy-MM-dd') : undefined,
        page: currentPage,
        limit: pageSize,
        sortBy: sortField,
        sortOrder: sortDirection,
      };

      const response = await customerRecordsService.getCustomerRecords(filters);
      console.log(response);

      if (response.success && response.data) {
        // Backend returns: { data: AccountResponse[], total, page, limit, totalPages }
        // API client wraps it: { success: true, data: { data: [...], total, ... } }
        const accountsData = response.data.data || response.data;
        
        if (Array.isArray(accountsData)) {
          const customerRecords = customerRecordsService.mapAccountsToCustomerRecords(accountsData,statusObj);
          setData(customerRecords);
          
          // Get pagination info from response
          if(currentPage === 1){
            const total = response.data.total || accountsData.length || 0;
            const totalPages = response.data.totalPages || Math.ceil(total / pageSize) || 0;

            setTotalRecords(total);
            setTotalPages(totalPages);
          }


          // Extract unique values for filters
        } else {
          console.error('Unexpected response structure:', response.data);
          setError(t("message.unexpected_response_format_from_server"));
          setData([]);
          setTotalRecords(0);
          setTotalPages(0);
        }
      } else {
        setError(response.error || 'Failed to fetch customer records');
        setData([]);
        setTotalRecords(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error('Error fetching customer records:', err);
      setError(t("message.an_error_occurred_while_fetching_customer_records"));
      setData([]);
      setTotalRecords(0);
      setTotalPages(0);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, statusFilter, sourceFilter, archivedFilter, dateFrom, dateTo, currentPage, pageSize, sortField, sortDirection]);

  // Fetch data when filters change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Debounced search - reset to page 1 when search term changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format duration (seconds to HH:MM:SS)
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Active': 'bg-green-100 text-green-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Overdue': 'bg-red-100 text-red-800',
      'Resolved': 'bg-blue-100 text-blue-800',
      'In Progress': 'bg-purple-100 text-purple-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Client-side sorting (since API might not support all sort fields)
  const sortedData = useMemo(() => {
    const sorted = [...data];
    sorted.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });

    return sorted;
  }, [data, sortField, sortDirection]);

  // Pagination is handled by API, but we can still slice if needed
  const paginatedData = sortedData;

  // Handle sort
  const handleSort = (field: keyof CustomerRecord) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchData();
  };

  // Handle CSV export
  const handleExportCSV = async () => {
    
    setIsLoading(true);
    try {
      // Fetch all records for export
      const filters = {
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        source: sourceFilter !== 'all' ? sourceFilter : undefined,
        archived: archivedFilter !== 'all' ? archivedFilter : undefined,
        dateFrom: dateFrom ? format(dateFrom, 'yyyy-MM-dd') : undefined,
        dateTo: dateTo ? format(dateTo, 'yyyy-MM-dd') : undefined,
      };

      const response = await customerRecordsService.getAllCustomerRecords(filters,statusObj);

      if (response.success && response.data) {
        const exportData = response.data;
        
        // Create CSV content
        const headers = [
          'Record Number', 'Contract Number', 'Source of Debt', 'Full Name', 'PINFL',
          'Contract Date', 'Status', 'User', 'Access Level', 'Last Contact Day',
          'Phone', 'Contact Type', 'Contact Result', 'Reason for Overdue', 'PTP Amount',
          'Date of Remind', 'Date of PTP', 'Conformation Date', 'Conformation Amount',
          'Remarks', 'Archived', 'Call Duration','Client ID','Customer ID'
        ];
        
        const csvContent = [
          headers.join(','),
          ...exportData.map(record => [
            record.recordNumber,
            record.contractNumber,
            record.sourceOfDebt,
            record.fullName,
            record.pinfl,
            record.contractDate,
            record.status,
            record.user,
            record.accessLevel,
            formatDate(record.conformationDate),
            record.phone,
            record.contactType,
            record.contactResult,
            record.reasonForOverdue,
            record.ptpAmount,
            record.dateOfRemind,
            record.dateOfPTP,
            formatDate(record.conformationDate),
            record.conformationAmount,
            `"${record.comments}"`,
            record.archived ? 'Yes' : 'No',
            formatDuration(record.callDuration),
            record.clientId,
            record.customerId,
          ].join(','))
        ].join('\n');

        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `customer_records_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
      }
    } catch (err) {
      console.error('Error exporting CSV:', err);
      setError(t("message.failed_to_export_csv"));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Excel export
  const handleExportExcel = async () => {
    
    setIsLoading(true);
    try {
      // Fetch all records for export
      const filters = {
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        source: sourceFilter !== 'all' ? sourceFilter : undefined,
        archived: archivedFilter !== 'all' ? archivedFilter : undefined,
        dateFrom: dateFrom ? format(dateFrom, 'yyyy-MM-dd') : undefined,
        dateTo: dateTo ? format(dateTo, 'yyyy-MM-dd') : undefined,
      };

      const response = await customerRecordsService.getAllCustomerRecords(filters, statusObj);

      if (response.success && response.data) {
        const exportData = response.data;
        
        // Prepare data for Excel
        const excelData = exportData.map(record => ({
          'Record Number': record.recordNumber,
          'Contract Number': record.contractNumber,
          'Source of Debt': record.sourceOfDebt,
          'Full Name': record.fullName,
          'PINFL': record.pinfl,
          'Contract Date': record.contractDate,
          'Status': record.status,
          'User': record.user,
          'Access Level': record.accessLevel,
          'Last Contact Day': formatDate(record.lastContactDay),
          'Phone': record.phone,
          'Contact Type': record.contactType,
          'Contact Result': record.contactResult,
          'Reason for Overdue': record.reasonForOverdue,
          'PTP Amount': record.ptpAmount,
          'Date of Remind': record.dateOfRemind,
          'Date of PTP': record.dateOfPTP,
          'Conformation Date': formatDate(record.conformationDate),
          'Conformation Amount': record.conformationAmount,
          'Remarks': record.comments,
          'Archived': record.archived ? 'Yes' : 'No',
          'Call Duration': formatDuration(record.callDuration),
          'Client ID': record.client,
          'Customer ID': record.customerId,
        }));

        // Create workbook and worksheet
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Customer Records');

        // Set column widths for better readability
        const columnWidths = [
          { wch: 15 }, // Record Number
          { wch: 18 }, // Contract Number
          { wch: 15 }, // Source of Debt
          { wch: 20 }, // Full Name
          { wch: 16 }, // PINFL
          { wch: 12 }, // Contract Date
          { wch: 12 }, // Status
          { wch: 15 }, // User
          { wch: 12 }, // Access Level
          { wch: 15 }, // Last Contact Day
          { wch: 15 }, // Phone
          { wch: 12 }, // Contact Type
          { wch: 18 }, // Contact Result
          { wch: 18 }, // Reason for Overdue
          { wch: 12 }, // PTP Amount
          { wch: 15 }, // Date of Remind
          { wch: 12 }, // Date of PTP
          { wch: 16 }, // Conformation Date
          { wch: 18 }, // Conformation Amount
          { wch: 30 }, // Comments
          { wch: 10 }, // Archived
          { wch: 14 }  // Call Duration
        ];
        worksheet['!cols'] = columnWidths;

        // Download Excel file
        XLSX.writeFile(workbook, `customer_records_${new Date().toISOString().split('T')[0]}.xlsx`);
      }
    } catch (err) {
      console.error('Error exporting Excel:', err);
      setError(t("message.failed_to_export_excel"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/reports')}
                  className="hover:bg-gray-100"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t("button.back_to_reports")}
                </Button>
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                {t("message.customer_records")}
              </CardTitle>
              <CardDescription className="mt-2 text-gray-600">
                {t("message.comprehensive_customer_records_with_contact_history_and_paym")}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                {t("button.refresh")}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="default" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    {t("button.export")}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {/* <DropdownMenuItem onClick={handleExportCSV}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export as CSV
                  </DropdownMenuItem> */}
                  <DropdownMenuItem onClick={handleExportExcel}>
                    <FileText className="h-4 w-4 mr-2" />
                    {t("button.export_as_excel")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setError(null)}
                className="ml-auto"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("message.total_records")}</p>
                <p className="text-2xl font-bold text-gray-900">{totalRecords}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.active_records")}</p>
                <p className="text-2xl font-bold text-green-900">
                  {data.filter(r => !r.archived).length}
                </p>
              </div>
              <Eye className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.archived")}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {data.filter(r => r.archived).length}
                </p>
              </div>
              <Archive className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("label.filtered_results")}</p>
                <p className="text-2xl font-bold text-purple-900">
                  {data.length}
                </p>
              </div>
              <Filter className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* First Row - Search and Dropdowns */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={t("label.search_by_record_contract_name_pinfl_phone")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t("label.placeholder_filter_by_status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.label_all_statuses")}</SelectItem>
                  {statuses.map(status => (
                    <SelectItem key={status.id} value={String(status.id)}>{status.code}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t("label.filter_by_source")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.all_sources")}</SelectItem>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.clientName}>{client.clientName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={archivedFilter} onValueChange={setArchivedFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t("label.filter_by_archive_status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.all_records")}</SelectItem>
                  <SelectItem value="active">{t("label.active_only")}</SelectItem>
                  <SelectItem value="archived">{t("label.archived_only")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Second Row - Date Range Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${
                        !dateFrom && 'text-muted-foreground'
                      }`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateFrom ? format(dateFrom, 'PPP') : 'From Date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateFrom}
                      onSelect={setDateFrom}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {dateFrom && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDateFrom(undefined)}
                    className="h-10 w-10 shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${
                        !dateTo && 'text-muted-foreground'
                      }`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateTo ? format(dateTo, 'PPP') : 'To Date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      onSelect={setDateTo}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {dateTo && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDateTo(undefined)}
                    className="h-10 w-10 shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {(dateFrom || dateTo) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setDateFrom(undefined);
                    setDateTo(undefined);
                  }}
                  className="w-full"
                >
                  <X className="mr-2 h-4 w-4" />
                  {t("button.clear_date_filters")}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('recordNumber')}>
                    <div className="flex items-center">
                      {t("label.record")} <ArrowUpDown className="ml-2 h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort('contractNumber')}>
                    <div className="flex items-center">
                      {t("label.contract")} <ArrowUpDown className="ml-2 h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead>{t("label.source_of_debt")}</TableHead>
                  <TableHead>{t("label.full_name")}</TableHead>
                  <TableHead>{t("label.pinfl")}</TableHead>
                  <TableHead>{t("label.contract_date")}</TableHead>
                  <TableHead>{t("label.status")}</TableHead>
                  <TableHead>{t("label.user")}</TableHead>
                  <TableHead>{t("button.access_level")}</TableHead>
                  <TableHead>{t("label.last_contact")}</TableHead>
                  <TableHead>{t("label.phone")}</TableHead>
                  <TableHead>{t("label.contact_type")}</TableHead>
                  <TableHead>{t("label.contact_result")}</TableHead>
                  <TableHead>{t("label.reason")}</TableHead>
                  <TableHead>{t("label.ptp_amount")}</TableHead>
                  <TableHead>{t("label.remind_date")}</TableHead>
                  <TableHead>{t("label.ptp_date")}</TableHead>
                  <TableHead>{t("label.conf_date")}</TableHead>
                  <TableHead>{t("label.conf_amount")}</TableHead>
                  <TableHead>{t("label.comments")}</TableHead>
                  <TableHead>{t("label.archived")}</TableHead>
                  <TableHead>{t("button.duration")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={22} className="text-center py-8 text-gray-500">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        {t("label.loading_records")}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={22} className="text-center py-8 text-gray-500">
                      {t("label.no_records_found")}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((record) => (
                    <TableRow key={record.recordNumber} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{record.recordNumber}</TableCell>
                      <TableCell>{record.contractNumber}</TableCell>
                      <TableCell>{record.sourceOfDebt}</TableCell>
                      <TableCell className="font-medium">{record.fullName}</TableCell>
                      <TableCell className="font-mono text-sm">{record.pinfl}</TableCell>
                      <TableCell>{record.contractDate}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(record.status)}>
                          {record.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{record.user}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.accessLevel}</Badge>
                      </TableCell>
                      <TableCell>{record.lastContactDay}</TableCell>
                      <TableCell className="font-mono text-sm">{record.phone}</TableCell>
                      <TableCell>{record.contactType}</TableCell>
                      <TableCell>{record.contactResult}</TableCell>
                      <TableCell>{record.reasonForOverdue}</TableCell>
                      <TableCell>{formatCurrency(record.ptpAmount)}</TableCell>
                      <TableCell>{record.dateOfRemind}</TableCell>
                      <TableCell>{record.dateOfPTP}</TableCell>
                      <TableCell>{record.conformationDate}</TableCell>
                      <TableCell>{formatCurrency(record.conformationAmount)}</TableCell>
                      <TableCell className="max-w-xs truncate">{record.comments}</TableCell>
                      <TableCell>
                        {record.archived ? (
                          <Badge variant="secondary">{t("label.yes")}</Badge>
                        ) : (
                          <Badge variant="outline">{t("label.no")}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {formatDuration(record.callDuration)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{t("label.rows_per_page")}</span>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value));
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="text-sm text-gray-600">
              {t("label.showing")} {((currentPage - 1) * pageSize) + 1} {t("label.to")} {Math.min(currentPage * pageSize, totalRecords)} {t("label.of")} {totalRecords} {t("label.records")}
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-600">
                {t("label.page")} {currentPage} {t("label.of")} {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerRecords;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { reportsService, PaymentHistoryData } from '@/services/reportsService';
import {
  ArrowLeft,
  Home,
  Target,
  TrendingUp,
  DollarSign,
  Users,
  Download,
  RefreshCw,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  BarChart as BarChartIcon,
  PieChart,
  Activity,
  ChevronDown,
  FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';
import apiClient from '@/lib/api';
import { API_ENDPOINTS } from '@/constants';
import { ApiResponse } from '@/types/api';
interface RecoveryMetrics {
  totalRecovered: number;
  totalAmount: number;
  recoveryRate: number;
  averageRecoveryTime: number;
  activeAccounts: number;
  completedAccounts: number;
  monthlyGrowth: number;
  targetAchievement: number;
}

interface RecoveryAccount {
  id: string;
  accountNumber: string;
  customerName: string;
  originalAmount: number;
  recoveredAmount: number;
  recoveryRate: number;
  status: 'Recovered' | 'In Progress' | 'Pending' | 'Failed';
  assignedCollector: string;
  recoveryDate: string;
  daysToRecover: number;
  paymentMethod: string;
}

interface MonthlyRecoveryData {
  month: string;
  recovered: number;
  target: number;
  accounts: number;
  rate: number;
}

export const AccountRecoverySummary: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('last30days');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCollector, setSelectedCollector] = useState('all');

  // State for dynamic data
  const [metrics, setMetrics] = useState<RecoveryMetrics>({
    totalRecovered: 0,
    totalAmount: 0,
    recoveryRate: 0,
    averageRecoveryTime: 0,
    activeAccounts: 0,
    completedAccounts: 0,
    monthlyGrowth: 0,
    targetAchievement: 0
  });

  const [monthlyData, setMonthlyData] = useState<MonthlyRecoveryData[]>([]);
  const [recoveryByStatus, setRecoveryByStatus] = useState([
    { name: 'Fully Recovered', value: 0, color: '#22c55e' },
    { name: 'Partially Recovered', value: 0, color: '#f59e0b' },
    { name: 'In Progress', value: 0, color: '#3b82f6' },
    { name: 'Failed Recovery', value: 0, color: '#ef4444' }
  ]);
  const [topAccounts, setTopAccounts] = useState<RecoveryAccount[]>([]);

  // Fetch recovery summary data from API
  useEffect(() => {
    
    const fetchRecoveryData = async () => {
      
      try {
        setLoading(true);
        setError(null);

        const periodParam = selectedPeriod || 'last30days';
        const response: ApiResponse = await apiClient.get(
          `${API_ENDPOINTS.REPORTS_RECOVERY_SUMMARY}?period=${periodParam}`
        );

        console.log('Recovery Summary API Response:', response);

        if (response.success && response.data) {
          // Handle nested data structure (apiClient wraps response)
          let data = response.data;

          // If data has a nested data property, use that
          if (data && typeof data === 'object' && 'data' in data) {
            data = data.data;
          }

          console.log('Recovery Summary Data:', data);

          // Update metrics
          if (data && data.metrics) {
            setMetrics({
              totalRecovered: data.metrics.totalRecovered || 0,
              totalAmount: data.metrics.totalAmount || 0,
              recoveryRate: data.metrics.recoveryRate || 0,
              averageRecoveryTime: data.metrics.averageRecoveryTime || 0,
              activeAccounts: data.metrics.activeAccounts || 0,
              completedAccounts: data.metrics.completedAccounts || 0,
              monthlyGrowth: data.metrics.monthlyGrowth || 0,
              targetAchievement: data.metrics.targetAchievement || 0
            });
          }

          // Update monthly data
          if (data && Array.isArray(data.monthlyData)) {
            setMonthlyData(data.monthlyData);
          } else {
            setMonthlyData([]);
          }

          // Update recovery by status
          if (data && Array.isArray(data.recoveryByStatus)) {
            setRecoveryByStatus(data.recoveryByStatus);
          } else {
            setRecoveryByStatus([
              { name: 'Fully Recovered', value: 0, color: '#22c55e' },
              { name: 'Partially Recovered', value: 0, color: '#f59e0b' },
              { name: 'In Progress', value: 0, color: '#3b82f6' },
              { name: 'Failed Recovery', value: 0, color: '#ef4444' }
            ]);
          }

          // Update top accounts
          if (data && Array.isArray(data.topAccounts)) {
            setTopAccounts(data.topAccounts);
          } else {
            setTopAccounts([]);
          }
        } else {
          console.warn('API response not successful or no data:', response);
          // Set empty defaults
          setMonthlyData([]);
          setRecoveryByStatus([
            { name: 'Fully Recovered', value: 0, color: '#22c55e' },
            { name: 'Partially Recovered', value: 0, color: '#f59e0b' },
            { name: 'In Progress', value: 0, color: '#3b82f6' },
            { name: 'Failed Recovery', value: 0, color: '#ef4444' }
          ]);
          setTopAccounts([]);
        }

        setLoading(false);
      } catch (err) {
        console.error("Error fetching recovery summary:", err);
        setError(t("message.failed_to_fetch_account_recovery_summary"));
        setLoading(false);
      }
    };

    fetchRecoveryData();
  }, [selectedPeriod]);

  const handleExportCSV = () => {
    // Export only Top Recovery Accounts data
    if (!topAccounts || topAccounts.length === 0) {
      alert('No Top Recovery Accounts data available to export.');
      return;
    }

    // CSV Headers
    const headers = [
      'Account Number',
      'Customer Name',
      'Original Amount',
      'Recovered Amount',
      'Recovery Rate (%)',
      'Status',
      'Assigned Collector',
      'Recovery Date',
      'Days To Recover',
      'Payment Method'
    ];

    // Build CSV rows
    const csvRows = [headers.join(',')];
    
    topAccounts.forEach((account) => {
      const row = [
        `"${account.accountNumber}"`,
        `"${account.customerName}"`,
        account.originalAmount,
        account.recoveredAmount,
        account.recoveryRate,
        `"${account.status}"`,
        `"${account.assignedCollector}"`,
        `"${account.recoveryDate}"`,
        account.daysToRecover,
        `"${account.paymentMethod}"`
      ];
      csvRows.push(row.join(','));
    });

    // Create CSV content with BOM for Excel compatibility
    const bom = '\uFEFF';
    const csvContent = bom + csvRows.join('\n');

    // Create & Download CSV File
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `top_recovery_accounts_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    // Export only Top Recovery Accounts data
    if (!topAccounts || topAccounts.length === 0) {
      alert('No Top Recovery Accounts data available to export.');
      return;
    }

    // Prepare data for Excel
    const worksheetData = topAccounts.map(account => ({
      'Account Number': account.accountNumber,
      'Customer Name': account.customerName,
      'Original Amount': account.originalAmount,
      'Recovered Amount': account.recoveredAmount,
      'Recovery Rate (%)': account.recoveryRate,
      'Status': account.status,
      'Assigned Collector': account.assignedCollector,
      'Recovery Date': account.recoveryDate,
      'Days To Recover': account.daysToRecover,
      'Payment Method': account.paymentMethod
    }));

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Top Recovery Accounts');

    // Set column widths
    const columnWidths = [
      { wch: 15 }, // Account Number
      { wch: 25 }, // Customer Name
      { wch: 18 }, // Original Amount
      { wch: 18 }, // Recovered Amount
      { wch: 16 }, // Recovery Rate
      { wch: 15 }, // Status
      { wch: 20 }, // Assigned Collector
      { wch: 15 }, // Recovery Date
      { wch: 15 }, // Days To Recover
      { wch: 18 }  // Payment Method
    ];
    worksheet['!cols'] = columnWidths;

    // Generate Excel file and download
    const timestamp = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `top_recovery_accounts_${timestamp}.xlsx`);
  };



  const handleRefresh = async () => {
    
    setLoading(true);
    setError(null);
    try {
      const periodParam = selectedPeriod || 'last30days';
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.REPORTS_RECOVERY_SUMMARY}?period=${periodParam}`
      );

      if (response.success && response.data) {
        // Handle nested data structure
        let data = response.data;
        if (data && typeof data === 'object' && 'data' in data) {
          data = data.data;
        }

        if (data && data.metrics) {
          setMetrics({
            totalRecovered: data.metrics.totalRecovered || 0,
            totalAmount: data.metrics.totalAmount || 0,
            recoveryRate: data.metrics.recoveryRate || 0,
            averageRecoveryTime: data.metrics.averageRecoveryTime || 0,
            activeAccounts: data.metrics.activeAccounts || 0,
            completedAccounts: data.metrics.completedAccounts || 0,
            monthlyGrowth: data.metrics.monthlyGrowth || 0,
            targetAchievement: data.metrics.targetAchievement || 0
          });
        }

        if (data && Array.isArray(data.monthlyData)) {
          setMonthlyData(data.monthlyData);
        } else {
          setMonthlyData([]);
        }

        if (data && Array.isArray(data.recoveryByStatus)) {
          setRecoveryByStatus(data.recoveryByStatus);
        } else {
          setRecoveryByStatus([
            { name: 'Fully Recovered', value: 0, color: '#22c55e' },
            { name: 'Partially Recovered', value: 0, color: '#f59e0b' },
            { name: 'In Progress', value: 0, color: '#3b82f6' },
            { name: 'Failed Recovery', value: 0, color: '#ef4444' }
          ]);
        }

        if (data && Array.isArray(data.topAccounts)) {
          setTopAccounts(data.topAccounts);
        } else {
          setTopAccounts([]);
        }
      }
    } catch (err) {
      console.error("Error refreshing recovery summary:", err);
      setError(t("message.failed_to_refresh_account_recovery_summary"));
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    
    switch (status) {
      case 'Recovered':
        return <Badge className="bg-green-100 text-green-800">{t("label.recovered")}</Badge>;
      case 'In Progress':
        return <Badge className="bg-blue-100 text-blue-800">{t("button.in_progress")}</Badge>;
      case 'Pending':
        return <Badge className="bg-yellow-100 text-yellow-800">{t("label.pending")}</Badge>;
      case 'Failed':
        return <Badge className="bg-red-100 text-red-800">{t("message.dashboard_status_failed")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">{t("label.loading_account_recovery_summary")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 text-lg font-medium">{error}</p>
              <Button onClick={handleRefresh} className="mt-4">
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("button.retry")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/reports-overview')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("button.back_to_reports")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/dashboard')}
              >
                <Home className="h-4 w-4 mr-2" />
                {t("button.dashboard_title")}
              </Button>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0 relative z-50">
              <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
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
                <DropdownMenuContent align="end" className="w-48" style={{ zIndex: 99999 }}>
                  <DropdownMenuItem onClick={handleExportExcel} className="cursor-pointer">
                    <FileText className="h-4 w-4 mr-2 text-green-600" />
                    {t("label.export_to_excel")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportCSV} className="cursor-pointer">
                    <FileText className="h-4 w-4 mr-2 text-blue-600" />
                    {t("label.export_to_csv")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="mt-4">
            <CardTitle className="text-3xl font-bold text-gray-900 flex items-center">
              <Target className="h-8 w-8 mr-3 text-green-600" />
              {t("label.account_recovery_summary")}
            </CardTitle>
            <CardDescription className="mt-2 text-gray-600">
              {t("label.comprehensive_overview_of_account_recovery_performance_and_m")}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">{t("label.filters")}</span>
            </div>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t("label.select_period")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last7days">{t("label.last_7_days")}</SelectItem>
                <SelectItem value="last30days">{t("label.last_30_days")}</SelectItem>
                <SelectItem value="last90days">{t("label.last90days")}</SelectItem>
                <SelectItem value="last12months">{t("label.last_12_months")}</SelectItem>
                <SelectItem value="ytd">{t("label.year_to_date")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t("label.all_status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_status")}</SelectItem>
                <SelectItem value="recovered">{t("label.recovered")}</SelectItem>
                <SelectItem value="in-progress">{t("button.in_progress")}</SelectItem>
                <SelectItem value="pending">{t("label.pending")}</SelectItem>
                <SelectItem value="failed">{t("message.dashboard_status_failed")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCollector} onValueChange={setSelectedCollector}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder={t("label.all_collectors")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_collectors")}</SelectItem>
                <SelectItem value="alice">{t("label.alice_johnson")}</SelectItem>
                <SelectItem value="bob">{t("label.bob_smith")}</SelectItem>
                <SelectItem value="carol">{t("label.carol_davis")}</SelectItem>
                <SelectItem value="david">{t("label.david_wilson")}</SelectItem>
                <SelectItem value="eva">{t("label.eva_brown")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700 mb-1">{t("label.total_recovered")}</p>
                <p className="text-3xl font-bold text-green-800">
                  {metrics.totalAmount.toLocaleString()} {t("label.uzs")}
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600">+{metrics.monthlyGrowth}{t("label.from_last_month")}</span>
                </div>
              </div>
              <div className="p-3 bg-green-200 rounded-full">
                <DollarSign className="h-8 w-8 text-green-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700 mb-1">{t("label.recovery_rate")}</p>
                <p className="text-3xl font-bold text-blue-800">{metrics.recoveryRate}%</p>
                <div className="mt-2">
                  <Progress value={metrics.recoveryRate} className="h-2 bg-blue-200" />
                  <p className="text-xs text-blue-600 mt-1">{t("label.target_75")}</p>
                </div>
              </div>
              <div className="p-3 bg-blue-200 rounded-full">
                <Target className="h-8 w-8 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700 mb-1">{t("label.accounts_recovered")}</p>
                <p className="text-3xl font-bold text-purple-800">{metrics.totalRecovered}</p>
                <div className="flex items-center mt-2">
                  <CheckCircle className="h-4 w-4 text-purple-600 mr-1" />
                  <span className="text-sm text-purple-600">{metrics.completedAccounts} {t("label.completed_n79oz9")}</span>
                </div>
              </div>
              <div className="p-3 bg-purple-200 rounded-full">
                <Users className="h-8 w-8 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-700 mb-1">{t("label.avg_recovery_time")}</p>
                <p className="text-3xl font-bold text-orange-800">{metrics.averageRecoveryTime}</p>
                <p className="text-sm text-orange-600 mt-1">{t("label.days")}</p>
                <div className="flex items-center mt-1">
                  <Clock className="h-4 w-4 text-orange-600 mr-1" />
                  <span className="text-xs text-orange-600">{t("label.industry_avg_25_days")}</span>
                </div>
              </div>
              <div className="p-3 bg-orange-200 rounded-full">
                <Clock className="h-8 w-8 text-orange-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Recovery Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChartIcon className="h-5 w-5 mr-2 text-blue-600" />
              {t("label.monthly_recovery_trend")}
            </CardTitle>
            <CardDescription>{t("label.recovery_amounts_vs_targets_over_time")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {monthlyData && monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => [`${value.toLocaleString()} UZS`, '']} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="recovered"
                      stackId="1"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.6}
                      name="Recovered"
                    />
                    <Line
                      type="monotone"
                      dataKey="target"
                      stroke="#ef4444"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Target"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  {t("label.no_monthly_data_available")}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recovery Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="h-5 w-5 mr-2 text-green-600" />
              {t("label.recovery_status_distribution")}
            </CardTitle>
            <CardDescription>{t("label.breakdown_of_recovery_outcomes")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {recoveryByStatus && recoveryByStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={recoveryByStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {recoveryByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  {t("label.no_status_data_available")}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Recovery Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2 text-purple-600" />
            {t("label.top_recovery_accounts")}
          </CardTitle>
          <CardDescription>{t("label.highest_value_and_most_successful_account_recoveries")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("label.account")}</TableHead>
                  <TableHead>{t("message.customer")}</TableHead>
                  <TableHead>{t("label.original_amount")}</TableHead>
                  <TableHead>{t("label.recovered_amount")}</TableHead>
                  <TableHead>{t("label.recovery_rate")}</TableHead>
                  <TableHead>{t("label.status")}</TableHead>
                  <TableHead>{t("label.collector")}</TableHead>
                  <TableHead>{t("label.days_to_recover")}</TableHead>
                  <TableHead>{t("label.payment_method")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topAccounts && topAccounts.length > 0 ? (
                  topAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-medium">{account.accountNumber}</TableCell>
                      <TableCell>{account.customerName}</TableCell>
                      <TableCell>{account.originalAmount.toLocaleString()} {t("label.uzs")}</TableCell>
                      <TableCell className="font-semibold text-green-600">
                        {account.recoveredAmount.toLocaleString()} {t("label.uzs")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{account.recoveryRate}%</span>
                          <Progress value={account.recoveryRate} className="w-16 h-2" />
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(account.status)}</TableCell>
                      <TableCell>{account.assignedCollector}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1 text-gray-400" />
                          {account.daysToRecover} {t("label.days")}
                        </div>
                      </TableCell>
                      <TableCell>{account.paymentMethod}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                      {t("label.no_recovery_accounts_found")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
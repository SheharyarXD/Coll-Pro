import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  FileText,
  Calendar,
  Download,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown
} from 'lucide-react';
import * as XLSX from 'xlsx';
import apiClient from "@/lib/api.ts";
import {API_ENDPOINTS} from "@/constants";
import {ApiResponse} from "@/types/api.ts";

interface FinancialMetrics {
  uploadDate: string;
  totalContracts: number;
  totalAmountOfContracts: number;
  totalContractsNA: number;
  totalContractsWithPTP: number;
  totalContractsWithPayments: number;
  totalAmountOfPTP: number;
  totalPayments: number;
  totalAmountOfPayments: number;
  totalPromises?: number; // Staff workload
  effectiveness: number;
  totalClosedContracts: number;
  amountOfClosedContracts: number;
}

export const FinancialSummaryReport: React.FC = () => {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [searchTerm, setSearchTerm] = useState('');

  // Financial data from API - start with empty array
  const [financialData, setFinancialData] = useState<FinancialMetrics[]>([]);

  // Fetch financial data from API
  const fetchFinancialData = async (period: string = 'current') => {
    setIsLoading(true);
    try {
      const response: ApiResponse = await apiClient.get(
        `${API_ENDPOINTS.REPORTS}/financial-summary?period=${period}`
      );

      

      let dataArray: FinancialMetrics[] = [];
      
      if (response.success && response.data) {
 
        
        if (Array.isArray(response.data)) {
          dataArray = response.data;
        }

        
        else if (response.data && typeof response.data === 'object' && 'data' in response.data) {
          if (Array.isArray(response.data.data)) {

            
            dataArray = response.data.data;
          } else if (response.data.data && typeof response.data.data === 'object') {
            
            dataArray = [response.data.data as FinancialMetrics];
          }
        }

        else if (response.data && typeof response.data === 'object') {
          dataArray = [response.data as FinancialMetrics];
        }
        

        setFinancialData(dataArray);
      } else {
        console.warn('API response not successful or no data:', response);
        setFinancialData([]); 
      }
    } catch (error) {
      console.error('Error fetching financial summary:', error);
      setFinancialData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialData(selectedPeriod);
  }, [selectedPeriod]);


  
  
  const currentData: FinancialMetrics | null = Array.isArray(financialData) && financialData.length > 0 ? financialData[0] : null;
  const previousData: FinancialMetrics | null = Array.isArray(financialData) && financialData.length > 1 ? financialData[1] : null;
  



  // Calculate percentage changes
  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const contractsChange = calculateChange(currentData?.totalContracts ?? 0, previousData?.totalContracts ?? 0);
  const paymentsChange = calculateChange(currentData?.totalAmountOfPayments ?? 0, previousData?.totalAmountOfPayments ?? 0);
  const effectivenessChange = calculateChange(currentData?.effectiveness ?? 0, previousData?.effectiveness ?? 0);
  const closedContractsChange = calculateChange(currentData?.totalClosedContracts ?? 0, previousData?.totalClosedContracts ?? 0);

  // Format currency in UZS
  const formatUZS = (amount: number | null | undefined) => {
    const safeAmount = amount ?? 0;
    if (safeAmount >= 1000000000) {
      return `${(safeAmount / 1000000000).toFixed(2)} млрд UZS`;
    } else if (safeAmount >= 1000000) {
      return `${(safeAmount / 1000000).toFixed(2)} млн UZS`;
    }
    return `${safeAmount.toLocaleString()} UZS`;
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleRefresh = async () => {
    await fetchFinancialData(selectedPeriod);
  };

  const exportToCSV = () => {
    // Prepare CSV data
    const headers = [
      'Upload Date',
      'Total Contracts',
      'Contract Amount (UZS)',
      'Contracts N/A',
      'Contracts with PTP',
      'Contracts with Payments',
      'PTP Amount (UZS)',
      'Total Payments',
      'Payment Amount (UZS)',
      'Effectiveness (%)',
      'Closed Contracts',
      'Closed Amount (UZS)'
    ];

    const rows = filteredData.map(item => [
      formatDate(item.uploadDate),
      item.totalContracts,
      item.totalAmountOfContracts,
      item.totalContractsNA,
      item.totalContractsWithPTP,
      item.totalContractsWithPayments,
      item.totalAmountOfPTP,
      item.totalPayments,
      item.totalAmountOfPayments,
      item.effectiveness.toFixed(1),
      item.totalClosedContracts,
      item.amountOfClosedContracts
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `financial_summary_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    // Prepare data for Excel
    const worksheetData = filteredData.map(item => ({
      'Upload Date': formatDate(item.uploadDate),
      'Total Contracts': item.totalContracts,
      'Contract Amount (UZS)': item.totalAmountOfContracts,
      'Contracts N/A': item.totalContractsNA,
      'Contracts with PTP': item.totalContractsWithPTP,
      'Contracts with Payments': item.totalContractsWithPayments,
      'PTP Amount (UZS)': item.totalAmountOfPTP,
      'Total Payments': item.totalPayments,
      'Payment Amount (UZS)': item.totalAmountOfPayments,
      'Effectiveness (%)': item.effectiveness.toFixed(1),
      'Closed Contracts': item.totalClosedContracts,
      'Closed Amount (UZS)': item.amountOfClosedContracts
    }));

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Summary');

    // Set column widths
    const columnWidths = [
      { wch: 15 }, // Upload Date
      { wch: 15 }, // Total Contracts
      { wch: 20 }, // Contract Amount
      { wch: 15 }, // Contracts N/A
      { wch: 18 }, // Contracts with PTP
      { wch: 22 }, // Contracts with Payments
      { wch: 18 }, // PTP Amount
      { wch: 15 }, // Total Payments
      { wch: 20 }, // Payment Amount
      { wch: 18 }, // Effectiveness
      { wch: 17 }, // Closed Contracts
      { wch: 20 }  // Closed Amount
    ];
    worksheet['!cols'] = columnWidths;

    // Generate Excel file and download
    XLSX.writeFile(workbook, `financial_summary_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToPDF = () => {
    // Create a printable version
    window.print();
  };

  // Filter data based on search term
  const filteredData = Array.isArray(financialData) 
    ? financialData.filter(item => 
        formatDate(item.uploadDate).toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                {t("label.financial_summary_report")}
              </CardTitle>
              <CardDescription className="mt-2 text-gray-600">
                {t("label.comprehensive_overview_of_accounts_payments_and_effectivenes")}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0 no-print">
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
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={exportToExcel} className="cursor-pointer">
                    <FileText className="h-4 w-4 mr-2 text-green-600" />
                    {t("label.export_to_excel")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportToCSV} className="cursor-pointer">
                    <FileText className="h-4 w-4 mr-2 text-blue-600" />
                    {t("label.export_to_csv")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportToPDF} className="cursor-pointer">
                    <FileText className="h-4 w-4 mr-2 text-red-600" />
                    {t("label.print_pdf")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Contracts */}
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-700 mb-1">{t("message.total_contracts")}</p>
                <p className="text-3xl font-bold text-blue-800">{(currentData?.totalContracts ?? 0).toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  {contractsChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-600 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-600 mr-1" />
                  )}
                  <span className={`text-sm font-semibold ${contractsChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(contractsChange).toFixed(1)}%
                  </span>
                  <span className="text-xs text-blue-600 ml-2">{t("label.vs_last_period")}</span>
                </div>
              </div>
              <div className="ml-4">
                <div className="p-3 bg-blue-200 rounded-full">
                  <FileText className="h-8 w-8 text-blue-700" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Payments */}
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-green-700 mb-1">{t("label.total_payments")}</p>
                <p className="text-2xl font-bold text-green-800">{formatUZS(currentData?.totalAmountOfPayments ?? 0)}</p>
                <div className="flex items-center mt-2">
                  {paymentsChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-600 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-600 mr-1" />
                  )}
                  <span className={`text-sm font-semibold ${paymentsChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(paymentsChange).toFixed(1)}%
                  </span>
                  <span className="text-xs text-green-600 ml-2">{t("label.vs_last_period")}</span>
                </div>
              </div>
              <div className="ml-4">
                <div className="p-3 bg-green-200 rounded-full">
                  <DollarSign className="h-8 w-8 text-green-700" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Effectiveness */}
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-purple-700 mb-1">{t("label.effectiveness")}</p>
                <p className="text-3xl font-bold text-purple-800">{(currentData?.effectiveness ?? 0).toFixed(1)}%</p>
                <div className="flex items-center mt-2">
                  {effectivenessChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-600 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-600 mr-1" />
                  )}
                  <span className={`text-sm font-semibold ${effectivenessChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(effectivenessChange).toFixed(1)}%
                  </span>
                  <span className="text-xs text-purple-600 ml-2">{t("label.vs_last_period")}</span>
                </div>
              </div>
              <div className="ml-4">
                <div className="p-3 bg-purple-200 rounded-full">
                  <Target className="h-8 w-8 text-purple-700" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Closed Contracts */}
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-orange-700 mb-1">{t("label.closed_contracts")}</p>
                <p className="text-3xl font-bold text-orange-800">{(currentData?.totalClosedContracts ?? 0).toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  {closedContractsChange >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 text-green-600 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-600 mr-1" />
                  )}
                  <span className={`text-sm font-semibold ${closedContractsChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.abs(closedContractsChange).toFixed(1)}%
                  </span>
                  <span className="text-xs text-orange-600 ml-2">{t("label.vs_last_period")}</span>
                </div>
              </div>
              <div className="ml-4">
                <div className="p-3 bg-orange-200 rounded-full">
                  <CheckCircle className="h-8 w-8 text-orange-700" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Clock className="h-5 w-5 mr-2 text-blue-600" />
              {t("label.promise_to_pay_ptp")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.contracts_with_ptp")}</span>
                <span className="font-semibold text-gray-900">{(currentData?.totalContractsWithPTP ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.total_ptp_amount")}</span>
                <span className="font-semibold text-gray-900">{formatUZS(currentData?.totalAmountOfPTP ?? 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.staff_workload_total_promises")}</span>
                <span className="font-semibold text-gray-900">{(currentData?.totalPromises ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.ptp_rate")}</span>
                <Badge variant="secondary">
                  {(currentData?.totalContracts ?? 0) > 0 
                    ? (((currentData?.totalContractsWithPTP ?? 0) / (currentData?.totalContracts ?? 1)) * 100).toFixed(1)
                    : '0.0'}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <DollarSign className="h-5 w-5 mr-2 text-green-600" />
              {t("label.payment_details")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.accounts_with_payments")}</span>
                <span className="font-semibold text-gray-900">{(currentData?.totalContractsWithPayments ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.total_payments_count")}</span>
                <span className="font-semibold text-gray-900">{(currentData?.totalPayments ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.total_payment_amount")}</span>
                <span className="font-semibold text-gray-900">{formatUZS(currentData?.totalAmountOfPayments ?? 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t("label.payment_rate")}</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {(currentData?.totalContracts ?? 0) > 0
                    ? (((currentData?.totalContractsWithPayments ?? 0) / (currentData?.totalContracts ?? 1)) * 100).toFixed(1)
                    : '0.0'}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{t("label.historical_data")}</CardTitle>
          <div className="flex flex-col md:flex-row gap-4 mt-4 no-print">
            <div className="flex-1">
              <Input
                placeholder={t("label.search_by_date")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t("label.select_period")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">{t("label.current_month")}</SelectItem>
                <SelectItem value="last-month">{t("label.last_month")}</SelectItem>
                <SelectItem value="last-quarter">{t("label.last_quarter")}</SelectItem>
                <SelectItem value="all">{t("label.all_time")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("label.upload_date")}</TableHead>
                  <TableHead className="text-right">{t("message.total_contracts")}</TableHead>
                  <TableHead className="text-right">{t("label.contract_amount")}</TableHead>
                  <TableHead className="text-right">{t("label.n_a")}</TableHead>
                  <TableHead className="text-right">{t("label.with_ptp")}</TableHead>
                  <TableHead className="text-right">{t("label.with_payments")}</TableHead>
                  <TableHead className="text-right">{t("label.ptp_amount")}</TableHead>
                  <TableHead className="text-right">{t("label.payments")}</TableHead>
                  <TableHead className="text-right">{t("label.payment_amount")}</TableHead>
                  <TableHead className="text-right">{t("label.effectiveness")}</TableHead>
                  <TableHead className="text-right">{t("label.closed")}</TableHead>
                  <TableHead className="text-right">{t("label.closed_amount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.isArray(filteredData) && filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <TableRow key={index} className="hover:bg-gray-50">
                    <TableCell className="font-medium">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                        {formatDate(item.uploadDate)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{(item?.totalContracts ?? 0).toLocaleString()}</TableCell>
                    <TableCell className="text-right">{formatUZS(item?.totalAmountOfContracts ?? 0)}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        {item?.totalContractsNA ?? 0}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {item?.totalContractsWithPTP ?? 0}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {item?.totalContractsWithPayments ?? 0}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{formatUZS(item?.totalAmountOfPTP ?? 0)}</TableCell>
                    <TableCell className="text-right">{(item?.totalPayments ?? 0).toLocaleString()}</TableCell>
                    <TableCell className="text-right font-semibold text-green-700">
                      {formatUZS(item?.totalAmountOfPayments ?? 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge 
                        variant="secondary" 
                        className={`${
                          (item?.effectiveness ?? 0) >= 85 
                            ? 'bg-green-100 text-green-800' 
                            : (item?.effectiveness ?? 0) >= 70 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {(item?.effectiveness ?? 0).toFixed(1)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                        {item?.totalClosedContracts ?? 0}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-orange-700">
                      {formatUZS(item?.amountOfClosedContracts ?? 0)}
                    </TableCell>
                  </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center py-8 text-gray-500">
                      {t("label.no_financial_data_available")}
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

export default FinancialSummaryReport;
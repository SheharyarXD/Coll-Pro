import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { CollectorPerformanceData, ReportFilters, reportsService } from '@/services/reportsService';
import { Activity, ArrowLeft, BarChart3, Download, Home, RefreshCw, Target, TrendingUp, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const CollectorPerformanceReport: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { agents: collectors } = useApp();
  const [data, setData] = useState<CollectorPerformanceData[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ReportFilters>({});
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const fetchData = async () => {
    
    try {
      setLoading(true);
      setError(null);
      const response = await reportsService.getCollectorPerformance(filters);

      if (response.success && response.data) {
        setData(response.data);
        toast({
          title: t("button.agent_tracker_success"),
          description: t("message.collector_performance_data_loaded_successfully"),
        });
      } else {
        setError(response.error || "Failed to fetch collector performance report.");
        toast({
          title: t("message.error"),
          description: response.error || "Failed to fetch data",
          variant: "destructive",
        });
      }
    } catch (err) {
      const errorMessage = "Failed to fetch collector performance report.";
      setError(errorMessage);
      toast({
        title: t("message.error"),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);


  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-200 text-green-800';
    if (percentage >= 50) return 'bg-yellow-200 text-yellow-800';
    return 'bg-red-200 text-red-800';
  };

  const handleFilterChange = (key: keyof ReportFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value
    }));
  };

  const handleDateRange = (dateRange: string) => {
    let dateFrom: string | undefined = undefined;
    let dateTo: string | undefined = undefined;

    const date = new Date();

    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    if (dateRange === "today") {
      dateFrom = formatDate(date);  // Today
      dateTo = formatDate(date);    // Today
    } else if (dateRange === "last_7_days") {
      const last7Days = new Date(date);
      last7Days.setDate(date.getDate() - 7);
      dateFrom = formatDate(last7Days);  // 7 days ago
      dateTo = formatDate(date);         // Today

    } else if (dateRange === "last_30_days") {
      const last30Days = new Date(date);
      last30Days.setDate(date.getDate() - 30);
      dateFrom = formatDate(last30Days); // 30 days ago
      dateTo = formatDate(date);         // Today

    } else if (dateRange === "this_month") {
      const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      dateFrom = formatDate(firstDayOfMonth); // First day of the current month
      dateTo = formatDate(lastDayOfMonth);   // Last day of the current month

    } else if (dateRange === "last_month") {
      const firstDayLastMonth = new Date(date.getFullYear(), date.getMonth() - 1, 1);
      const lastDayLastMonth = new Date(date.getFullYear(), date.getMonth(), 0);
      dateFrom = formatDate(firstDayLastMonth);  // First day of the last month
      dateTo = formatDate(lastDayLastMonth);    // Last day of the last month
    }
    setFilters(prev => ({
      ...prev,
      dateFrom,
      dateTo,
    }));
  }
  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    
    try {
      setIsExporting(true);
      const response = await reportsService.exportReport('collector-performance', format, filters, data);

      if (response.success && response.data) {
        // In a real app, this would trigger a download
        toast({
          title: t("message.export_started"),
          description: `Your ${format.toUpperCase()} report is being generated and will be downloaded shortly.`,
        });

        // Simulate download
        setTimeout(() => {
          
          toast({
            title: t("message.export_complete"),
            description: `Report exported successfully as ${format.toUpperCase()}`,
          });
        }, 2000);
      } else {
        toast({
          title: t("message.export_failed"),
          description: response.error || "Failed to export report",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: t("message.export_failed"),
        description: t("message.an_error_occurred_while_exporting_the_report"),
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleRefresh = () => {
    fetchData();
  };

  return (
      <div className="space-y-6">
        {/* Navigation Header */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/reports-overview')}
                    className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{t("button.back_to_reports")}</span>
                </Button>
                <div className="border-l h-6 border-gray-300" />
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center space-x-2"
                >
                  <Home className="h-4 w-4" />
                  <span>{t("button.dashboard_title")}</span>
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={loading}
                    className="flex items-center space-x-1"
                >
                  <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
                  <span>{t("button.refresh")}</span>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExport('excel')}
                    disabled={isExporting}
                    className="flex items-center space-x-1"
                >
                  <Download className="h-3 w-3" />
                  <span>{t("button.export")}</span>
                </Button>
                <span className="text-sm text-gray-500 hidden lg:block">{t("label.related")}</span>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/daily-activity')}
                    className="flex items-center space-x-1"
                >
                  <Activity className="h-3 w-3" />
                  <span className="hidden lg:inline">{t("button.daily_activity")}</span>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/team-performance')}
                    className="flex items-center space-x-1"
                >
                  <Users className="h-3 w-3" />
                  <span className="hidden lg:inline">{t("button.team_performance")}</span>
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Main Report Card */}
        <Card>
          <CardHeader>
            <CardTitle>{t('label.collector_performance_report_title')}</CardTitle>
            <CardDescription>{t('label.collector_performance_report_description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t("label.collector")}</label>
                <Select onValueChange={(value) => handleFilterChange('collectorId', value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("label.all_collectors")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_collectors")}</SelectItem>
                    { collectors?.map(collector => (
                        <SelectItem value={collector.id}>{collector.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t("button.date_range")}</label>
                <Select onValueChange={(value) => handleDateRange(value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("label.all_time")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_time")}</SelectItem>
                    <SelectItem value="today">{t("label.today")}</SelectItem>
                    <SelectItem value="last_7_days">{t("label.last_7_days")}</SelectItem>
                    <SelectItem value="last_30_days">{t("label.last_30_days")}</SelectItem>
                    <SelectItem value="this_month">{t("label.this_month")}</SelectItem>
                    <SelectItem value="last_month">{t("label.last_month")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">{t("label.performance_level")}</label>
                <Select onValueChange={(value) => handleFilterChange('status', value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("label.all_levels")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_levels")}</SelectItem>
                    <SelectItem value="high">{t("label.high_performers_80")}</SelectItem>
                    <SelectItem value="medium">{t("label.medium_performers_50_79")}</SelectItem>
                    <SelectItem value="low">{t("label.low_performers_andlt_50")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      {t("button.common_loading")}
                    </>
                ) : (
                    'Generate Report'
                )}
              </Button>
            </div>

            {loading && (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                  <span>{t("label.loading_collector_performance_report")}</span>
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-red-600 font-medium">{t("label.error_loading_report")}</p>
                  <p className="text-red-500 text-sm">{error}</p>
                  <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRefresh}
                      className="mt-2"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {t("button.label_try_again")}
                  </Button>
                </div>
            )}

            {data && data.length > 0 && (
                <div className="space-y-4">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-blue-600">{t("label.total_collectors")}</p>
                            <p className="text-2xl font-bold text-blue-800">{data.length}</p>
                          </div>
                          <Users className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-600">{t("label.total_recovered")}</p>
                            <p className="text-2xl font-bold text-green-800">
                              {data.reduce((sum, collector) => sum + Number(collector.totalRecovered), 0).toLocaleString()} {t("label.uzs")}
                            </p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-purple-50 border-purple-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-purple-600">{t("label.avg_recovery_rate")}</p>
                            <p className="text-2xl font-bold text-purple-800">
                              {(data.reduce((sum, collector) => sum + collector.recoveredPercentage, 0) / data.length).toFixed(1)}%
                            </p>
                          </div>
                          <Target className="h-8 w-8 text-purple-600" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-orange-50 border-orange-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-orange-600">{t("label.total_calls")}</p>
                            <p className="text-2xl font-bold text-orange-800">
                              {data.reduce((sum, collector) => sum + collector.callsMade, 0).toLocaleString()}
                            </p>
                          </div>
                          <Activity className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Data Table */}
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="font-semibold">{t("label.collector_name")}</TableHead>
                          <TableHead className="font-semibold">{t("label.assigned_accounts")}</TableHead>
                          <TableHead className="font-semibold">{t("label.recovered_amount")}</TableHead>
                          <TableHead className="font-semibold">{t("message.recovery_rate_q6jaet")}</TableHead>
                          <TableHead className="font-semibold">{t("label.calls_made")}</TableHead>
                          <TableHead className="font-semibold">{t("label.ptp_success_rate")}</TableHead>
                          <TableHead className="font-semibold">{t("label.avg_days")}</TableHead>
                          <TableHead className="hidden lg:table-cell font-semibold">{t("label.field_visits")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.map((collector, index) => (
                            <TableRow key={index} className="hover:bg-gray-50">
                              <TableCell className="font-medium">{collector.collectorName}</TableCell>
                              <TableCell>{collector.assignedAccounts}</TableCell>
                              <TableCell className="font-semibold text-green-600">{collector.recoveredAmount}</TableCell>
                              <TableCell>
                                <Badge className={`${getPercentageColor(collector.recoveredPercentage)} border-0`}>
                                  {collector.recoveredPercentage.toFixed(1)}%
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <span className="font-medium">{collector.callsMade}</span>
                                  <span className="text-xs text-gray-500">
                            {collector.successfulCalls} {t("label.successful")}
                          </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge className={`${getPercentageColor(collector.ptpSuccessRate)} border-0`}>
                                  {collector.ptpSuccessRate}%
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <span className="font-medium">{collector.avgDaysToCollect}</span>
                                <span className="text-xs text-gray-500 block">{t("label.days")}</span>
                              </TableCell>
                              <TableCell className="hidden lg:table-cell">
                                <span className="text-sm">{collector.fieldVisitOutcomes}</span>
                              </TableCell>
                            </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
            )}

            {data && data.length === 0 && (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">{t("label.no_data_available")}</p>
                  <p className="text-gray-400 text-sm">{t("label.try_adjusting_your_filters_or_refresh_the_data")}</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
  );
};

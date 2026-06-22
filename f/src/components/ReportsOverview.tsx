import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import React, { useEffect, useMemo, useRef, useState } from 'react';
// import { CollectorPerformanceReport } from './CollectorPerformanceReport';
// import { DailyActivityReport } from './DailyActivityReport';
import { UzbekistanMap } from './UzbekistanMap';
// import { CreditAnalyticsDashboard } from './CreditAnalyticsDashboard';
import { Client } from "@/Interfaces/Client.interface.ts";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext.tsx";
import apiClient from "@/lib/api.ts";
import { ApiResponse } from "@/types/api.ts";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart,
  ChevronDown,
  DollarSign,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Loader2,
  MapPin,
  Phone,
  PieChart,
  RefreshCw,
  Search,
  Shield,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// Charts removed for stability - using placeholder visualizations

export const ReportsOverview: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { clients: availableClients } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [selectedClients, setSelectedClients] = useState<number[]>([]);
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [showMapView, setShowMapView] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Client metrics multiplier for filtering
  const getClientMetricsMultiplier = () => {
    if (selectedClients.length === 0) return 1;
    return selectedClients.length / availableClients.length;
  };

  // Real-time metrics state
  const [realTimeMetrics, setRealTimeMetrics] = useState({
    totalCollections: 0,  
    dailyTarget: 0,  
    activeCollectors: 0,  
    callsToday: 0, 
    recoveryRate: 0 
  });

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsInitialLoading(true);
      try {
        await Promise.all([getOverview(), getKpiData()]);
      } finally {
        setIsInitialLoading(false);
      }
    };
    fetchInitialData();
  },[]);

  // Refresh data when selected clients change
  useEffect(() => {
    if (availableClients.length > 0 && !isInitialLoading) {
      setIsLoading(true);
      Promise.all([getOverview(), getKpiData()]).finally(() => {
        setIsLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClients]);

  const getKpiData = async (): Promise<void> => {
    try {
      const clientIdsParam = selectedClients.length > 0 
        ? `?clientIds=${selectedClients.join(',')}` 
        : '';
      const response: ApiResponse = await apiClient.get(`${API_ENDPOINTS.REPORTS}/kpi${clientIdsParam}`);
      if (response.success && response.data) {
        // Ensure data is an array
       //const kpiArray = Array.isArray(response.data) ? response.data : [];
       const kpiArray = Array.isArray(response.data.data) ? response.data.data : [];
        setKpiData(kpiArray);
      } 
    } catch (error) {
      console.error('Error fetching KPI data:', error);
      // Keep default KPI data on error
    }
  };

  const getOverview = async (): Promise<void> => {
    try {
      const clientIdsParam = selectedClients.length > 0 
        ? `?clientIds=${selectedClients.join(',')}` 
        : '';
      const response: ApiResponse = await apiClient.get(`${API_ENDPOINTS.REPORTS}/overview${clientIdsParam}`);
      if (response.success && response.data){
        setRealTimeMetrics((prev) => ({...prev, ...response.data}));
        if (response.data.kpiData && Array.isArray(response.data.kpiData)) {
          setKpiData(response.data.kpiData);
        }
      }
    } catch (error) {
      console.error('Error fetching overview:', error);
      // Keep default KPI data on error
    }
  }


  const defaultKpiData = useMemo(() => [
    { name: t("label.collection_rate"), value: 78, target: 80, color: '#8884d8' },
    { name: t("label.contact_rate"), value: 85, target: 75, color: '#82ca9d' },
    { name: t("label.promise_rate"), value: 65, target: 70, color: '#ffc658' },
    { name: t("label.resolution_rate"), value: 92, target: 85, color: '#ff7300' }
  ], [t]);

  const [kpiData, setKpiData] = useState(defaultKpiData);

  // Update KPI data names when language changes (if still using default structure)
  useEffect(() => {
    // Check if current kpiData matches default structure (same length and values/targets)
    if (kpiData.length === defaultKpiData.length) {
      const matchesDefault = kpiData.every((kpi, index) => 
        kpi.value === defaultKpiData[index].value && 
        kpi.target === defaultKpiData[index].target &&
        kpi.color === defaultKpiData[index].color
      );
      if (matchesDefault) {
        // Update names with new translations
        setKpiData(defaultKpiData);
      }
    }
  }, [defaultKpiData, kpiData.length]);

  // Simplified report categories - keeping only essential reports
  const reportCategories = {
    financial: {
      title: t("message.financial"),
      color: 'bg-green-50 border-green-200',
      icon: DollarSign,
      reports: [
        {
          title: t("message.financial_summary"),
          description: t("message.financial_summary_desc"),
          icon: FileText,
          path: '/financial-summary',
          color: 'bg-green-100 text-green-800',
          iconColor: 'text-green-600',
          lastUpdated: t("label.just_now")
        },
        {
          title: t("button.payment_history"),
          description: t("message.payment_history_desc"),
          icon: DollarSign,
          path: '/payment-history',
          color: 'bg-green-100 text-green-800',
          iconColor: 'text-green-600',
          lastUpdated: t("label.min_ago").replace("{min}", "2")
        },
        {
          title: t("message.recovery_summary_report"),
          description: t("message.recovery_summary_desc"),
          icon: Target,
          path: '/recovery-summary',
          color: 'bg-emerald-100 text-emerald-800',
          iconColor: 'text-emerald-600',
          lastUpdated: t("label.min_ago").replace("{min}", "5")
        },
        {
          title: t("message.revenue_analytics"),
          description: t("message.revenue_analytics_desc"),
          icon: TrendingUp,
          path: '/revenue-analytics',
          color: 'bg-green-100 text-green-800',
          iconColor: 'text-green-600',
          lastUpdated: t("label.min_ago").replace("{min}", "15")
        },
        {
          title: t("message.credit_analytics_dashboard"),
          description: t("message.credit_analytics_desc"),
          icon: BarChart,
          path: '/credit-analytics',
          color: 'bg-blue-100 text-blue-800',
          iconColor: 'text-blue-600',
          lastUpdated: t("label.just_now")
        }
      ]
    },
    operational: {
      title: t("message.operational"),
      color: 'bg-primary/5 border-primary/200',
      icon: BarChart,
      reports: [
        {
          title: t("message.collector_performance"),
          description: t("message.collector_performance_desc"),
          icon: BarChart,
          path: '/collector-performance',
          color: 'bg-primary/10 text-primary/800',
          iconColor: 'text-primary',
          lastUpdated: t("label.min_ago").replace("{min}", "1")
        },
        {
          title: t("button.daily_activity"),
          description: t("message.daily_activity_desc"),
          icon: Activity,
          path: '/daily-activity',
          color: 'bg-indigo-100 text-indigo-800',
          iconColor: 'text-indigo-600',
          lastUpdated: t("label.min_ago").replace("{min}", "3")
        },
        {
          title: t("button.team_performance"),
          description: t("message.team_performance_desc"),
          icon: Users,
          path: '/team-performance',
          color: 'bg-primary/10 text-primary/800',
          iconColor: 'text-primary',
          lastUpdated: t("label.min_ago").replace("{min}", "12")
        },
        {
          title: t("message.grade_report"),
          description: t("message.grade_report_desc"),
          icon: GraduationCap,
          path: '/grade-report',
          color: 'bg-purple-100 text-purple-800',
          iconColor: 'text-purple-600',
          lastUpdated: t("label.min_ago").replace("{min}", "5")
        },
        {
          title: t("message.calls_grade"),
          description: t("message.calls_grade_desc"),
          icon: Phone,
          path: '/calls-grade',
          color: 'bg-cyan-100 text-cyan-800',
          iconColor: 'text-cyan-600',
          lastUpdated: t("label.min_ago").replace("{min}", "2")
        },
        {
          title: t("message.kpi_page"),
          description: t("message.kpi_page_desc"),
          icon: Layers,
          path: '/data-operator-bucket',
          color: 'bg-teal-100 text-teal-800',
          iconColor: 'text-teal-600',
          lastUpdated: t("label.just_now")
        }
      ]
    },
    customer: {
      title: t("message.customer"),
      color: 'bg-purple-50 border-purple-200',
      icon: Users,
      reports: [
        {
          title: t("message.customer_records"),
          description: t("message.comprehensive_customer_records_with_contact_history_and_paym"),
          icon: FileText,
          path: '/customer-records',
          color: 'bg-purple-100 text-purple-800',
          iconColor: 'text-purple-600',
          lastUpdated: t("label.just_now")
        },
        {
          title: t("message.promise_to_pay"),
          description: t("message.promise_to_pay_desc"),
          icon: TrendingUp,
          path: '/promise-to-pay',
          color: 'bg-purple-100 text-purple-800',
          iconColor: 'text-purple-600',
          lastUpdated: t("label.min_ago").replace("{min}", "4")
        },
        {
          title: t("message.customer_behavior_report"),
          description: t("message.customer_behavior_desc"),
          icon: PieChart,
          path: '/customer-behavior',
          color: 'bg-violet-100 text-violet-800',
          iconColor: 'text-violet-600',
          lastUpdated: t("label.min_ago").replace("{min}", "8")
        }
      ]
    },
    compliance: {
      title: t("message.compliance"),
      color: 'bg-orange-50 border-orange-200',
      icon: Shield,
      reports: [
        {
          title: t("message.legal_report"),
          description: t("message.legal_report_desc"),
          icon: Shield,
          path: '/legal-report',
          color: 'bg-orange-100 text-orange-800',
          iconColor: 'text-orange-600',
          lastUpdated: t("label.min_ago").replace("{min}", "6")
        }
      ]
    }
  };



  // Get all reports for search
  const allReports = Object.values(reportCategories).flatMap(category =>
      category.reports.map(report => ({ ...report, category: category.title }))
  );

  // Simple filtering logic
  const filteredReports = allReports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' ||
        report.category.toLowerCase().includes(selectedCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const handleCardClick = (path: string) => {
    navigate(path);
  };

  const handleRefreshMetrics = async () => {
    setIsLoading(true);
    try {
      await getOverview();
      await getKpiData();
    } catch (error) {
      console.error('Error refreshing metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClientToggle = (clientId: number) => {
    setSelectedClients(prev =>
        prev.includes(clientId)
            ? prev.filter(id => id !== clientId)
            : [...prev, clientId]
    );
  };

  const handleClearClients = () => {
    setSelectedClients([]);
  };

  const handleSelectAllClients = () => {
    setSelectedClients(availableClients.map(c => c.id));
  };

  // Simple metrics calculations
  const clientMultiplier = getClientMetricsMultiplier();
  const filteredTotalCollections = Math.round(realTimeMetrics.totalCollections * clientMultiplier);
  const filteredActiveCollectors = Math.round(realTimeMetrics.activeCollectors * clientMultiplier);
  const filteredCallsToday = Math.round(realTimeMetrics.callsToday * clientMultiplier);
  const filteredDailyTarget = Math.round(realTimeMetrics.dailyTarget * clientMultiplier);

  const targetProgress = Math.round((filteredTotalCollections / filteredDailyTarget) * 100);
  const avgCallsPerCollector = filteredActiveCollectors > 0 ? Math.round(filteredCallsToday / filteredActiveCollectors) : 0;

  // Format currency in UZS
  const formatUZS = (amount: number) => {
    if (amount >= 1000000000) {
      return `${(amount / 1000000000).toFixed(1)} млрд UZS`;
    } else if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)} млн UZS`;
    }
    return `${amount.toLocaleString()} UZS`;
  };

  if (showMapView) {
    return (
      <div className="space-y-6 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-screen p-6 rounded-xl">
        <Card className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-xl border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-2xl">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-cyan-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
                  {t("label.reports_map_title")}
                </CardTitle>
                <CardDescription className="mt-2 text-cyan-200/70 hover:text-cyan-200 transition-colors duration-300">
                  {t("label.reports_map_description")}
                </CardDescription>
              </div>
              <Button
                variant="default"
                size="sm"
                onClick={() => setShowMapView(false)}
                className="mt-4 md:mt-0 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-lg"
              >
                <X className="h-4 w-4 mr-2" />
                {t("button.back_to_reports")}
              </Button>
            </div>
          </CardHeader>
        </Card>

        <div className="bg-gradient-to-br from-slate-800/50 via-slate-700/30 to-slate-800/50 backdrop-blur-xl border border-white/10 rounded-lg p-6">
          <UzbekistanMap />
        </div>
      </div>
    );
  }

  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="text-cyan-200">{t("button.common_loading")}</p>
        </div>
      </div>
    );
  }

  return (
      <div className="space-y-6 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 min-h-screen p-6 rounded-xl">
        {/* Simplified Header */}
        <Card className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-xl border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-2xl">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-cyan-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
                  {t("label.reports_and_analytics")}
                </CardTitle>
                <CardDescription className="mt-2 text-cyan-200/70 hover:text-cyan-200 transition-colors duration-300">
                  {t("label.reports_header_description")}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-3 mt-4 md:mt-0">
                <Button
                variant="outline"
                size="sm"
                onClick={() => setShowMapView(!showMapView)}
                className="bg-teal-500/20 border border-teal-400/50 text-teal-300 hover:bg-teal-500/30 hover:border-teal-300 hover:scale-110 hover:shadow-lg hover:shadow-teal-500/50 active:scale-95 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-teal-400 focus:ring-offset-1"
              >
                <MapPin className="h-4 w-4 mr-2 transition-transform duration-300" />
                {t("button.view_map")}
              </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefreshMetrics}
                    disabled={isLoading}
                    className="bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 hover:bg-cyan-500/30 hover:border-cyan-300 hover:scale-110 hover:shadow-lg hover:shadow-cyan-500/50 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 ease-in-out focus:ring-2 focus:ring-cyan-400 focus:ring-offset-1"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 transition-transform duration-300 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
                  {t("button.refresh")}
                </Button>
                <Button
                    variant="default"
                    size="sm"
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-lg shadow-cyan-500/50 hover:scale-110 hover:shadow-xl hover:shadow-cyan-400/70 active:scale-95 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-cyan-400 focus:ring-offset-1 transform"
                >
                  <Download className="h-4 w-4 mr-2 transition-transform duration-300 group-hover:translate-y-1" />
                  {t("button.export")}
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Enhanced Key Metrics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-emerald-500/20 to-green-600/20 border border-emerald-400/50 backdrop-blur-xl hover:bg-emerald-500/30 hover:border-emerald-300 hover:shadow-2xl hover:shadow-emerald-500/50 hover:scale-105 hover:-translate-y-1 cursor-pointer transition-all duration-300 ease-in-out group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-emerald-300 mb-1">{t("label.total_collections")} {selectedClients.length > 0 && `(${selectedClients.length} ${t("label.reports_metrics_clients")})`}</p>
                  <p className="text-3xl font-bold text-emerald-100">
                    {formatUZS(filteredTotalCollections)}
                  </p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-emerald-300">{t("label.progress")}</span>
                      <span className="font-semibold text-emerald-200">{targetProgress}%</span>
                    </div>
                    <Progress value={Math.min(targetProgress, 100)} className="h-2 bg-emerald-900/50" />
                    <p className="text-xs text-emerald-300 mt-1">
                      {t("label.target")}: {formatUZS(filteredDailyTarget)}
                    </p>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="p-3 bg-emerald-500/30 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-emerald-500/50 group-hover:shadow-lg group-hover:shadow-emerald-500/50">
                    <DollarSign className="h-8 w-8 text-emerald-300 transition-all duration-300" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-400/50 backdrop-blur-xl hover:bg-cyan-500/30 hover:border-cyan-300 hover:shadow-2xl hover:shadow-cyan-500/50 hover:scale-105 hover:-translate-y-1 cursor-pointer transition-all duration-300 ease-in-out group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-cyan-300 mb-1">{t("label.active_collectors")} {selectedClients.length > 0 && `(${selectedClients.length} ${t("label.reports_metrics_clients")})`}</p>
                  <p className="text-3xl font-bold text-cyan-100">{filteredActiveCollectors}</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-cyan-300">{t("label.efficiency")}</span>
                      <span className="font-semibold text-cyan-200">92%</span>
                    </div>
                    <Progress value={92} className="h-2 bg-cyan-900/50" />
                    <p className="text-xs text-cyan-300 mt-1">
                      {avgCallsPerCollector} {t("label.avg_calls_each")}
                    </p>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="p-3 bg-cyan-500/30 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-cyan-500/50 group-hover:shadow-lg group-hover:shadow-cyan-500/50">
                    <Users className="h-8 w-8 text-cyan-300 transition-all duration-300" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-400/50 backdrop-blur-xl hover:bg-amber-500/30 hover:border-amber-300 hover:shadow-2xl hover:shadow-amber-500/50 hover:scale-105 hover:-translate-y-1 cursor-pointer transition-all duration-300 ease-in-out group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-300 mb-1">{t("label.calls_today")} {selectedClients.length > 0 && `(${selectedClients.length} ${t("label.reports_metrics_clients")})`}</p>
                  <p className="text-3xl font-bold text-amber-100">{filteredCallsToday}</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-amber-300">{t("label.vs_yesterday")}</span>
                      <span className="font-semibold text-amber-200 flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1 transition-all duration-300 group-hover:translate-y-0.5 group-hover:translate-x-0.5" />
                      +8.3%
                    </span>
                    </div>
                    <Progress value={Math.min(Math.round((filteredCallsToday / Math.max(1, filteredDailyTarget / 8)) * 100), 100)} className="h-2 bg-amber-900/50" />
                    <p className="text-xs text-amber-300 mt-1">
                      {t("label.target")}: {Math.round(1500 * clientMultiplier)} {t("label.calls")}
                    </p>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="p-3 bg-amber-500/30 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-amber-500/50 group-hover:shadow-lg group-hover:shadow-amber-500/50">
                    <Phone className="h-8 w-8 text-amber-300 transition-all duration-300" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-500/20 to-purple-600/20 border border-violet-400/50 backdrop-blur-xl hover:bg-violet-500/30 hover:border-violet-300 hover:shadow-2xl hover:shadow-violet-500/50 hover:scale-105 hover:-translate-y-1 cursor-pointer transition-all duration-300 ease-in-out group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-violet-300 mb-1">{t("message.recovery_rate_q6jaet")} {selectedClients.length > 0 && `(${selectedClients.length} ${t("label.reports_metrics_clients")})`}</p>
                  <p className="text-3xl font-bold text-violet-100">{realTimeMetrics.recoveryRate}%</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-violet-300">{t("button.performance")}</span>
                      <span className="font-semibold text-violet-200">{t("label.above_target")}</span>
                    </div>
                    <Progress value={Math.min(realTimeMetrics.recoveryRate, 100)} className="h-2 bg-violet-900/50" />
                    <p className="text-xs text-violet-300 mt-1">
                      {t("label.target")}: 65%
                    </p>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="p-3 bg-violet-500/30 rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-violet-500/50 group-hover:shadow-lg group-hover:shadow-violet-500/50">
                    <Target className="h-8 w-8 text-violet-300 transition-all duration-300" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>



        {/* Simple Search and Filter */}
        <Card className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-xl border border-white/20 hover:bg-white/15 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 group">
          <CardContent className="p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-400/60 h-4 w-4 transition-all duration-300 group-focus-within:text-cyan-300" />
                <Input
                    placeholder={t("label.reports_search_placeholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white/10 border border-cyan-400/30 text-cyan-100 placeholder:text-cyan-400/50 focus:bg-white/20 focus:border-cyan-300 focus:scale-105 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-cyan-400"
                />
              </div>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48 bg-white/10 border border-cyan-400/30 text-cyan-200 hover:bg-white/20 hover:border-cyan-300 hover:scale-105 hover:shadow-md active:scale-95 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-cyan-400">
                  <SelectValue placeholder={t("label.all_categories")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("label.all_categories")}</SelectItem>
                  <SelectItem value="financial">{t("message.financial")}</SelectItem>
                  <SelectItem value="operational">{t("message.operational")}</SelectItem>
                  <SelectItem value="customer">{t("message.customer")}</SelectItem>
                  <SelectItem value="compliance">{t("message.compliance")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Multi-select Client Filter */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <label className="text-sm font-semibold text-cyan-300">{t("label.by_client")}</label>
                {selectedClients.length > 0 && (
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleClearClients}
                        className="h-6 px-2 text-xs text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all duration-300"
                    >
                      {t("button.clear_all")}
                    </Button>
                )}
                {selectedClients.length < availableClients.length && (
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleSelectAllClients}
                        className="h-6 px-2 text-xs text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 transition-all duration-300"
                    >
                      {t("button.select_all")}
                    </Button>
                )}
              </div>

              <div className="relative">
                <button
                    onClick={() => setShowClientDropdown(!showClientDropdown)}
                    className="w-full flex items-center justify-between px-4 py-2 border border-cyan-400/30 rounded-lg bg-white/10 backdrop-blur-sm text-cyan-200 hover:bg-white/20 hover:border-cyan-300 focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all duration-300"
                >
                <span className="text-sm">
                  {selectedClients.length === 0
                      ? t("button.select_clients_h58qvq")
                      : selectedClients.length === availableClients.length
                          ? t("button.all_clients_selected")
                          : `${selectedClients.length} ${t("button.clients_selected")}`}
                </span>
                  <ChevronDown
                      className={`h-4 w-4 text-cyan-300 transition-transform duration-300 ${showClientDropdown ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Dropdown Menu */}
                {showClientDropdown && (
                    <div className="mt-2 bg-slate-800/95 border border-cyan-400/50 backdrop-blur-xl rounded-lg shadow-2xl shadow-cyan-500/30">
                      <div className="p-2 space-y-2 max-h-64 overflow-y-auto">
                        {availableClients.map((client) => (
                            <div
                                key={client.id}
                                className="flex items-center gap-3 p-2 rounded hover:bg-cyan-500/20 cursor-pointer transition-all duration-300"
                                onClick={() => handleClientToggle(client.id)}
                            >
                              <Checkbox
                                  checked={selectedClients.includes(client.id)}
                                  onChange={() => {}}
                                  className="transition-all duration-300"
                              />
                              <div className="flex-1">
                                <p className="text-sm font-medium text-cyan-200">{client.clientName}</p>
                                <p className="text-xs text-cyan-400/60">{client.clientCode}</p>
                              </div>
                              {selectedClients.includes(client.id) && (
                                  <Badge variant="secondary" className="text-xs bg-cyan-500/30 text-cyan-200 border border-cyan-400/50">
                                    {t("label.selected")}
                                  </Badge>
                              )}
                            </div>
                        ))}
                      </div>
                    </div>
                )}
              </div>

              {/* Selected Clients Tags */}
              {selectedClients.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedClients.map((clientId) => {
                      const client = availableClients.find(c => c.id === clientId);
                      return (
                          client && (
                              <Badge
                                  key={clientId}
                                  className="flex items-center gap-2 bg-cyan-500/30 text-cyan-200 border border-cyan-400/50 hover:bg-cyan-500/40 transition-all duration-300"
                              >
                                {client.clientName}
                                <X
                                    className="h-3 w-3 cursor-pointer hover:scale-125 transition-transform duration-300"
                                    onClick={() => handleClientToggle(clientId)}
                                />
                              </Badge>
                          )
                      );
                    })}
                  </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Analytics Dashboard with Charts */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-r from-cyan-500/20 via-blue-600/20 to-teal-600/20 border border-cyan-400/50 backdrop-blur-xl hover:bg-cyan-500/30 hover:border-cyan-300 hover:shadow-2xl hover:shadow-cyan-500/50 transition-all duration-300 ease-in-out group">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-3 bg-gradient-to-br from-cyan-500/30 to-blue-600/30 rounded-lg mr-3 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-cyan-500/50">
                    <BarChart className="h-6 w-6 text-cyan-300 transition-all duration-300 group-hover:rotate-12" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent transition-all duration-300 group-hover:scale-105 origin-left">
                      {t("label.reports_analytics_title")}
                    </CardTitle>
                    <CardDescription className="mt-1 text-cyan-300/70 transition-all duration-300 group-hover:text-cyan-200">
                      {t("label.reports_analytics_description")}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse transition-all duration-300" />
                  <span className="text-xs font-medium text-emerald-300 transition-all duration-300 group-hover:text-emerald-200">{t("label.live")}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="h-1 w-full bg-gradient-to-r from-cyan-400/50 via-blue-400/50 to-teal-400/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </CardContent>
          </Card>

          {/* KPI Performance Indicators */}
          <Card className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-xl border border-white/20 hover:bg-white/15 hover:border-cyan-300 hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-300 group">
            <CardHeader>
              <CardTitle className="text-lg flex items-center text-cyan-200 transition-all duration-300">
                <Target className="h-5 w-5 mr-2 text-cyan-400 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12" />
                {t("label.reports_kpi_title")}
              </CardTitle>
              <CardDescription className="text-cyan-300/70">{t("label.reports_kpi_description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.isArray(kpiData) && kpiData.length > 0 ? kpiData.map((kpi, index) => (
                    <div key={index} className="text-center p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-300 ease-in-out group cursor-pointer border border-white/10 hover:border-cyan-400/30">
                      <div className="mb-4 transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1">
                        <div className="w-24 h-24 mx-auto rounded-full border-8 flex items-center justify-center shadow-md transition-all duration-300 group-hover:shadow-xl group-hover:shadow-cyan-500/30" style={{ borderColor: kpi.color }}>
                          <span className="text-2xl font-bold text-cyan-100 transition-all duration-300">{kpi.value}%</span>
                        </div>
                      </div>
                      <h3 className="font-semibold text-cyan-200 mb-2 transition-all duration-300 group-hover:text-cyan-100 group-hover:scale-105">{kpi.name}</h3>
                      <div className="flex items-center justify-center space-x-2 transition-all duration-300">
                        <span className="text-sm text-cyan-300 transition-colors duration-300 group-hover:text-cyan-100 group-hover:font-medium">{t("label.target")}: {kpi.target}%</span>
                        {kpi.value >= kpi.target ? (
                            <ArrowUpRight className="h-4 w-4 text-emerald-400 transition-all duration-300 group-hover:scale-150 group-hover:translate-y-0.5" />
                        ) : (
                            <ArrowDownRight className="h-4 w-4 text-red-400 transition-all duration-300 group-hover:scale-150 group-hover:-translate-y-0.5" />
                        )}
                      </div>
                      <div className="mt-3">
                        <Progress
                            value={(kpi.value / kpi.target) * 100}
                            className="h-2 transition-all duration-300 group-hover:h-3 bg-cyan-900/30"
                        />
                      </div>
                    </div>
                )) : (
                  <div className="col-span-4 text-center py-8 text-cyan-300/70">
                    {t("label.no_data")}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reports by Category */}
        <div className="space-y-8">
          {/* Show filtered results if searching */}
          {searchTerm && (
              <Card className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-xl border border-white/20 hover:bg-white/15 transition-all duration-300">
                <CardHeader>
                  <CardTitle className="text-cyan-200">{t("label.search_results")} ({filteredReports.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredReports.map((report, index) => {
                      const Icon = report.icon;
                      return (
                          <Card
                              key={index}
                              className="cursor-pointer bg-white/5 border border-white/10 hover:bg-white/15 hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-300 ease-in-out hover:scale-105 hover:-translate-y-1 group"
                              onClick={() => handleCardClick(report.path)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between mb-4">
                                <div className="p-3 rounded-lg bg-white/10 group-hover:bg-white/20 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-cyan-500/30">
                                  <Icon className="h-6 w-6 text-cyan-300 transition-transform duration-300 group-hover:scale-110" />
                                </div>
                              </div>
                              <h3 className="font-semibold text-lg text-cyan-100 mb-2 group-hover:text-cyan-50">{report.title}</h3>
                              <p className="text-sm text-cyan-300/70 mb-4 group-hover:text-cyan-200">{report.description}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-cyan-400/50">{report.lastUpdated}</span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:scale-125 hover:bg-cyan-500/20 hover:text-cyan-300 active:scale-95 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-cyan-400 focus:ring-offset-1 relative group"
                                >
                                  <Download className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
                                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-cyan-200 text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">{t("button.call_log_actions_download_button")}</span>
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
          )}

          {/* Show all categories when not searching */}
          {!searchTerm && Object.entries(reportCategories).map(([key, category]) => (
              <Card key={key} className="bg-white/10 dark:bg-slate-800/50 backdrop-blur-xl border border-white/20 hover:bg-white/15 transition-all duration-300 group">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="p-2 bg-white/10 group-hover:bg-white/20 rounded-lg mr-4 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-cyan-500/30">
                        <category.icon className="h-8 w-8 text-cyan-300" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent group-hover:scale-105 transition-all duration-300 origin-left">{category.title}</CardTitle>
                        <CardDescription className="text-cyan-300/70 group-hover:text-cyan-200">{category.reports.length} {t("label.reports_available")}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {category.reports.map((report, index) => {
                      const Icon = report.icon;
                      return (
                          <Card
                              key={index}
                              className="cursor-pointer bg-white/5 border border-white/10 hover:bg-white/15 hover:border-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-300 ease-in-out hover:scale-105 hover:-translate-y-1 group"
                              onClick={() => handleCardClick(report.path)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-start justify-between mb-4">
                                <div className="p-3 rounded-lg bg-white/10 group-hover:bg-white/20 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-cyan-500/30">
                                  <Icon className="h-6 w-6 text-cyan-300 transition-transform duration-300 group-hover:scale-110" />
                                </div>
                              </div>
                              <h3 className="font-semibold text-lg text-cyan-100 mb-2 group-hover:text-cyan-50">{report.title}</h3>
                              <p className="text-sm text-cyan-300/70 mb-4 group-hover:text-cyan-200">{report.description}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-cyan-400/50">{report.lastUpdated}</span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:scale-125 hover:bg-cyan-500/20 hover:text-cyan-300 active:scale-95 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-cyan-400 focus:ring-offset-1 relative group"
                                >
                                  <Download className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1" />
                                  <span className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-cyan-200 text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">{t("button.call_log_actions_download_button")}</span>
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
          ))}
        </div>
      </div>
  );
};


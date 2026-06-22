import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Home, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Download,
  RefreshCw,
  Target,
  BarChart3
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { ApiResponse } from '@/types/api';
import apiClient from '@/lib/api';
import { API_ENDPOINTS } from '@/constants';

interface RevenueData {
  month: string;
  revenue: number;
  target: number;
  collections: number;
  recoveryRate: number;
}

interface RevenueMetrics {
  totalRevenue: number;
  monthlyGrowth: number;
  averageRecovery: number;
  targetAchievement: number;
  topPerformingMonth: string;
  totalCollections: number;
}

const RevenueAnalytics: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState<RevenueData[]>([]);
  const [metrics, setMetrics] = useState<RevenueMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('12months');
  const [selectedMetric, setSelectedMetric] = useState<string>('revenue');

  // Mock data
  const mockRevenueData: RevenueData[] = [
    { month: 'Jan', revenue: 125000, target: 120000, collections: 450, recoveryRate: 78 },
    { month: 'Feb', revenue: 132000, target: 125000, collections: 480, recoveryRate: 82 },
    { month: 'Mar', revenue: 118000, target: 130000, collections: 420, recoveryRate: 75 },
    { month: 'Apr', revenue: 145000, target: 135000, collections: 520, recoveryRate: 85 },
    { month: 'May', revenue: 158000, target: 140000, collections: 580, recoveryRate: 88 },
    { month: 'Jun', revenue: 142000, target: 145000, collections: 510, recoveryRate: 80 },
    { month: 'Jul', revenue: 165000, target: 150000, collections: 620, recoveryRate: 92 },
    { month: 'Aug', revenue: 178000, target: 155000, collections: 680, recoveryRate: 95 },
    { month: 'Sep', revenue: 155000, target: 160000, collections: 590, recoveryRate: 87 },
    { month: 'Oct', revenue: 172000, target: 165000, collections: 650, recoveryRate: 90 },
    { month: 'Nov', revenue: 185000, target: 170000, collections: 720, recoveryRate: 94 },
    { month: 'Dec', revenue: 195000, target: 175000, collections: 780, recoveryRate: 96 }
  ];

  const mockMetrics: RevenueMetrics = {
    totalRevenue: 1970000,
    monthlyGrowth: 12.5,
    averageRecovery: 86.2,
    targetAchievement: 108.7,
    topPerformingMonth: 'December',
    totalCollections: 7020
  };

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       setLoading(true);
  //       // Simulate API call
  //       await new Promise((resolve) => setTimeout(resolve, 1000));
  //       setData(mockRevenueData);
  //       setMetrics(mockMetrics);
  //     } catch (err) {
  //       setError("Failed to fetch revenue analytics data.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchData();
  // }, [selectedPeriod]);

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
            let apiData = response.data;
            
            // If data has a nested data property, use that
            if (apiData && typeof apiData === 'object' && 'data' in apiData) {
              apiData = apiData.data;
            }
  
            console.log('Recovery Summary Data:', apiData);
            
            // Update metrics
            if (apiData && apiData.metrics) {
              console.log(apiData.metrics);
              setMetrics({
                totalRevenue: apiData.metrics.totalAmount || 0,
                totalCollections: apiData.metrics.totalAmount || 0,
                monthlyGrowth: apiData.metrics.monthlyGrowth || 0,
                averageRecovery: apiData.metrics.recoveryRate || 0,
                targetAchievement: apiData.metrics.targetAchievement || 0,
                topPerformingMonth: ""
              });
            }

              // MAP API monthlyData to your RevenueData shape
      if (apiData?.monthlyData) {
        const mappedData: RevenueData[] = apiData.monthlyData.map((item: any) => ({
          month: item.month,
          revenue: item.recovered,        
          target: item.target,
          collections: item.accounts,     
          recoveryRate: item.rate        
        }));
        setData(mappedData);
      }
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
  
  

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setData(mockRevenueData);
      setMetrics(mockMetrics);
      setLoading(false);
    }, 1000);
  };

  const handleExport = () => {
    // Simulate export functionality
    const csvContent = [
      ['Month', 'Revenue', 'Target', 'Collections', 'Recovery Rate'],
      ...data.map(item => [item.month, item.revenue, item.target, item.collections, item.recoveryRate])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revenue-analytics.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? TrendingUp : TrendingDown;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/reports-overview')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("button.back_to_reports")}
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')}>
              <Home className="h-4 w-4 mr-2" />
              {t("button.dashboard_title")}
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">{t("label.loading_revenue_analytics")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/reports-overview')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("button.back_to_reports")}
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')}>
              <Home className="h-4 w-4 mr-2" />
              {t("button.dashboard_title")}
            </Button>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-red-500">
              <p>{error}</p>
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/reports-overview')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("button.back_to_reports")}
          </Button>
          <Button variant="ghost" onClick={() => navigate('/')}>
            <Home className="h-4 w-4 mr-2" />
            {t("button.dashboard_title")}
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("message.revenue_analytics")}</h1>
            <p className="text-gray-600">{t("label.revenue_trends_and_forecasting_analysis")}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">{t("label.last_3_months")}</SelectItem>
              <SelectItem value="6months">{t("label.last_6_months")}</SelectItem>
              <SelectItem value="12months">{t("label.last_12_months")}</SelectItem>
              <SelectItem value="24months">{t("label.last_24_months")}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("button.refresh")}
          </Button>
          <Button onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            {t("button.export")}
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-700">{t("label.total_revenue")}</p>
                  <p className="text-3xl font-bold text-green-800">
                    {formatCurrency(metrics.totalRevenue)}
                  </p>
                  <div className="flex items-center mt-2">
                    {React.createElement(getGrowthIcon(metrics.monthlyGrowth), {
                      className: `h-4 w-4 mr-1 ${getGrowthColor(metrics.monthlyGrowth)}`
                    })}
                    <span className={`text-sm font-medium ${getGrowthColor(metrics.monthlyGrowth)}`}>
                      {metrics.monthlyGrowth > 0 ? '+' : ''}{metrics.monthlyGrowth}%
                    </span>
                    <span className="text-sm text-green-600 ml-1">{t("label.vs_last_period")}</span>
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
                  <p className="text-sm font-medium text-blue-700">{t("label.target_achievement")}</p>
                  <p className="text-3xl font-bold text-blue-800">
                    {metrics.targetAchievement}%
                  </p>
                  <p className="text-sm text-blue-600 mt-2">
                    {t("label.above_target_by")} {(metrics.targetAchievement - 100).toFixed(1)}%
                  </p>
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
                  <p className="text-sm font-medium text-purple-700">{t("label.average_recovery_rate")}</p>
                  <p className="text-3xl font-bold text-purple-800">
                    {metrics.averageRecovery}%
                  </p>
                  <p className="text-sm text-purple-600 mt-2">
                    {t("label.top_month")} {metrics.topPerformingMonth}
                  </p>
                </div>
                <div className="p-3 bg-purple-200 rounded-full">
                  <BarChart3 className="h-8 w-8 text-purple-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-700">{t("label.total_collections")}</p>
                  <p className="text-3xl font-bold text-orange-800">
                    {metrics.totalCollections.toLocaleString()}
                  </p>
                  <p className="text-sm text-orange-600 mt-2">
                    {t("label.successful_recoveries")}
                  </p>
                </div>
                <div className="p-3 bg-orange-200 rounded-full">
                  <TrendingUp className="h-8 w-8 text-orange-700" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
              {t("label.revenue_vs_target_trend")}
            </CardTitle>
            <CardDescription>{t("label.monthly_revenue_performance_against_targets")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#666" />
                <YAxis stroke="#666" tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`} />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name === 'revenue' ? 'Revenue' : 'Target'
                  ]}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stackId="1" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  fillOpacity={0.6}
                  name="Revenue"
                />
                <Area 
                  type="monotone" 
                  dataKey="target" 
                  stackId="2" 
                  stroke="#6b7280" 
                  fill="#6b7280" 
                  fillOpacity={0.3}
                  name="Target"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recovery Rate Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
              {t("label.recovery_rate_trend")}
            </CardTitle>
            <CardDescription>{t("label.monthly_recovery_rate_performance")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#666" />
                <YAxis stroke="#666" tickFormatter={(value) => `${value}%`} />
                <Tooltip 
                  formatter={(value: number) => [`${value}%`, 'Recovery Rate']}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="recoveryRate" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 5 }}
                  name="Recovery Rate (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Collections Volume Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
              {t("label.collections_volume")}
            </CardTitle>
            <CardDescription>{t("label.number_of_successful_collections_per_month")}</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  formatter={(value: number) => [value.toLocaleString(), 'Collections']}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Bar dataKey="collections" fill="#8b5cf6" name="Collections" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2 text-orange-600" />
              {t("label.performance_summary")}
            </CardTitle>
            <CardDescription>{t("label.key_performance_indicators_summary")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-green-800">{t("label.best_performing_month")}</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {metrics?.topPerformingMonth}
                </Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium text-blue-800">{t("label.average_monthly_revenue")}</span>
                <span className="font-bold text-blue-800">
                  {formatCurrency((metrics?.totalRevenue || 0) / 12)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium text-purple-800">{t("label.target_achievement_rate")}</span>
                <span className="font-bold text-purple-800">
                  {metrics?.targetAchievement}%
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="font-medium text-orange-800">{t("label.growth_trend")}</span>
                <div className="flex items-center">
                  {metrics && React.createElement(getGrowthIcon(metrics.monthlyGrowth), {
                    className: `h-4 w-4 mr-1 ${getGrowthColor(metrics.monthlyGrowth)}`
                  })}
                  <span className={`font-bold ${getGrowthColor(metrics?.monthlyGrowth || 0)}`}>
                    {(metrics?.monthlyGrowth || 0) > 0 ? '+' : ''}{metrics?.monthlyGrowth || 0}%
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RevenueAnalytics;
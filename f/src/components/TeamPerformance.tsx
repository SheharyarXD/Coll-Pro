import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { reportsService } from '@/services/reportsService';
import { 
  ArrowLeft, 
  Home, 
  Users, 
  Target,
  TrendingUp,
  TrendingDown,
  Award,
  Clock,
  Phone,
  DollarSign,
  BarChart3,
  Download,
  RefreshCw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  callsToday: number;
  callsTarget: number;
  successRate: number;
  avgCallDuration: number;
  collectionAmount: number;
    answeredCalls: number;      
  ringingNoAnswer: number;     
  ptpAmount: number;
  ptpRate: number;
  status: 'active' | 'break' | 'offline';
  efficiency: number;
}

interface TeamMetrics {
  totalMembers: number;
  activeMembers: number;
  totalCalls: number;
  totalCollections: number;
  avgSuccessRate: number;
  avgEfficiency: number;
  topPerformer: string;
  teamTarget: number;
  teamAchievement: number;
}

const TeamPerformance: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [teamData, setTeamData] = useState<TeamMember[]>([]);
  const [metrics, setMetrics] = useState<TeamMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('today');
  const [selectedTeam, setSelectedTeam] = useState<string>('all');
const [selectedAgent, setSelectedAgent] = useState<string>('all');
const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build filters based on selected period and team
        const filters: any = {};
        
        // Set date range based on period
        const now = new Date();
        if (selectedPeriod === 'today') {
          const today = now.toISOString().split('T')[0];
          filters.dateFrom = today;
          filters.dateTo = today;
        } else if (selectedPeriod === 'week') {
          const weekAgo = new Date(now);
          weekAgo.setDate(now.getDate() - 7);
          filters.dateFrom = weekAgo.toISOString().split('T')[0];
          filters.dateTo = now.toISOString().split('T')[0];
        } else if (selectedPeriod === 'month') {
          const monthAgo = new Date(now);
          monthAgo.setMonth(now.getMonth() - 1);
          filters.dateFrom = monthAgo.toISOString().split('T')[0];
          filters.dateTo = now.toISOString().split('T')[0];
        }
// Filter by agent 
if (selectedAgent !== 'all') {
  filters.collectorId = selectedAgent;
}

// Filter by status 
if (selectedStatus !== 'all') {
  filters.status = selectedStatus; 
}

        // Filter by team if not 'all'
        if (selectedTeam !== 'all') {
          filters.teamId = selectedTeam;
        }
        console.log(filters);

        // Fetch team performance data from API
        const response = await reportsService.getTeamPerformanceMembers(filters);
        
        console.log('Team Performance API Response:', response);
        console.log('Response success:', response.success);
        console.log('Response data:', response.data);
        
        if (response.success && response.data) {
          console.log('Team members count:', response.data.members?.length || 0);
          console.log('Team members:', response.data.members);
          console.log('Metrics:', response.data.metrics);
          
          setTeamData(response.data.members || []);
          setMetrics(response.data.metrics);
          
          // Log if no members found
          if (!response.data.members || response.data.members.length === 0) {
            console.warn('No team members found in API response');
          }
        } else {
          console.error('API Error:', response.error);
          setError(response.error || "Failed to fetch team performance data.");
        }
      } catch (err) {
        console.error("Error fetching team performance:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch team performance data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedPeriod, selectedTeam,selectedAgent, selectedStatus]);

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setError(null);

      const filters: any = {};
      const now = new Date();
      
      if (selectedPeriod === 'today') {
        const today = now.toISOString().split('T')[0];
        filters.dateFrom = today;
        filters.dateTo = today;
      } else if (selectedPeriod === 'week') {
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        filters.dateFrom = weekAgo.toISOString().split('T')[0];
        filters.dateTo = now.toISOString().split('T')[0];
      } else if (selectedPeriod === 'month') {
        const monthAgo = new Date(now);
        monthAgo.setMonth(now.getMonth() - 1);
        filters.dateFrom = monthAgo.toISOString().split('T')[0];
        filters.dateTo = now.toISOString().split('T')[0];
      }

if (selectedAgent !== 'all') {
  filters.collectorId = selectedAgent;
}


if (selectedStatus !== 'all') {
  filters.status = selectedStatus; 
}

      if (selectedTeam !== 'all') {
        filters.teamId = selectedTeam;
      }

      const response = await reportsService.getTeamPerformanceMembers(filters);
      
      if (response.success && response.data) {
        setTeamData(response.data.members);
        setMetrics(response.data.metrics);
      } else {
        setError(response.error || "Failed to refresh team performance data.");
      }
    } catch (err) {
      console.error("Error refreshing team performance:", err);
      setError(err instanceof Error ? err.message : "Failed to refresh team performance data.");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Role', 'Calls Today', 'Success Rate', 'Collection Amount', 'PTP Rate', 'Efficiency','Answered Calls','PTP Amount'
      ],
      ...teamData.map(member => [
        member.name,
        member.role,
        member.callsToday,
        `${member.successRate}%`,
        `$${member.collectionAmount}`,
        `${member.ptpRate}%`,
        `${member.efficiency}%`,
        member.answeredCalls,
        member.ptpAmount,
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'team-performance.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'break': return 'bg-yellow-100 text-yellow-800';
      case 'offline': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceColor = (rate: number) => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 75) return 'text-blue-600';
    if (rate >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('uz-UZ', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Prepare radar chart data
  const radarData = teamData.map(member => ({
    name: member.name ? member.name.split(' ')[0] : 'Unknown',
    calls: (member.callsToday / member.callsTarget) * 100,
    success: member.successRate,
    collections: Math.min((member.collectionAmount / 15000) * 100, 100),
    ptp: member.ptpRate,
    efficiency: member.efficiency
  }));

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
            <p className="text-gray-500">{t("label.loading_team_performance_data")}</p>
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
<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
  {/* Top Row: Buttons + Title */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-2 sm:space-y-0">
    <Button variant="ghost" onClick={() => navigate('/reports-overview')}>
      <ArrowLeft className="h-4 w-4 mr-2" />
      {t("button.back_to_reports")}
    </Button>
    <Button variant="ghost" onClick={() => navigate('/')}>
      <Home className="h-4 w-4 mr-2" />
      {t("button.dashboard_title")}
    </Button>
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{t("button.team_performance")}</h1>
      <p className="text-gray-600 text-sm md:text-base">{t("message.team_performance_desc")}</p>
    </div>
  </div>

  {/* Bottom Row: Filters + Actions */}
  <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-2 md:mt-0">
    {/* Period Filter */}
    <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="today">{t("label.today")}</SelectItem>
        <SelectItem value="week">{t("label.this_week")}</SelectItem>
        <SelectItem value="month">{t("label.this_month")}</SelectItem>
      </SelectContent>
    </Select>

    {/* Team Filter */}
    <Select value={selectedTeam} onValueChange={setSelectedTeam}>
      <SelectTrigger className="w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("label.all_teams")}</SelectItem>
        <SelectItem value="collectors">{t("label.collectors")}</SelectItem>
        <SelectItem value="seniors">{t("label.senior_staff")}</SelectItem>
      </SelectContent>
    </Select>

    {/* Agent Filter */}
    <Select value={selectedAgent} onValueChange={setSelectedAgent}>
      <SelectTrigger className="w-40">
        <SelectValue placeholder="All Agents" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Agents</SelectItem>
        {teamData.map(member => (
          <SelectItem key={member.id} value={member.id}>
            {member.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    {/* Status Filter */}
    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
      <SelectTrigger className="w-32">
        <SelectValue placeholder="All Status" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Status</SelectItem>
        <SelectItem value="active">Active</SelectItem>
        <SelectItem value="break">Break</SelectItem>
        <SelectItem value="offline">Offline</SelectItem>
      </SelectContent>
    </Select>

    {/* Action Buttons */}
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
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-700">Team Members</p>
                  <p className="text-3xl font-bold text-blue-800">
                    {metrics.activeMembers}/{metrics.totalMembers}
                  </p>
                  <p className="text-sm text-blue-600 mt-2">
                    {metrics.totalMembers > 0 ? Math.round((metrics.activeMembers / metrics.totalMembers) * 100) : 0}% active
                  </p>
                </div>
                <div className="p-3 bg-blue-200 rounded-full">
                  <Users className="h-8 w-8 text-blue-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-700">{t("label.total_collections")}</p>
                  <p className="text-3xl font-bold text-green-800">
                    {formatCurrency(metrics.totalCollections)}
                  </p>
                  <p className="text-sm text-green-600 mt-2">
                    {metrics.totalCalls} {t("label.calls_made_uw6jcw")}
                  </p>
                </div>
                <div className="p-3 bg-green-200 rounded-full">
                  <DollarSign className="h-8 w-8 text-green-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-700">{t("label.avg_success_rate")}</p>
                  <p className="text-3xl font-bold text-purple-800">
                    {metrics.avgSuccessRate}%
                  </p>
                  <p className="text-sm text-purple-600 mt-2">
                    Team average
                  </p>
                </div>
                <div className="p-3 bg-purple-200 rounded-full">
                  <Target className="h-8 w-8 text-purple-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-700">Team Achievement</p>
                  <p className="text-3xl font-bold text-orange-800">
                    {metrics.teamAchievement}%
                  </p>
                  <p className="text-sm text-orange-600 mt-2">
                    vs target of {metrics.teamTarget}
                  </p>
                </div>
                <div className="p-3 bg-orange-200 rounded-full">
                  <Award className="h-8 w-8 text-orange-700" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Team Members Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2 text-blue-600" />
            Individual Performance
          </CardTitle>
          <CardDescription>Detailed performance metrics for each team member</CardDescription>
        </CardHeader>
        <CardContent>
          {teamData.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Team Members Found</h3>
              <p className="text-gray-600 mb-4">
                {error 
                  ? "There was an error loading team members. Please try refreshing the page."
                  : "No collectors found for the selected period. Try selecting a different time period or check if collectors exist in the system."}
              </p>
              {error && (
                <Button onClick={handleRefresh} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {teamData.map((member) => (
              <Card key={member.id} className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                    <Badge className={getStatusColor(member.status)}>
                      {member.status}
                    </Badge>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Calls Today</p>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold">{member.callsToday}</span>
                          <span className="text-sm text-gray-500">/ {member.callsTarget}</span>
                        </div>
                        <Progress 
                          value={(member.callsToday / member.callsTarget) * 100} 
                          className="h-2 mt-1" 
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Success Rate</p>
                        <span className={`text-lg font-bold ${getPerformanceColor(member.successRate)}`}>
                          {member.successRate}%
                        </span>
                        <Progress 
                          value={member.successRate} 
                          className="h-2 mt-1" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Collections</p>
                        <span className="text-lg font-bold text-green-600">
                          {formatCurrency(member.collectionAmount)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">PTP Rate</p>
                        <span className={`text-lg font-bold ${getPerformanceColor(member.ptpRate)}`}>
                          {member.ptpRate}%
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Avg Call Duration</p>
                        <span className="text-lg font-bold">{member.avgCallDuration} min</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Efficiency</p>
                        <span className={`text-lg font-bold ${getPerformanceColor(member.efficiency)}`}>
                          {member.efficiency}%
                        </span>
                      </div>
                    </div>
                    {/* Answered / Ringing No Answer */}
<div className="grid grid-cols-2 gap-4">
  <div>
    <p className="text-sm font-medium text-gray-700">Answered Calls</p>
    <span className="text-lg font-bold text-blue-600">
      {member.answeredCalls}
    </span>
  </div>

  <div>
    <p className="text-sm font-medium text-gray-700">Ringing No Answer</p>
    <span className="text-lg font-bold text-red-600">
      {member.ringingNoAnswer}
    </span>
  </div>
</div>
 <div>
    <p className="text-sm font-medium text-gray-700">PTP Amount</p>
    <span className="text-lg font-bold text-emerald-600">
      {formatCurrency(member.ptpAmount)}
    </span>
  </div>
                  </div>
                </CardContent>
              </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
              Performance Comparison
            </CardTitle>
            <CardDescription>Success rate and efficiency comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={teamData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  stroke="#666" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis stroke="#666" />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    `${value}%`,
                    name === 'successRate' ? 'Success Rate' : 'Efficiency'
                  ]}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Bar dataKey="successRate" fill="#8b5cf6" name="Success Rate (%)" />
                <Bar dataKey="efficiency" fill="#06b6d4" name="Efficiency (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Multi-dimensional Performance Radar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2 text-green-600" />
              Multi-dimensional Performance
            </CardTitle>
            <CardDescription>Comprehensive performance analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <RadarChart data={radarData.slice(0, 3)}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="Calls Target %"
                  dataKey="calls"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.1}
                />
                <Radar
                  name="Success Rate %"
                  dataKey="success"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                  fillOpacity={0.1}
                />
                <Radar
                  name="Collections %"
                  dataKey="collections"
                  stroke="#ffc658"
                  fill="#ffc658"
                  fillOpacity={0.1}
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Performer Highlight */}
      {metrics && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center text-orange-800">
              <Award className="h-6 w-6 mr-2" />
              Top Performer of the Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-orange-900">{metrics.topPerformer}</h3>
                <p className="text-orange-700">Outstanding performance across all metrics</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-orange-600">Team Efficiency Average</p>
                <p className="text-3xl font-bold text-orange-800">{metrics.avgEfficiency}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default TeamPerformance;
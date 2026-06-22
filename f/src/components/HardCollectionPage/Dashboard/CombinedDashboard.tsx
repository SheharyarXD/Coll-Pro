// Combined Dashboard and Overview Component
// Unified view with real-time metrics and comprehensive overview

import { MetricsCards } from "@/components/Common/MetricsCards";
import { PerformanceCharts } from "@/components/Common/PerformanceCharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { useLanguage } from "@/contexts/LanguageContext";
import apiClient from "@/lib/api";
import { caseService } from "@/services/caseService";
import { formatCurrency } from "@/utils/hardCollectionUtils";
import {
    Activity,
    AlertTriangle,
    BarChart as BarChartIcon,
    CheckCircle,
    Clock,
    DollarSign,
    Phone,
    RefreshCw,
    Target,
    TrendingUp,
    Users
} from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart as RechartsPieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

interface DashboardMetrics {
  // Call Metrics
  totalCalls: number;
  activeCalls: number;
  completedCalls: number;
  connectionRate: number;
  averageCallDuration: number;
  totalTalkTime: number;

  // Agent Metrics
  totalAgents: number;
  availableAgents: number;
  busyAgents: number;
  onBreakAgents: number;

  // Collection Metrics
  paymentsToday: number;
  paymentAmountToday: number;
  promisesToPay: number;
  promiseAmountToday: number;

  // Queue Metrics
  queueSize: number;
  averageWaitTime: number;
  longestWaitTime: number;

  // Performance Metrics
  targetConnectionRate: number;
  targetPaymentRate: number;
  actualPaymentRate: number;

  // Overview Metrics
  totalCases: number;
  totalAmount: number;
  recoveryRate: number;
}

interface HourlyData {
  hour: string;
  calls: number;
  connections: number;
  payments: number;
  paymentAmount: number;
}

interface DispositionData {
  name: string;
  value: number;
  color: string;
}

interface AgentStatus {
  id: string;
  name: string;
  status: "available" | "busy" | "on_call" | "break" | "offline";
  callsToday: number;
  talkTime: number;
  paymentsCollected: number;
  lastActivity: string;
}

export const CombinedDashboard: React.FC = () => {
  const { t, language } = useLanguage();

  const { agents } = useApp();

  const { metrics, callMetrics, fieldMetrics, state } =
    useHardCollectionContext();

  const [dashboardMetrics, setDashboardMetrics] =
    useState<DashboardMetrics | null>(null);
  const [hourlyData, setHourlyData] = useState<HourlyData[]>([]);
  const [dispositionData, setDispositionData] = useState<DispositionData[]>([]);
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      // 1) Fetch backend dashboard summary
      const dashRes = await apiClient.get(API_ENDPOINTS.DASHBOARD);
      
      // 2) Fetch total cases count (for the top-left card)
      let totalCasesCount = 0;
      try {
        const casesRes = await caseService.getCases({ page: 1, limit: 1 });
        totalCasesCount = casesRes?.meta?.total ?? 0;
      } catch (e) {
        // Leave as 0 if cases endpoint not available
      }

      // 3) Use centrally-fetched agents from AppContext
      const totalAgents = Array.isArray(agents) ? agents.length : 0;

      if (dashRes?.success && dashRes?.data) {
        const d = dashRes.data as any;
        const totalDebtOutstanding = Number(d.totalDebtOutstanding || 0);
        const paymentsCollectedToday = Number(d.paymentsCollectedToday || 0);
        const recoveryRate = totalDebtOutstanding > 0
          ? Math.min(100, Math.max(0, (paymentsCollectedToday / totalDebtOutstanding) * 100))
          : 0;

        const mapped: DashboardMetrics = {
          // Calls
          totalCalls: 0,
          activeCalls: callMetrics?.activeCalls || 0,
          completedCalls: callMetrics?.completedCalls || 0,
          connectionRate: 0,
          averageCallDuration: callMetrics?.avgCallDuration || 0,
          totalTalkTime: callMetrics?.totalTalkTime || 0,

          // Agents
          totalAgents,
          availableAgents: 0, // set to 0 unless agent status is available from backend
          busyAgents: 0,
          onBreakAgents: 0,

          // Collections
          paymentsToday: 0,
          paymentAmountToday: paymentsCollectedToday,
          promisesToPay: 0,
          promiseAmountToday: 0,

          // Queue
          queueSize: 0,
          averageWaitTime: 0,
          longestWaitTime: 0,

          // Performance targets
          targetConnectionRate: 0,
          targetPaymentRate: 0,
          actualPaymentRate: recoveryRate,

          // Overview
          totalCases: totalCasesCount,
          totalAmount: totalDebtOutstanding,
          recoveryRate,
        };

        setDashboardMetrics(mapped);
      }

      setLastUpdated(new Date());
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setIsLoading(false);
    }
  }, [agents, callMetrics]);

  // Auto-refresh effect
  useEffect(() => {
    fetchDashboardData();

    if (autoRefresh) {
      const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [fetchDashboardData, autoRefresh]);

  // WebSocket for real-time updates
  useEffect(() => {
    const wsUrl =
      import.meta.env.VITE_WS_URL || "ws://localhost:8080/dashboard";
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const update = JSON.parse(event.data);

        if (update.type === "metrics_update") {
          setDashboardMetrics((prev) =>
            prev ? { ...prev, ...update.data } : update.data,
          );
        } else if (update.type === "agent_status_update") {
          setAgentStatuses((prev) =>
            prev.map((agent) =>
              agent.id === update.data.agentId
                ? { ...agent, ...update.data }
                : agent,
            ),
          );
        }

        setLastUpdated(new Date());
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500";
      case "busy":
      case "on_call":
        return "bg-blue-500";
      case "break":
        return "bg-yellow-500";
      case "offline":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available":
        return <CheckCircle className="h-4 w-4" />;
      case "busy":
      case "on_call":
        return <Phone className="h-4 w-4" />;
      case "break":
        return <Clock className="h-4 w-4" />;
      case "offline":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const formatCurrencyLocal = (amount: number) => {
    
    return new Intl.NumberFormat("uz-UZ", {
      style: "currency",
      currency: "UZS",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  // Combined metrics for overview cards
  const combinedMetrics = [
    {
      title: t("message.total_cases_9hg4pl"),
      value: dashboardMetrics?.totalCases || metrics?.totalCases || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: "+12%",
      changeType: "positive" as const,
    },
    {
      title: t("message.total_amount"),
      value: formatCurrency(
        dashboardMetrics?.totalAmount || metrics?.totalAmount || 0,
      ),
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-50",
      change: "+8.5%",
      changeType: "positive" as const,
    },
    {
      title: t("button.active_calls"),
      value: dashboardMetrics?.activeCalls || callMetrics?.activeCalls || 0,
      icon: Phone,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      change: "-2.1%",
      changeType: "negative" as const,
    },
    {
      title: t("message.recovery_rate_q6jaet"),
      value: `${dashboardMetrics?.recoveryRate || metrics?.recoveryRate || 0}%`,
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      change: "+3.2%",
      changeType: "positive" as const,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t("button.dashboard_title")} {t("label.and_overview")}</h2>
          <p className="text-gray-600">
            {t("label.last_updated")}: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <Activity className="h-4 w-4 mr-2" />
            {t("button.auto_refresh")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("button.refresh_now")}
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <MetricsCards metrics={combinedMetrics} />

      {/* Real-time Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("label.available_agents")}
            </CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardMetrics?.availableAgents || 0}
            </div>
            <p className="text-xs text-gray-600">
              {t("label.of_total_agents")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("label.payments_today")}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrencyLocal(dashboardMetrics?.paymentAmountToday || 0)}
            </div>
            <p className="text-xs text-gray-600">
              {dashboardMetrics?.paymentsToday || 0}{" "}
              {t("label.payments")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("label.connection_rate")}
            </CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((dashboardMetrics?.connectionRate || 0) * 100).toFixed(1)}%
            </div>
            <Progress
              value={(dashboardMetrics?.connectionRate || 0) * 100}
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("label.queue_size")}
            </CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardMetrics?.queueSize || 0}
            </div>
            <p className="text-xs text-gray-600">
              {Math.round((dashboardMetrics?.averageWaitTime || 0) / 60)}{t("message.m")}{" "}
              {t("label.dashboard_cards_avg_wait")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Collection Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <span>{t("label.dashboard_performance_title")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t("label.daily_target")}</span>
                <span className="font-medium">75%</span>
              </div>
              <Progress value={75} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t("label.weekly_target")}</span>
                <span className="font-medium">68%</span>
              </div>
              <Progress value={68} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t("label.monthly_target")}</span>
                <span className="font-medium">82%</span>
              </div>
              <Progress value={82} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Call Quality Overview */}
        {state.professionalFeatures.callAnalytics && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span>{t("label.call_quality")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {state.callQuality.mos.toFixed(1)}
                  </div>
                  <div className="text-xs text-gray-500">{t("label.mos_score")}</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {state.callQuality.signalStrength.toFixed(0)}%
                  </div>
                  <div className="text-xs text-gray-500">{t("label.signal")}</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {state.callQuality.latency.toFixed(0)}{t("label.ms")}
                  </div>
                  <div className="text-xs text-gray-500">{t("label.latency")}</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {state.callQuality.packetLoss.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500">{t("label.packet_loss")}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChartIcon className="h-5 w-5" />
              {t("label.hourly_performance")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="calls"
                  stackId="1"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                  name="Calls"
                />
                <Area
                  type="monotone"
                  dataKey="connections"
                  stackId="2"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.6}
                  name="Connections"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Call Dispositions */}
        <Card>
          <CardHeader>
            <CardTitle>{t("label.call_dispositions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={dispositionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dispositionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {dispositionData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Performance Charts */}
      <PerformanceCharts />

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-gray-600" />
            <span>{t("label.recent_activity")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                time: "10:30",
                action: "New case created",
                case: "CASE-001",
                status: "success",
              },
              {
                time: "10:25",
                action: "Call completed",
                case: "CASE-002",
                status: "info",
              },
              {
                time: "10:20",
                action: "Payment received",
                case: "CASE-003",
                status: "success",
              },
              {
                time: "10:15",
                action: "Field visit scheduled",
                case: "CASE-004",
                status: "warning",
              },
              {
                time: "10:10",
                action: "Case updated",
                case: "CASE-005",
                status: "info",
              },
            ].map((activity, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 border-b last:border-b-0"
              >
                <div className="flex items-center space-x-3">
                  <div className="text-sm text-gray-500 w-12">
                    {activity.time}
                  </div>
                  <div className="text-sm">{activity.action}</div>
                  <Badge variant="outline" className="text-xs">
                    {activity.case}
                  </Badge>
                </div>
                <Badge
                  variant={
                    activity.status === "success"
                      ? "default"
                      : activity.status === "warning"
                        ? "secondary"
                        : "outline"
                  }
                  className="text-xs"
                >
                  {activity.status === "success"
                    ? "Success"
                    : activity.status === "warning"
                      ? "Pending"
                      : "Info"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Agent Status Overview */}
      {agentStatuses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <span>{t("label.agent_status")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agentStatuses.slice(0, 6).map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-3 h-3 rounded-full ${getStatusColor(agent.status)}`}
                    />
                    <div>
                      <div className="text-sm font-medium">{agent.name}</div>
                      <div className="text-xs text-gray-500">
                        {agent.callsToday} {t("label.calls")}{" "}
                        {formatDuration(agent.talkTime)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {getStatusIcon(agent.status)}
                    <div className="text-xs text-gray-500 mt-1">
                      {formatCurrencyLocal(agent.paymentsCollected)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

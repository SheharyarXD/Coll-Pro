import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FIELD_VISIT_STATUS_CONFIG } from "@/constants";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  AlertCircle,
  BarChart3,
  Calendar,
  CheckCircle,
  Clock,
  LucideIcon,
  MapPin,
  Target,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  XCircle
} from "lucide-react";
import React from "react";

/**
 * Field Visit Analytics Component
 *
 * Comprehensive analytics and insights for field visit operations
 */
export const FieldVisitAnalytics: React.FC = () => {
  const { fieldTasks, fieldMetrics, fieldAgents } = useHardCollectionContext();
  const { t } = useLanguage();

  // Calculate analytics data
  const totalTasks = fieldTasks.length;
  const statusCounts = fieldTasks.reduce<Record<string, number>>((acc, task) => {
    const normalizedStatus = (task.status || "").toLowerCase();
    const key = normalizedStatus || "unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const completedTasks = statusCounts.completed || 0;
  const inProgressTasks = statusCounts.in_progress || 0;
  const scheduledTasks = statusCounts.scheduled || 0;
  const cancelledTasks = statusCounts.cancelled || 0;
  const pendingTasks = statusCounts.pending || 0;
  const assignedTasks = statusCounts.assigned || 0;

  const completionRate =
    totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const cancellationRate =
    totalTasks > 0 ? (cancelledTasks / totalTasks) * 100 : 0;

  // Today's tasks
  const today = new Date().toDateString();
  const todayTasks = fieldTasks.filter(
    (task) => new Date(task.scheduledDate).toDateString() === today,
  );
  const todayCompleted = todayTasks.filter(
    (task) => task.status === "completed",
  ).length;
  const todayProgress =
    todayTasks.length > 0 ? (todayCompleted / todayTasks.length) * 100 : 0;

  // This week's tasks
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const weekTasks = fieldTasks.filter((task) => {
    const taskDate = new Date(task.scheduledDate);
    return taskDate >= weekStart && taskDate <= weekEnd;
  });

  // Agent performance
  const agentPerformance =
    fieldAgents?.map((agent) => {
      const agentId = Number(agent.id);
      const agentName = agent.name?.toLowerCase().trim();
      const agentTasks = fieldTasks.filter((task) => {
        const taskAgentId =
          typeof task.assignedAgentId === "number"
            ? task.assignedAgentId
            : Number((task as any).assignedAgentId);
        const taskAgentName = task.assignedAgent?.toLowerCase().trim();
        const matchesId = Number.isFinite(agentId) && Number(taskAgentId) === agentId;
        const matchesName =
          !!agentName && !!taskAgentName && taskAgentName === agentName;
        return matchesId || matchesName;
      });
      const agentCompleted = agentTasks.filter(
        (task) => task.status === "completed",
      ).length;
      const agentRate =
        agentTasks.length > 0 ? (agentCompleted / agentTasks.length) * 100 : 0;

      return {
        ...agent,
        totalTasks: agentTasks.length,
        completedTasks: agentCompleted,
        completionRate: agentRate,
      };
    }) || [];

  // Priority distribution
  const priorityStats = {
    urgent: fieldTasks.filter((task) => task.priority === "urgent").length,
    high: fieldTasks.filter((task) => task.priority === "high").length,
    medium: fieldTasks.filter((task) => task.priority === "medium").length,
    low: fieldTasks.filter((task) => task.priority === "low").length,
  };

  // Visit type distribution
  const visitTypeStats = {
    collection: fieldTasks.filter((task) => task.visitType === "collection")
      .length,
    verification: fieldTasks.filter((task) => task.visitType === "verification")
      .length,
    legal_notice: fieldTasks.filter((task) => task.visitType === "legal_notice")
      .length,
    asset_check: fieldTasks.filter((task) => task.visitType === "asset_check")
      .length,
  };

  // Icon mapping for status sections
  const iconMap: Record<string, LucideIcon> = {
    CheckCircle,
    AlertCircle,
    Clock,
    UserCheck,
    XCircle,
  };

  // Map status config with translated labels and icons
  const statusSections = FIELD_VISIT_STATUS_CONFIG.map((config) => ({
    key: config.key,
    label: t(config.translationKey),
    icon: iconMap[config.iconName],
    className: config.className,
  }));

  const getStatusPercent = (key: string) =>
    totalTasks > 0 ? ((statusCounts[key] || 0) / totalTasks) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.total_tasks")}</p>
                <p className="text-2xl font-bold">{totalTasks}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2">
              <Progress value={completionRate} className="h-2" />
              <p className="text-xs text-gray-500 mt-1">
                {completionRate.toFixed(1)}% {t("label.field_visit_analytics_completed")}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.today_tasks")}</p>
                <p className="text-2xl font-bold">{todayTasks.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2">
              <Progress value={todayProgress} className="h-2" />
              <p className="text-xs text-gray-500 mt-1">
                {todayCompleted}/{todayTasks.length} {t("label.field_visit_analytics_completed")}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.active_agents")}</p>
                <p className="text-2xl font-bold">{fieldAgents?.length || 0}</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2">
              <p className="text-xs text-gray-500">
                {fieldAgents?.filter((agent) => agent.status === "active")
                  .length || 0}{" "}
                {t("label.field_visit_analytics_active")}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("label.success_rate")}</p>
                <p className="text-2xl font-bold">
                  {completionRate.toFixed(1)}%
                </p>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2 flex items-center">
              {completionRate > 80 ? (
                <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
              )}
              <p className="text-xs text-gray-500">{t("label.compared_to_last_week")}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>{t("label.task_status")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statusSections.map((section) => {
                const Icon = section.icon;
                const count = statusCounts[section.key] || 0;
                const percent = getStatusPercent(section.key);
                return (
                  <div key={section.key}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Icon className={`h-4 w-4 ${section.className}`} />
                        <span className="text-sm">{section.label}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{count}</span>
                        <Badge variant="secondary">{percent.toFixed(1)}%</Badge>
                      </div>
                    </div>
                    <Progress value={percent} className="h-2 mt-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5" />
              <span>{t("label.priority_distribution")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                  <span className="text-sm">{t("label.urgent")}</span>
                </div>
                <span className="font-medium">{priorityStats.urgent}</span>
              </div>
              <Progress
                value={
                  totalTasks > 0 ? (priorityStats.urgent / totalTasks) * 100 : 0
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full" />
                  <span className="text-sm">{t("label.high")}</span>
                </div>
                <span className="font-medium">{priorityStats.high}</span>
              </div>
              <Progress
                value={
                  totalTasks > 0 ? (priorityStats.high / totalTasks) * 100 : 0
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                  <span className="text-sm">{t("label.medium")}</span>
                </div>
                <span className="font-medium">{priorityStats.medium}</span>
              </div>
              <Progress
                value={
                  totalTasks > 0 ? (priorityStats.medium / totalTasks) * 100 : 0
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span className="text-sm">{t("label.low")}</span>
                </div>
                <span className="font-medium">{priorityStats.low}</span>
              </div>
              <Progress
                value={
                  totalTasks > 0 ? (priorityStats.low / totalTasks) * 100 : 0
                }
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* Agent Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>{t("label.agent_performance")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {agentPerformance.slice(0, 5).map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-sm text-gray-500">
                      {agent.completedTasks}/{agent.totalTasks} {t("label.tasks")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {agent.completionRate.toFixed(1)}%
                    </p>
                    <Progress
                      value={agent.completionRate}
                      className="h-2 w-20"
                    />
                  </div>
                </div>
              ))}
              {agentPerformance.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  {t("label.no_agent_data")}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Visit Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MapPin className="h-5 w-5" />
              <span>{t("label.visit_types")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">{t("label.collection")}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {visitTypeStats.collection}
                  </span>
                  <Badge variant="outline">
                    {totalTasks > 0
                      ? (
                          (visitTypeStats.collection / totalTasks) *
                          100
                        ).toFixed(1)
                      : 0}
                    %
                  </Badge>
                </div>
              </div>
              <Progress
                value={
                  totalTasks > 0
                    ? (visitTypeStats.collection / totalTasks) * 100
                    : 0
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <span className="text-sm">{t("label.verification")}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {visitTypeStats.verification}
                  </span>
                  <Badge variant="outline">
                    {totalTasks > 0
                      ? (
                          (visitTypeStats.verification / totalTasks) *
                          100
                        ).toFixed(1)
                      : 0}
                    %
                  </Badge>
                </div>
              </div>
              <Progress
                value={
                  totalTasks > 0
                    ? (visitTypeStats.verification / totalTasks) * 100
                    : 0
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <span className="text-sm">{t("label.legal_notice")}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {visitTypeStats.legal_notice}
                  </span>
                  <Badge variant="outline">
                    {totalTasks > 0
                      ? (
                          (visitTypeStats.legal_notice / totalTasks) *
                          100
                        ).toFixed(1)
                      : 0}
                    %
                  </Badge>
                </div>
              </div>
              <Progress
                value={
                  totalTasks > 0
                    ? (visitTypeStats.legal_notice / totalTasks) * 100
                    : 0
                }
                className="h-2"
              />

              <div className="flex items-center justify-between">
                <span className="text-sm">{t("label.field_visit_analytics_asset_check")}</span>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {visitTypeStats.asset_check}
                  </span>
                  <Badge variant="outline">
                    {totalTasks > 0
                      ? (
                          (visitTypeStats.asset_check / totalTasks) *
                          100
                        ).toFixed(1)
                      : 0}
                    %
                  </Badge>
                </div>
              </div>
              <Progress
                value={
                  totalTasks > 0
                    ? (visitTypeStats.asset_check / totalTasks) * 100
                    : 0
                }
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

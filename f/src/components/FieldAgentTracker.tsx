import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useHardCollectionContext } from "@/contexts/HardCollectionContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { FieldAgent } from "@/types/hardCollection";
import {
    AlertTriangle,
    Battery,
    Car,
    MapPin,
    Navigation,
    Phone,
    RefreshCw,
    User,
    Wifi,
    WifiOff
} from "lucide-react";
import React, { useEffect, useState } from "react";

/**
 * Field Agent Tracker Component
 *
 * Real-time tracking of field agents and their current status
 */
export const FieldAgentTracker: React.FC = () => {
  const { fieldAgents, fieldTasks } = useHardCollectionContext();
  const { t } = useLanguage();
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getAgentStatus = (agent: any) => {
    
    switch (agent.status) {
      case "active":
        return { color: "bg-green-500", text: t("message.active") };
      case "on_visit":
        return { color: "bg-blue-500", text: t("label.on_visit") };
      case "break":
        return { color: "bg-yellow-500", text: t("label.break") };
      case "offline":
        return { color: "bg-gray-500", text: t("label.offline") };
      default:
        return { color: "bg-gray-500", text: t("label.agent_tracker_status_unknown") };
    }
  };

  const getNetworkIcon = (networkStatus: string) => {
    switch (networkStatus) {
      case "online":
        return <Wifi className="h-4 w-4 text-green-600" />;
      case "poor":
        return <Wifi className="h-4 w-4 text-yellow-600" />;
      case "offline":
        return <WifiOff className="h-4 w-4 text-red-600" />;
      default:
        return <WifiOff className="h-4 w-4 text-gray-600" />;
    }
  };

  const getBatteryColor = (level: number) => {
    if (level > 50) return "text-green-600";
    if (level > 20) return "text-yellow-600";
    return "text-red-600";
  };

  const getAgentTasks = (agent: FieldAgent) => {
    const normalizedName = agent.name?.toLowerCase().trim();
    return fieldTasks.filter((task) => {
      const matchesId =
        typeof task.assignedAgentId !== "undefined" &&
        agent.id !== undefined &&
        Number(task.assignedAgentId) === Number(agent.id);
      const matchesName =
        normalizedName &&
        task.assignedAgent &&
        task.assignedAgent.toLowerCase().trim() === normalizedName;
      return matchesId || matchesName;
    });
  };

  const handleRefresh = () => {
    setLastUpdate(new Date());
    // In a real implementation, this would fetch fresh data
  };

  const handleCallAgent = (agent: any) => {
    window.open(`tel:${agent.phone}`, "_self");
  };

  const handleNavigateToAgent = (agent: any) => {
    if (agent.currentLocation) {
      const { latitude, longitude } = agent.currentLocation;
      const url = `https://maps.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, "_blank");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Car className="h-5 w-5 text-blue-600" />
            <span>{t("label.agent_tracker_title")}</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500">
              {t("label.agent_tracker_last_update")}: {lastUpdate.toLocaleTimeString()}
            </span>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {fieldAgents?.map((agent) => {
            
            const status = getAgentStatus(agent);
            const agentTasks = getAgentTasks(agent as FieldAgent);
            const derivedActiveTasks = agentTasks.filter(
              (task) =>
                task.status === "in_progress" || task.status === "scheduled",
            );
            const activeTaskCount =
              typeof agent.activeTasks === "number"
                ? agent.activeTasks
                : derivedActiveTasks.length;

            return (
              <div
                key={agent.id}
                className="border rounded-lg p-4 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className={`w-3 h-3 rounded-full ${status.color}`} />
                      <div
                        className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${status.color} animate-ping`}
                      />
                    </div>
                    <div>
                      <h4 className="font-medium">{agent.name}</h4>
                      <p className="text-sm text-gray-500">{status.text}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCallAgent(agent)}
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                    {agent.currentLocation && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleNavigateToAgent(agent)}
                      >
                        <Navigation className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Agent Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">{t("label.today_tasks")}</p>
                    <p className="font-medium">{activeTaskCount}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">{t("label.completed")}</p>
                    <p className="font-medium text-green-600">
                      {agent.completedTasks || 0}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">{t("button.agent_tracker_success")}</p>
                    <p className="font-medium">{agent.successRate || 0}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">{t("label.distance")}</p>
                    <p className="font-medium">{agent.totalDistance || 0} {t("label.km")}</p>
                  </div>
                </div>

                {/* Device Status */}
                {agent.deviceInfo && (
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Battery
                          className={`h-4 w-4 ${getBatteryColor(agent.deviceInfo.batteryLevel)}`}
                        />
                        <span className="text-xs">
                          {agent.deviceInfo.batteryLevel}%
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {getNetworkIcon(agent.deviceInfo.networkStatus)}
                        <span className="text-xs">
                          {agent.deviceInfo.networkStatus}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {t("label.v")}{agent.deviceInfo.appVersion}
                      </div>
                    </div>
                    {agent.deviceInfo.batteryLevel < 20 && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        {t("label.low_battery")}
                      </Badge>
                    )}
                  </div>
                )}

                {/* Current Location */}
                {agent.currentLocation && (
                  <div className="mt-3 p-2 bg-blue-50 rounded">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">
                          {agent.currentLocation.latitude.toFixed(6)},{" "}
                          {agent.currentLocation.longitude.toFixed(6)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {t("label.accuracy")}: {agent.currentLocation.accuracy}{t("message.m")}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(
                            agent.currentLocation.timestamp,
                          ).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Active Tasks */}
                {derivedActiveTasks.length > 0 && (
                  <div className="mt-3">
                    <h5 className="text-sm font-medium mb-2">
                      {t("label.active_tasks")}:
                    </h5>
                    <div className="space-y-1">
                      {derivedActiveTasks.slice(0, 2).map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span>{task.debtorName}</span>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              {task.status}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(
                                task.scheduledDate,
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))}
                      {derivedActiveTasks.length > 2 && (
                        <p className="text-xs text-gray-500">
                          +{derivedActiveTasks.length - 2} {t("label.more_tasks")}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Last Activity */}
                <div className="mt-3 pt-3 border-t">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{t("label.last_activity")}:</span>
                    <span>{new Date(agent.lastActivity).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {(!fieldAgents || fieldAgents.length === 0) && (
            <div className="text-center py-8">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">{t("label.no_active_agents")}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

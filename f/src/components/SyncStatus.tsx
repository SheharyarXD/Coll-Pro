import React, { useState, useEffect } from "react";
import { useSyncContext } from "../contexts/SyncContext";
import { useCrossTabSync, useNotificationSync } from "../hooks/useSyncHooks";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Separator } from "./ui/separator";
import {
  Wifi,
  WifiOff,
  Users,
  Clock,
  Bell,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

export const SyncStatus: React.FC = () => {
  const { t } = useLanguage();
  const { syncState, isOnline, lastSyncTime } = useSyncContext();
  const { tabCount, isMainTab } = useCrossTabSync();
  const { notifications, removeNotification } = useNotificationSync();
  const [showDetails, setShowDetails] = useState(false);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const getStatusColor = () => {
    if (!isOnline) return "destructive";
    if (Date.now() - lastSyncTime > 60000) return "warning";
    return "success";
  };

  const getStatusIcon = () => {
    if (!isOnline) return <WifiOff className="w-4 h-4" />;
    return <Wifi className="w-4 h-4" />;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Connection Status */}
      <Badge
        variant={getStatusColor() as any}
        className="flex items-center gap-1"
      >
        {getStatusIcon()}
        <span className="text-xs">{isOnline ? "Online" : "Offline"}</span>
      </Badge>

      {/* Active Users */}
      <Badge variant="outline" className="flex items-center gap-1">
        <Users className="w-3 h-3" />
        <span className="text-xs">{syncState.activeUsers.length}</span>
      </Badge>

      {/* Tab Count */}
      <Badge variant="outline" className="flex items-center gap-1">
        <span className="text-xs">
          {t("label.tab")} {tabCount} {isMainTab && "(Main)"}
        </span>
      </Badge>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Badge variant="outline" className="flex items-center gap-1">
          <Bell className="w-3 h-3" />
          <span className="text-xs">{notifications.length}</span>
        </Badge>
      )}

      {/* Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="h-6 px-2">
            {t("button.details")}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("label.synchronization_status")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Connection Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {t("label.connection")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{t("label.status")}</span>
                  <Badge variant={getStatusColor() as any}>
                    {isOnline ? "Online" : "Offline"}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {t("label.last_sync")}
                  </span>
                  <span className="text-sm">{formatTime(lastSyncTime)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {t("label.current_page")}
                  </span>
                  <span className="text-sm">{syncState.currentPage}</span>
                </div>
              </CardContent>
            </Card>

            {/* Active Users */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {t("label.active_users_1o2p9q")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {syncState.activeUsers.length > 0 ? (
                  <div className="space-y-2">
                    {syncState.activeUsers.map((user) => (
                      <div
                        key={user.id}
                        className="flex justify-between items-center"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              user.status === "active"
                                ? "bg-green-500"
                                : user.status === "idle"
                                  ? "bg-yellow-500"
                                  : "bg-gray-500"
                            }`}
                          />
                          <span className="text-sm">{user.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">
                            {user.page}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatTime(user.lastSeen)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {t("label.no_other_active_users")}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {t("label.recent_notifications")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {notifications.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {notifications.slice(-10).map((notification) => (
                      <div
                        key={notification.id}
                        className="flex items-start gap-2 p-2 bg-muted rounded"
                      >
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{notification.message}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatTime(notification.timestamp)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => removeNotification(notification.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {t("label.no_notifications")}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Tab Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {t("label.tab_information")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {t("label.active_tabs")}
                  </span>
                  <span className="text-sm">{tabCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {t("label.main_tab")}
                  </span>
                  <Badge variant={isMainTab ? "default" : "outline"}>
                    {isMainTab ? "Yes" : "No"}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    {t("label.user_status")}
                  </span>
                  <Badge variant="outline">{syncState.userStatus}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SyncStatus;

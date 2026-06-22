import React, { useState, useEffect } from "react";
import { withPageSync } from "./withPageSync";
import {
  useFormSync,
  useFilterSync,
  useRealTimeSync,
  useNotificationSync,
  useNavigationSync,
  useSessionSync,
  usePreferencesSync,
} from "../hooks/useSyncHooks";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Switch } from "./ui/switch";
import { Textarea } from "./ui/textarea";
import { Progress } from "./ui/progress";
import {
  RefreshCw,
  Users,
  Settings,
  Bell,
  Filter,
  Database,
  Zap,
  Globe,
  Heart,
  CheckCircle,
  X,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface SyncDemoProps {
  syncData: any;
  updateSyncData: (data: any) => void;
  syncLoading: boolean;
  syncError: string | null;
  isOnline: boolean;
  lastSyncTime: number;
  refreshData: () => void;
}

const SyncDemoComponent: React.FC<SyncDemoProps> = ({
  syncData,
  updateSyncData,
  syncLoading,
  syncError,
  isOnline,
  lastSyncTime,
  refreshData,
}) => {
  const { t } = useLanguage();
  const { formData, updateFormData, resetForm } = useFormSync("demo-form");
  const { filters, updateFilter, clearFilters } = useFilterSync("demo-filters");
  const { data: realtimeData, updateData: updateRealtimeData } =
    useRealTimeSync("demo-realtime");
  const { notifications, addNotification, removeNotification } =
    useNotificationSync();
  const { activeUsers, navigateAndSync } = useNavigationSync();
  const { userStatus, updateUserStatus } = useSessionSync();
  const { preferences, updatePreference } = usePreferencesSync();

  const [demoCounter, setDemoCounter] = useState(0);
  const [progress, setProgress] = useState(0);

  // Simulate progress
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev >= 100 ? 0 : prev + 10;
        updateSyncData({ progress: newProgress });
        return newProgress;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [updateSyncData]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addNotification({
      type: "success",
      message: "Form data synchronized across all tabs!",
    });
  };

  const handleFilterChange = (key: string, value: string) => {
    updateFilter(key, value);
    addNotification({
      type: "info",
      message: `Filter "${key}" updated to "${value}"`,
    });
  };

  const simulateRealtimeUpdate = () => {
    const newData = {
      timestamp: Date.now(),
      randomValue: Math.floor(Math.random() * 1000),
      userAction: "Simulated update",
      counter: demoCounter + 1,
    };

    updateRealtimeData(newData);
    setDemoCounter((prev) => prev + 1);

    addNotification({
      type: "success",
      message: `Real-time update #${demoCounter + 1} sent to all tabs`,
    });
  };

  const statusColors = {
    active: "bg-green-500",
    idle: "bg-yellow-500",
    away: "bg-red-500",
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("label.synchronization_demo_cu9883")}
          </h1>
          <p className="text-muted-foreground mt-2">
            {t("label.demonstrates_real_time_synchronization_across_all_browser_ta")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={refreshData} disabled={syncLoading}>
            <RefreshCw
              className={`w-4 h-4 mr-2 ${syncLoading ? "animate-spin" : ""}`}
            />
            {t("button.refresh_all_data")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Form Synchronization */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-base font-medium">{t("label.form_sync")}</CardTitle>
            <Settings className="w-4 h-4 ml-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleFormSubmit} className="space-y-3">
              <div>
                <Label htmlFor="name">{t("label.name")}</Label>
                <Input
                  id="name"
                  value={formData.name || ""}
                  onChange={(e) => updateFormData("name", e.target.value)}
                  placeholder={t("label.enter_your_name")}
                />
              </div>
              <div>
                <Label htmlFor="email">{t("label.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => updateFormData("email", e.target.value)}
                  placeholder={t("label.enter_your_email")}
                />
              </div>
              <div>
                <Label htmlFor="priority">{t("label.priority")}</Label>
                <Select
                  value={formData.priority || ""}
                  onValueChange={(value) => updateFormData("priority", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("label.hard_collection_dialogs_case_details_placeholders_priority")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t("label.low")}</SelectItem>
                    <SelectItem value="medium">{t("label.medium")}</SelectItem>
                    <SelectItem value="high">{t("label.high")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm" className="flex-1">
                  {t("button.save")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetForm}
                >
                  {t("button.reset")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Filter Synchronization */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-base font-medium">{t("label.filter_sync")}</CardTitle>
            <Filter className="w-4 h-4 ml-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="status-filter">{t("label.status_filter")}</Label>
              <Select
                value={filters.status || ""}
                onValueChange={(value) => handleFilterChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.all_statuses")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{t("message.active")}</SelectItem>
                  <SelectItem value="inactive">{t("label.inactive")}</SelectItem>
                  <SelectItem value="pending">{t("label.pending")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="category-filter">{t("label.category_filter")}</Label>
              <Select
                value={filters.category || ""}
                onValueChange={(value) => handleFilterChange("category", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("label.placeholder_all_categories")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="debt">{t("label.debt_collection")}</SelectItem>
                  <SelectItem value="payment">{t("label.payment")}</SelectItem>
                  <SelectItem value="contact">{t("label.contact")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="date-range">{t("button.date_range")}</Label>
              <Input
                id="date-range"
                type="date"
                value={filters.dateRange || ""}
                onChange={(e) =>
                  handleFilterChange("dateRange", e.target.value)
                }
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="w-full"
            >
              {t("button.clear_all_filters")}
            </Button>
            <div className="text-sm text-muted-foreground">
              {t("label.active_filters")} {Object.keys(filters).length}
            </div>
          </CardContent>
        </Card>

        {/* Real-time Data Sync */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-base font-medium">
              {t("label.real_time_sync")}
            </CardTitle>
            <Zap className="w-4 h-4 ml-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t("label.progress")}</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="text-sm">
                <div className="flex justify-between">
                  <span>{t("label.counter")}</span>
                  <span className="font-mono">{demoCounter}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("label.random")}</span>
                  <span className="font-mono">
                    {realtimeData?.randomValue || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("label.last_update_47xqex")}</span>
                  <span className="text-xs text-muted-foreground">
                    {realtimeData?.timestamp
                      ? new Date(realtimeData.timestamp).toLocaleTimeString()
                      : "Never"}
                  </span>
                </div>
              </div>
            </div>
            <Button onClick={simulateRealtimeUpdate} className="w-full">
              <Database className="w-4 h-4 mr-2" />
              {t("button.simulate_update")}
            </Button>
          </CardContent>
        </Card>

        {/* User Session Sync */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-base font-medium">
              {t("label.session_sync")}
            </CardTitle>
            <Users className="w-4 h-4 ml-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">{t("label.your_status")}</span>
                <Badge variant="outline" className="flex items-center gap-1">
                  <div
                    className={`w-2 h-2 rounded-full ${statusColors[userStatus]}`}
                  />
                  {userStatus}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {["active", "idle", "away"].map((status) => (
                  <Button
                    key={status}
                    variant={userStatus === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateUserStatus(status as any)}
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <div className="text-sm font-medium">
                {t("label.active_users")} {activeUsers.length}
              </div>
              <div className="space-y-1">
                {activeUsers.slice(0, 3).map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>{user.name}</span>
                    <Badge variant="outline" className="h-5">
                      {user.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferences Sync */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-base font-medium">{t("label.preferences")}</CardTitle>
            <Settings className="w-4 h-4 ml-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="dark-mode">{t("label.dark_mode")}</Label>
                <Switch
                  id="dark-mode"
                  checked={preferences.darkMode || false}
                  onCheckedChange={(checked) =>
                    updatePreference("darkMode", checked)
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="notifications">{t("label.notifications")}</Label>
                <Switch
                  id="notifications"
                  checked={preferences.notifications !== false}
                  onCheckedChange={(checked) =>
                    updatePreference("notifications", checked)
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-sync">{t("label.auto_sync")}</Label>
                <Switch
                  id="auto-sync"
                  checked={preferences.autoSync !== false}
                  onCheckedChange={(checked) =>
                    updatePreference("autoSync", checked)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="theme">{t("label.theme")}</Label>
                <Select
                  value={preferences.theme || "light"}
                  onValueChange={(value) => updatePreference("theme", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">{t("label.light")}</SelectItem>
                    <SelectItem value="dark">{t("label.dark")}</SelectItem>
                    <SelectItem value="auto">{t("button.auto")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-base font-medium">
              {t("label.notifications")}
            </CardTitle>
            <Bell className="w-4 h-4 ml-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Button
                size="sm"
                className="w-full"
                onClick={() =>
                  addNotification({
                    type: "info",
                    message: "Test notification sent to all tabs!",
                  })
                }
              >
                {t("button.send_test_notification")}
              </Button>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {notifications.slice(-3).map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-start gap-2 p-2 bg-muted rounded text-sm"
                  >
                    <div className="flex-1">
                      <p className="text-xs">{notification.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(notification.timestamp).toLocaleTimeString()}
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
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            {t("label.connection_status")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-2xl font-bold">
                {isOnline ? (
                  <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                ) : (
                  <X className="w-6 h-6 text-red-500 mx-auto" />
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {isOnline ? "Online" : "Offline"}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold">{activeUsers.length}</div>
              <div className="text-sm text-muted-foreground">{t("label.active_users_1o2p9q")}</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold">{notifications.length}</div>
              <div className="text-sm text-muted-foreground">{t("label.notifications")}</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold">
                {Object.keys(filters).length}
              </div>
              <div className="text-sm text-muted-foreground">
                {t("label.active_filters_tago9t")}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Export the component with page synchronization
export const SyncDemo = withPageSync(SyncDemoComponent, {
  dataKey: "sync-demo",
  autoRefresh: true,
  refreshInterval: 15000,
  showSyncStatus: true,
  enableNotifications: true,
  syncFormData: true,
  syncFilters: true,
});

export default SyncDemo;

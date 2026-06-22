import React, { useState, useEffect } from "react";
import { smsApi } from "@/lib/sms-api";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { Badge } from "./ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Link,
  RefreshCw,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Activity,
  Clock,
  AlertCircle,
  Zap,
  Database,
  Settings,
} from "lucide-react";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import { useLanguage } from "../contexts/LanguageContext";

interface ApiConnection {
  id: string;
  name: string;
  provider: string;
  apiKey: string;
  apiSecret: string;
  endpoint: string;
  status: "active" | "inactive" | "error";
  lastUsed: Date;
  requestCount: number;
  rateLimitRemaining: number;
  rateLimitReset: Date;
  createdAt: Date;
  webhookUrl?: string;
}

interface ConnectionLog {
  id: string;
  connection: { id: number; name: string };
  event: "request" | "response" | "error";
  method: string;
  endpoint: string;
  status: number;
  duration: number;
  details?: string;
  timestamp: string;
}

// -------------------
// Component
// -------------------
const SmsForAiApiRegistration: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();

  const [apiDetails, setApiDetails] = useState({
    name: "",
    apiKey: "",
    apiSecret: "",
    provider: "",
    endpoint: "",
    webhookUrl: "",
  });

  const [connections, setConnections] = useState<ApiConnection[]>([]);
  const [connectionLogs, setConnectionLogs] = useState<ConnectionLog[]>([]);
  const [selectedConnection, setSelectedConnection] = useState<string | null>(
    null,
  );
  const [showApiKeys, setShowApiKeys] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [testing, setTesting] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("register");
  const [loading, setLoading] = useState(false);

  // -------------------
  // Fetch connections & logs
  // -------------------
  const fetchConnections = async () => {
    
    try {
      setLoading(true);
      const data: any = await smsApi.list();
      setConnections(
        data.map((conn: any) => ({
          id: String(conn.id),
          name: conn.name,
          provider: conn.provider,
          apiKey: conn.apiKey,
          apiSecret: conn.apiSecret,
          endpoint: conn.endpoint,
          status: conn.isActive ? "active" : "inactive",
          lastUsed: new Date(conn.updated_at || Date.now()),
          requestCount: Math.floor(Math.random() * 2000),
          rateLimitRemaining: Math.floor(800 + Math.random() * 200),
          rateLimitReset: new Date(Date.now() + 3600 * 1000),
          createdAt: new Date(conn.created_at || Date.now()),
          webhookUrl: conn.webhookUrl || "",
        })),
      );
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: t("message.failed_to_load_connections"),
        description:
          error.response?.data?.message || "Unable to fetch SMS connections.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async (connectionId?: number) => {
    
    try {
      const logs = await smsApi.getLogs(connectionId);
      setConnectionLogs(Array.isArray(logs) ? logs : []);
    } catch (err: any) {
      console.error("Failed to load logs:", err);
      toast({
        variant: "destructive",
        title: t("message.failed_to_load_logs"),
        description: err.response?.data?.message || "Unable to fetch SMS logs.",
      });
    }
  };

  useEffect(() => {
    fetchConnections();
    fetchLogs();
  }, []);

  // -------------------
  // Handlers
  // -------------------
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setApiDetails((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    
    if (!apiDetails.name || !apiDetails.apiKey || !apiDetails.provider) {
      toast({
        variant: "destructive",
        title: t("message.validation_error"),
        description: t("message.please_fill_in_all_required_fields_before_saving"),
      });
      return;
    }

    try {
      const newConnection = await smsApi.create(apiDetails);
      toast({
        title: t("message.connection_created"),
        description: `${newConnection.name} registered successfully.`,
      });
      setApiDetails({
        name: "",
        apiKey: "",
        apiSecret: "",
        provider: "",
        endpoint: "",
        webhookUrl: "",
      });
      await fetchConnections();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: t("message.error"),
        description:
          err.response?.data?.message || "Failed to save SMS connection.",
      });
    }
  };

  const handleDelete = async (connectionId: string) => {
    
    if (confirm("Are you sure you want to delete this connection?")) {
      try {
        await smsApi.remove(Number(connectionId));
        toast({
          title: t("message.connection_deleted"),
          description: t("message.the_selected_connection_has_been_removed_successfully"),
        });
        setConnections((prev) => prev.filter((c) => c.id !== connectionId));
      } catch {
        toast({
          variant: "destructive",
          title: t("message.failed_to_delete"),
          description: t("message.unable_to_delete_the_selected_connection"),
        });
      }
    }
  };

  const handleTest = async (connectionId: string) => {
    
    setTesting(connectionId);
    try {
      await smsApi.test(Number(connectionId));
      toast({
        title: t("message.connection_successful"),
        description: t("message.api_test_succeeded_without_errors"),
      });
      setConnections((prev) =>
        prev.map((conn) =>
          conn.id === connectionId
            ? { ...conn, status: "active", lastUsed: new Date() }
            : conn,
        ),
      );
      await fetchLogs();
    } catch {
      toast({
        variant: "destructive",
        title: t("message.connection_failed"),
        description: t("message.unable_to_reach_the_api_endpoint"),
      });
    } finally {
      setTesting(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4" />;
      case "inactive":
        return <Clock className="h-4 w-4" />;
      case "error":
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const timeAgo = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  // -------------------
  // UI
  // -------------------
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t("label.sms_for_ai_api_management")}</h2>
          <p className="text-gray-600">
            {t("label.manage_your_ai_api_connections_and_monitor_their_usage")}
          </p>
        </div>
        <Button variant="outline" onClick={fetchConnections} disabled={loading}>
          {loading ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          {t("button.refresh")}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="register">{t("label.register_api")}</TabsTrigger>
          <TabsTrigger value="connections">{t("label.view_connections")}</TabsTrigger>
          <TabsTrigger value="logs">{t("label.activity_logs")}</TabsTrigger>
          <TabsTrigger value="settings">{t("button.settings_title")}</TabsTrigger>
        </TabsList>

        {/* ✅ Register API Tab */}
        <TabsContent value="register" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>{t("label.register_new_api_connection")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t("label.connection_name")}</Label>
                  <Input
                    id="name"
                    placeholder={t("label.e_g_openai_chatgpt")}
                    value={apiDetails.name}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="provider">{t("label.provider")}</Label>
                  <Select
                    value={apiDetails.provider}
                    onValueChange={(v) =>
                      setApiDetails((p) => ({ ...p, provider: v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("label.select_provider")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OpenAI">{t("label.openai")}</SelectItem>
                      <SelectItem value="Anthropic">
                        {t("label.anthropic_claude")}
                      </SelectItem>
                      <SelectItem value="Twilio">{t("label.twilio")}</SelectItem>
                      <SelectItem value="AWS">{t("label.aws")}</SelectItem>
                      <SelectItem value="Google">{t("label.google_cloud")}</SelectItem>
                      <SelectItem value="Custom">{t("label.custom")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="endpoint">{t("label.api_endpoint")}</Label>
                <Input
                  id="endpoint"
                  placeholder={t("label.https_api_example_com_v1")}
                  value={apiDetails.endpoint}
                  onChange={handleInputChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="apiKey">{t("label.api_key")}</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    placeholder={t("label.your_api_key")}
                    value={apiDetails.apiKey}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apiSecret">{t("label.api_secret_token")}</Label>
                  <Input
                    id="apiSecret"
                    type="password"
                    placeholder={t("label.your_api_secret")}
                    value={apiDetails.apiSecret}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="webhookUrl">{t("label.webhook_url_optional")}</Label>
                <Input
                  id="webhookUrl"
                  placeholder={t("label.https_your_app_com_webhook")}
                  value={apiDetails.webhookUrl}
                  onChange={handleInputChange}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    setApiDetails({
                      name: "",
                      apiKey: "",
                      apiSecret: "",
                      provider: "",
                      endpoint: "",
                      webhookUrl: "",
                    })
                  }
                >
                  {t("button.clear")}
                </Button>
                <Button onClick={handleSave}>
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.register_connection")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ✅ View Connections Tab */}
        <TabsContent value="connections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Link className="h-5 w-5" />
                <span>{t("label.api_connections")}{connections.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {connections.length === 0 ? (
                <div className="text-center py-8">
                  <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {t("label.no_api_connections_registered_yet")}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {connections.map((c) => (
                    <div key={c.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h3 className="font-semibold">{c.name}</h3>
                            <p className="text-sm text-gray-600">
                              {c.provider}
                            </p>
                          </div>
                          <Badge className={getStatusColor(c.status)}>
                            {getStatusIcon(c.status)}{" "}
                            <span className="ml-1 capitalize">{c.status}</span>
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTest(c.id)}
                            disabled={testing === c.id}
                          >
                            {testing === c.id ? (
                              <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                              <Zap className="h-4 w-4" />
                            )}
                            {t("button.test")}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setShowApiKeys((prev) => ({
                                ...prev,
                                [c.id]: !prev[c.id],
                              }))
                            }
                          >
                            {showApiKeys[c.id] ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(c.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-gray-600">{t("label.endpoint")}</p>
                          <p className="font-mono break-all">{c.endpoint}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t("label.last_used")}</p>
                          <p>{timeAgo(c.lastUsed)}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t("label.request_count")}</p>
                          <p>{c.requestCount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t("label.rate_limit")}</p>
                          <p>{c.rateLimitRemaining}/1000</p>
                        </div>
                      </div>

                      {showApiKeys[c.id] && (
                        <div className="mt-3 bg-gray-50 rounded p-3">
                          <p className="font-mono break-all text-sm">
                            <strong>{t("label.key_1e1uj")}</strong> {c.apiKey}
                          </p>
                          <p className="font-mono break-all text-sm">
                            <strong>{t("label.secret")}</strong> {c.apiSecret}
                          </p>
                          {c.webhookUrl && (
                            <p className="font-mono break-all text-sm">
                              <strong>{t("label.webhook")}</strong> {c.webhookUrl}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ✅ Activity Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>{t("label.activity_logs_p4e2fs")}{connectionLogs.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Select
                    value={selectedConnection || ""}
                    onValueChange={(value) => {
                      setSelectedConnection(value);
                      fetchLogs(value ? Number(value) : undefined);
                    }}
                  >
                    <SelectTrigger className="w-64">
                      <SelectValue placeholder={t("label.filter_by_connection")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t("label.all_connections")}</SelectItem>
                      {connections.map((conn) => (
                        <SelectItem key={conn.id} value={conn.id}>
                          {conn.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      fetchLogs(
                        selectedConnection
                          ? Number(selectedConnection)
                          : undefined,
                      )
                    }
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    {t("button.refresh_logs")}
                  </Button>
                </div>

                <div className="rounded-md border overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-2 text-left">{t("label.timestamp")}</th>
                        <th className="px-4 py-2 text-left">{t("label.connection")}</th>
                        <th className="px-4 py-2 text-left">{t("label.event")}</th>
                        <th className="px-4 py-2 text-left">{t("label.method")}</th>
                        <th className="px-4 py-2 text-left">{t("label.endpoint")}</th>
                        <th className="px-4 py-2 text-left">{t("label.status")}</th>
                        <th className="px-4 py-2 text-left">{t("label.duration_ms")}</th>
                        <th className="px-4 py-2 text-left">{t("button.details")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {connectionLogs.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="text-center text-gray-500 py-4"
                          >
                            {t("label.no_logs_available")}
                          </td>
                        </tr>
                      ) : (
                        connectionLogs.map((log) => (
                          <tr
                            key={log.id}
                            className="border-b hover:bg-gray-50"
                          >
                            <td className="px-4 py-2">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="px-4 py-2">
                              {log.connection?.name || "Unknown"}
                            </td>
                            <td className="px-4 py-2">
                              <Badge
                                variant={
                                  log.event === "error"
                                    ? "destructive"
                                    : "default"
                                }
                              >
                                {log.event}
                              </Badge>
                            </td>
                            <td className="px-4 py-2">{log.method}</td>
                            <td className="px-4 py-2">{log.endpoint}</td>
                            <td className="px-4 py-2">
                              <Badge
                                variant={
                                  log.status >= 400 ? "destructive" : "default"
                                }
                              >
                                {log.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-2">{log.duration}</td>
                            <td className="px-4 py-2 truncate max-w-xs">
                              {log.details}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>{t("label.api_settings")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>{t("label.auto_retry_failed_requests")}</Label>
                    <p className="text-sm text-gray-600">
                      {t("label.automatically_retry_failed_api_calls")}
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>{t("label.rate_limit_monitoring")}</Label>
                    <p className="text-sm text-gray-600">
                      {t("label.monitor_and_respect_api_rate_limits")}
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>{t("label.enable_webhooks")}</Label>
                    <p className="text-sm text-gray-600">
                      {t("label.receive_webhook_notifications")}
                    </p>
                  </div>
                  <Switch />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="timeout">{t("label.request_timeout_seconds")}</Label>
                  <Input
                    id="timeout"
                    type="number"
                    defaultValue="30"
                    className="w-32"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="retries">{t("label.max_retries")}</Label>
                  <Input
                    id="retries"
                    type="number"
                    defaultValue="3"
                    className="w-32"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logLevel">{t("label.log_level")}</Label>
                  <Select defaultValue="info">
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="debug">{t("label.debug")}</SelectItem>
                      <SelectItem value="info">{t("button.info")}</SelectItem>
                      <SelectItem value="warn">{t("message.warning")}</SelectItem>
                      <SelectItem value="error">{t("message.error")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button>{t("button.save_settings")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SmsForAiApiRegistration;

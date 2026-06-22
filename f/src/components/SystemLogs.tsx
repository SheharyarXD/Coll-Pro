import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import BatchProcessingLogs from '@/components/BatchProcessingLogs';
import {
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
  Info,
  AlertCircle,
  CheckCircle,
  Filter,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

interface SystemLogEntry {
  id: string;
  timestamp: string;
  level: "INFO" | "WARN" | "ERROR" | "DEBUG";
  message: string;
  source: string;
  user?: string;
}

const SystemLogs: React.FC = () => {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<SystemLogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<SystemLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [autoRefresh, setAutoRefresh] = useState(false);

  const generateMockLogs = (): SystemLogEntry[] => {
    const levels: ("INFO" | "WARN" | "ERROR" | "DEBUG")[] = [
      "INFO",
      "WARN",
      "ERROR",
      "DEBUG",
    ];
    const sources = [
      "Authentication",
      "Database",
      "API",
      "System",
      "Batch Processing",
      "Export",
    ];
    const messages = [
      "User login successful",
      "Failed login attempt detected",
      "Database connection established",
      "Database query timeout",
      "API request processed",
      "Invalid API token provided",
      "System backup completed",
      "Memory usage threshold exceeded",
      "Batch processing started",
      "Export operation completed",
      "File upload failed",
      "Cache cleared successfully",
    ];

    return Array.from({ length: 50 }, (_, i) => {
      const level = levels[Math.floor(Math.random() * levels.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const message = messages[Math.floor(Math.random() * messages.length)];
      const timestamp = new Date(
        Date.now() - Math.random() * 86400000 * 7,
      ).toISOString();

      return {
        id: `log-${i + 1}`,
        timestamp,
        level,
        message,
        source,
        user:
          Math.random() > 0.5
            ? ["admin", "manager", "collector", "system"][
            Math.floor(Math.random() * 4)
            ]
            : undefined,
      };
    }).sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  };

  const fetchLogs = async () => {
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const mockLogs = generateMockLogs();
      setLogs(mockLogs);
      setFilteredLogs(mockLogs);
    } catch (err) {
      setError(t("message.failed_to_fetch_system_logs"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(fetchLogs, 30000); // Refresh every 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  useEffect(() => {
    let filtered = logs;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (log.user &&
            log.user.toLowerCase().includes(searchTerm.toLowerCase())),
      );
    }

    // Filter by level
    if (levelFilter !== "all") {
      filtered = filtered.filter((log) => log.level === levelFilter);
    }

    setFilteredLogs(filtered);
  }, [logs, searchTerm, levelFilter]);

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "ERROR":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "WARN":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "INFO":
        return <Info className="h-4 w-4 text-blue-500" />;
      case "DEBUG":
        return <CheckCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "ERROR":
        return "bg-red-100 text-red-800 border-red-200";
      case "WARN":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "INFO":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "DEBUG":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const exportLogs = () => {
    
    const csvContent = [
      ["Timestamp", "Level", "Source", "Message", "User"].join(","),
      ...filteredLogs.map((log) =>
        [
          log.timestamp,
          log.level,
          log.source,
          `"${log.message}"`,
          log.user || "",
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `system-logs-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Batch Processing Information Section */}
      <BatchProcessingLogs />

      <Card>
        <CardHeader>
          <CardTitle>{t("label.system_logs")}</CardTitle>
          <div className="flex flex-col sm:flex-row gap-2 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("label.search_logs")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-32">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("label.all_levels")}</SelectItem>
                <SelectItem value="ERROR">{t("message.error")}</SelectItem>
                <SelectItem value="WARN">{t("message.warning")}</SelectItem>
                <SelectItem value="INFO">{t("button.info")}</SelectItem>
                <SelectItem value="DEBUG">{t("label.debug")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={autoRefresh ? "bg-green-50 border-green-200" : ""}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${autoRefresh ? "animate-spin" : ""}`}
              />
              {t("button.auto_refresh")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchLogs}
              disabled={loading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              {t("button.refresh")}
            </Button>
            <Button variant="outline" size="sm" onClick={exportLogs}>
              <Download className="h-4 w-4 mr-2" />
              {t("button.export")}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["ERROR", "WARN", "INFO", "DEBUG"].map((level) => {
              const count = logs.filter((log) => log.level === level).length;
              return (
                <Card key={level}>
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2">
                      {getLevelIcon(level)}
                      <div>
                        <p className="text-sm font-medium">{level}</p>
                        <p className="text-lg font-bold">{count}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Logs Display */}
          <Card>
            <CardHeader>
              <CardTitle>{t("label.system_logs")}</CardTitle>
              <CardDescription>
                {t("label.showing")} {filteredLogs.length} {t("label.of")} {logs.length} {t("label.log_entries")}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-6 text-center">
                  <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                  <p>{t("label.loading_system_logs")}</p>
                </div>
              ) : error ? (
                <div className="p-6 text-center text-red-500">
                  <AlertCircle className="h-6 w-6 mx-auto mb-2" />
                  <p>{error}</p>
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-1 p-4">
                    {filteredLogs.map((log, index) => (
                      <div key={log.id}>
                        <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="flex-shrink-0 mt-0.5">
                            {getLevelIcon(log.level)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge
                                variant="outline"
                                className={`text-xs ${getLevelColor(log.level)}`}
                              >
                                {log.level}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatTimestamp(log.timestamp)}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {log.source}
                              </span>
                              {log.user && (
                                <span className="text-xs text-muted-foreground">
                                  {t("label.by")} {log.user}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-foreground">{log.message}</p>
                          </div>
                        </div>
                        {index < filteredLogs.length - 1 && <Separator />}
                      </div>
                    ))}
                    {filteredLogs.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        {t("label.no_logs_found_matching_your_criteria")}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

        export default SystemLogs;

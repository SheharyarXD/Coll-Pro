import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Activity,
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Bell,
    Bookmark,
    Calendar,
    CalendarDays,
    CheckCircle,
    ChevronDown,
    Copy,
    DollarSign,
    Download,
    Edit,
    Eye,
    FileSpreadsheet,
    FileText,
    Grid,
    List,
    Mail,
    MoreHorizontal,
    Phone,
    Plus,
    RefreshCw,
    Search,
    Settings,
    Share,
    SortAsc,
    SortDesc,
    Star,
    Target,
    Trash2,
    Users,
    XCircle
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";

interface DashboardStats {
  totalDebtors: number;
  totalDebtAmount: number;
  collectionRate: number;
  activeCollectors: number;
  pendingCalls: number;
  completedCalls: number;
  emailsSent: number;
  paymentsReceived: number;
  monthlyGrowth: number;
  weeklyGrowth: number;
}

interface RecentActivity {
  id: string;
  type: "payment" | "call" | "email" | "follow_up";
  customer: string;
  amount?: number;
  status: "success" | "pending" | "failed";
  timestamp: string;
  riskLevel?: "low" | "medium" | "high"; // Added riskLevel property
  description: string;
}

interface CollectionTarget {
  month: string;
  target: number;
  achieved: number;
  percentage: number;
}

interface SelectedMetrics {
  totalDebtors: boolean;
  totalDebtAmount: boolean;
  collectionRate: boolean;
  activeCollectors: boolean;
  pendingCalls: boolean;
  completedCalls: boolean;
  emailsSent: boolean;
  paymentsReceived: boolean;
}

const DashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalDebtors: 0,
    totalDebtAmount: 0,
    collectionRate: 0,
    activeCollectors: 0,
    pendingCalls: 0,
    completedCalls: 0,
    emailsSent: 0,
    paymentsReceived: 0,
    monthlyGrowth: 0,
    weeklyGrowth: 0,
  });

  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(
    [],
  );
  const [collectionTargets, setCollectionTargets] = useState<
    CollectionTarget[]
  >([]);

  // Enhanced filter and display options
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDateRange, setSelectedDateRange] = useState("last_30_days");
  const [selectedRiskLevel, setSelectedRiskLevel] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  // Auto-refresh is disabled by design; only manual refresh is allowed
  // const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [compactMode, setCompactMode] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState<SelectedMetrics>({
    totalDebtors: true,
    totalDebtAmount: true,
    collectionRate: true,
    activeCollectors: true,
    pendingCalls: true,
    completedCalls: true,
    emailsSent: true,
    paymentsReceived: true,
  });
  const [sortBy, setSortBy] = useState<"date" | "amount" | "risk" | "status">(
    "date",
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedCollectors, setSelectedCollectors] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);

  // Sample data - replace with actual API calls
  // TODO: Replace with actual API call to fetch dashboard data
  const fetchDashboardData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      // Simulate API call
      await new Promise((resolve) =>
        setTimeout(resolve, isRefresh ? 500 : 1000),
      );

      // TODO: Replace with data fetched from API
      setStats({
        totalDebtors: 2847,
        totalDebtAmount: 1247500,
        collectionRate: 73.5,
        activeCollectors: 12,
        pendingCalls: 156,
        completedCalls: 89,
        emailsSent: 234,
        paymentsReceived: 45,
        monthlyGrowth: 12.3,
        weeklyGrowth: 2.8,
      });

      // TODO: Replace with data fetched from API, apply date range and risk level filtering on backend if possible
      setRecentActivities([
        {
          id: "1",
          type: "payment",
          customer: "John Doe",
          amount: 1500,
          status: "success",
          timestamp: "2025-07-13T13:00:00Z", // Use ISO 8601 for easier date comparison
          description: "Payment received for Account #ACC001",
          riskLevel: "low", // Added risk level for filtering demo
        },
        {
          id: "2",
          type: "call",
          customer: "Jane Smith",
          status: "pending",
          timestamp: "2025-07-13T12:00:00Z",
          description: "Follow-up call scheduled",
          riskLevel: "medium",
        },
        {
          id: "3",
          type: "email",
          customer: "Peter Jones",
          status: "success",
          timestamp: "2025-07-13T10:00:00Z",
          description: "Payment reminder sent",
          riskLevel: "low",
        },
        {
          id: "4",
          type: "follow_up",
          customer: "Alice Brown",
          status: "failed",
          timestamp: "2025-07-12T15:00:00Z",
          description: "Phone call attempt failed",
          riskLevel: "high",
        },
        {
          id: "5",
          type: "payment",
          customer: "Bob Williams",
          amount: 500,
          status: "success",
          timestamp: "2025-07-10T09:00:00Z",
          description: "Payment received for Account #ACC005",
          riskLevel: "low",
        },
        {
          id: "6",
          type: "call",
          customer: "Charlie Davis",
          status: "pending",
          timestamp: "2025-07-08T11:30:00Z",
          description: "Attempted contact",
          riskLevel: "high",
        },
      ]);

      // TODO: Replace with data fetched from API
      setCollectionTargets([
        { month: "Jan", target: 120000, achieved: 95000, percentage: 79.2 },
        { month: "Feb", target: 125000, achieved: 110000, percentage: 88.0 },
        { month: "Mar", target: 130000, achieved: 125000, percentage: 96.2 },
        { month: "Apr", target: 135000, achieved: 98000, percentage: 72.6 },
      ]);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // TODO: Implement user-friendly error handling
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLastUpdated(new Date());
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Auto-refresh removed per requirements: only initial fetch + manual refresh

  // TODO: Implement actual export functionality
  const handleExport = (format: "csv" | "pdf" | "excel") => {
    console.log(`Exporting data in ${format} format...`);
    // This would typically call an API endpoint or generate the file client-side
    // Mark as known issue: Export functionality is not fully implemented.
  };

  // Filter and sort functionality
  const getFilteredActivities = () => {
    let filtered = [...recentActivities];

    // Apply search term filter
    if (searchTerm) {
      filtered = filtered.filter(
        (activity) =>
          activity.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.description.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Apply status filter
    if (selectedStatus !== "all") {
      filtered = filtered.filter(
        (activity) => activity.status === selectedStatus,
      );
    }

    // Apply risk level filter (assuming riskLevel is added to RecentActivity interface and sample data)
    if (selectedRiskLevel !== "all") {
      filtered = filtered.filter(
        (activity) => activity.riskLevel === selectedRiskLevel,
      );
    }

    // TODO: Implement date range filtering based on selectedDateRange, dateFrom, and dateTo
    // This would require parsing the timestamp and comparing dates.
    // For now, filtering is only applied to search, status, and risk level.

    // TODO: Implement filtering by selectedCollectors

    // Sort activities
    filtered.sort((a, b) => {
      if (sortBy === "date") {
        // Ensure timestamps are comparable (e.g., ISO 8601 strings or Date objects)
        const dateA = new Date(a.timestamp).getTime();
        const dateB = new Date(b.timestamp).getTime();
        return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
      } else if (sortBy === "amount") {
        const aAmount = a.amount || 0;
        const bAmount = b.amount || 0;
        return sortDirection === "asc" ? aAmount - bAmount : bAmount - aAmount;
      } else if (sortBy === "risk") {
        // Assuming riskLevel has an order (e.g., low < medium < high)
        const riskOrder: { [key: string]: number } = {
          low: 1,
          medium: 2,
          high: 3,
        };
        const riskA = riskOrder[a.riskLevel || "low"]; // Default to low if riskLevel is missing
        const riskB = riskOrder[b.riskLevel || "low"];
        return sortDirection === "asc" ? riskA - riskB : riskB - riskA;
      }
      return 0; // Default to no sorting if sortBy is not recognized
    });

    return filtered;
  };

  const toggleMetric = (metric: keyof SelectedMetrics) => {
    setSelectedMetrics((prev) => ({
      ...prev,
      [metric]: !prev[metric],
    }));
  };

  const StatCard = ({
    title,
    value,
    change,
    icon: Icon,
    type = "positive",
  }: {
    title: string;
    value: string | number;
    change?: string;
    icon: React.ElementType;
    type?: "positive" | "negative" | "neutral";
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change && (
          <div
            className={`text-xs flex items-center ${
              type === "positive"
                ? "text-green-600"
                : type === "negative"
                  ? "text-red-600"
                  : "text-gray-600"
            }`}
          >
            {type === "positive" ? (
              <ArrowUpRight className="h-3 w-3 mr-1" />
            ) : type === "negative" ? (
              <ArrowDownRight className="h-3 w-3 mr-1" />
            ) : null}
            {change}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const ActivityIcon = ({ type }: { type: RecentActivity["type"] }) => {
    switch (type) {
      case "payment":
        return <DollarSign className="h-4 w-4 text-green-600" />;
      case "call":
        return <Phone className="h-4 w-4 text-blue-600" />;
      case "email":
        return <Mail className="h-4 w-4 text-purple-600" />;
      case "follow_up":
        return <Calendar className="h-4 w-4 text-orange-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: RecentActivity["status"]) => {
    
    switch (status) {
      case "success":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            {t("button.agent_tracker_success")}
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
            {t("label.pending")}
          </Badge>
        );
      case "failed":
        return <Badge variant="destructive">{t("message.dashboard_status_failed")}</Badge>;
      default:
        return <Badge variant="outline">{t("label.agent_tracker_status_unknown")}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            {t("label.dashboard_loading")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Notification Banner */}
      {notificationsEnabled && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">
                {t("label.daily_summary")}
              </p>
              <p className="text-sm text-blue-700">
                {t("label.dashboard_notification_pending_calls")
                  .replace("{pending}", String(stats.pendingCalls))
                  .replace("{payments}", String(stats.paymentsReceived))}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNotificationsEnabled(false)}
          >
            <XCircle className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* System Status */}
      <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">{t("label.dashboard_system_online")}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">{t("label.api_connected")}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <span className="text-sm text-gray-600">{t("label.sync_in_progress")}</span>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          {lastUpdated
            ? t("label.last_updated").replace(
                "{time}",
                lastUpdated.toLocaleTimeString(),
              )
            : null}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("button.dashboard_title")}</h1>
            <p className="text-muted-foreground">{t("label.welcome")}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchDashboardData(true)}
              disabled={refreshing}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing
                ? t("button.refreshing")
                : t("button.refresh_now")}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  {t("button.export")}
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>{t("label.export_format")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleExport("csv")}>
                  <FileText className="h-4 w-4 mr-2" />
                  {t("label.csv")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("excel")}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  {t("label.excel")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("pdf")}>
                  <FileText className="h-4 w-4 mr-2" />
                  {t("label.pdf")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  {t("button.dashboard_options_title")}
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>{t("label.view_options")}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {/* Auto-refresh toggle removed per requirement */}
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-sm">{t("label.notifications")}</span>
                  <Switch
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                  />
                </div>
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-sm">{t("label.compact_mode")}</span>
                  <Switch
                    checked={compactMode}
                    onCheckedChange={setCompactMode}
                  />
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() =>
                    setViewMode(viewMode === "grid" ? "list" : "grid")
                  }
                >
                  {viewMode === "grid" ? (
                    <List className="h-4 w-4 mr-2" />
                  ) : (
                    <Grid className="h-4 w-4 mr-2" />
                  )}
                  {viewMode === "grid" ? t("label.list_view") : t("label.grid_view")}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Bookmark className="h-4 w-4 mr-2" />
                  {t("label.save_layout")}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Share className="h-4 w-4 mr-2" />
                  {t("label.share_dashboard")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="flex flex-wrap items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-gray-500" />
            <Input
              placeholder={t("label.dashboard_search_placeholder")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>

          <Select
            value={selectedDateRange}
            onValueChange={setSelectedDateRange}
          >
            <SelectTrigger className="w-48">
              <CalendarDays className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last_7_days">
                {t("label.last7days")}
              </SelectItem>
              <SelectItem value="last_30_days">
                {t("label.last30days")}
              </SelectItem>
              <SelectItem value="last_90_days">
                {t("label.last90days")}
              </SelectItem>
              <SelectItem value="this_month">
                {t("label.dashboard_date_range_this_month")}
              </SelectItem>
              <SelectItem value="last_month">
                {t("label.dashboard_date_range_last_month")}
              </SelectItem>
              <SelectItem value="custom">
                {t("label.dashboard_date_range_custom")}
              </SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={selectedRiskLevel}
            onValueChange={setSelectedRiskLevel}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("label.all_risk_levels")}</SelectItem>
              <SelectItem value="high">{t("label.high_risk")}</SelectItem>
              <SelectItem value="medium">{t("label.medium_risk")}</SelectItem>
              <SelectItem value="low">{t("label.low_risk")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("label.all_status")}</SelectItem>
              <SelectItem value="success">{t("button.agent_tracker_success")}</SelectItem>
              <SelectItem value="pending">{t("label.pending")}</SelectItem>
              <SelectItem value="failed">{t("message.dashboard_status_failed")}</SelectItem>
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <SortAsc className="h-4 w-4 mr-2" />
                {t("button.sort")}
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>{t("label.sort_by")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSortBy("date")}>
                <Calendar className="h-4 w-4 mr-2" />
                {t("button.label_date")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("amount")}>
                <DollarSign className="h-4 w-4 mr-2" />
                {t("label.amount")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy("risk")}>
                <AlertTriangle className="h-4 w-4 mr-2" />
                {t("label.risk_level")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  setSortDirection(sortDirection === "asc" ? "desc" : "asc")
                }
              >
                {sortDirection === "asc" ? (
                  <SortDesc className="h-4 w-4 mr-2" />
                ) : (
                  <SortAsc className="h-4 w-4 mr-2" />
                )}
                {sortDirection === "asc" ? "Descending" : "Ascending"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                {t("button.customize")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-4">
                <h4 className="font-medium">{t("label.visible_metrics")}</h4>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedMetrics).map(([key, value]) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={value}
                        onCheckedChange={() =>
                          toggleMetric(key as keyof SelectedMetrics)
                        }
                      />
                      <Label htmlFor={key} className="text-sm">
                        {key
                          .replace(/([A-Z])/g, " $1")
                          .replace(/^./, (str) => str.toUpperCase())}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchTerm("");
              setSelectedDateRange("last_30_days");
              setSelectedRiskLevel("all");
              setSelectedStatus("all");
              setSortBy("date");
              setSortDirection("desc");
            }}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {t("button.clear_filters")}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div
        className={`grid gap-4 ${compactMode ? "md:grid-cols-3 lg:grid-cols-6" : "md:grid-cols-2 lg:grid-cols-4"}`}
      >
        {selectedMetrics.totalDebtors && (
          <StatCard
            title={t("label.total_debtors")}
            value={stats.totalDebtors.toLocaleString()}
            change={`+${stats.weeklyGrowth}% from last week`}
            icon={Users}
            type="positive"
          />
        )}
        {selectedMetrics.totalDebtAmount && (
          <StatCard
            title={t("label.total_debt_amount")}
            value={`${stats.totalDebtAmount.toLocaleString()}`}
            change={`+${stats.monthlyGrowth}% from last month`}
            icon={DollarSign}
            type="positive"
          />
        )}
        {selectedMetrics.collectionRate && (
          <StatCard
            title={t("label.collection_rate")}
            value={`${stats.collectionRate}%`}
            change="+2.1% from last week"
            icon={Target}
            type="positive"
          />
        )}
        {selectedMetrics.activeCollectors && (
          <StatCard
            title={t("label.active_collectors")}
            value={stats.activeCollectors}
            change="2 new this week"
            icon={Users}
            type="neutral"
          />
        )}
        {selectedMetrics.pendingCalls && (
          <StatCard
            title={t("label.pending_calls")}
            value={stats.pendingCalls}
            change="12 new today"
            icon={Phone}
            type="neutral"
          />
        )}
        {selectedMetrics.completedCalls && (
          <StatCard
            title={t("label.completed_calls")}
            value={stats.completedCalls}
            change="+15% from yesterday"
            icon={CheckCircle}
            type="positive"
          />
        )}
        {selectedMetrics.emailsSent && (
          <StatCard
            title={t("label.emails_sent")}
            value={stats.emailsSent}
            change="+8% from last week"
            icon={Mail}
            type="positive"
          />
        )}
        {selectedMetrics.paymentsReceived && (
          <StatCard
            title={t("label.payments_received")}
            value={stats.paymentsReceived}
            change="+3 from yesterday"
            icon={DollarSign}
            type="positive"
          />
        )}
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="overview">
            {t("button.overview")}
          </TabsTrigger>
          <TabsTrigger value="performance">
            {t("button.performance")}
          </TabsTrigger>
          <TabsTrigger value="activity">
            {t("label.activity")}
          </TabsTrigger>
          <TabsTrigger value="targets">
            {t("label.targets")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Daily Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  {t("label.dashboard_activities_title")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">{t("label.pending_calls")}</span>
                  </div>
                  <Badge variant="outline">{stats.pendingCalls}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{t("label.completed_calls")}</span>
                  </div>
                  <Badge
                    variant="default"
                    className="bg-green-100 text-green-800"
                  >
                    {stats.completedCalls}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-purple-600" />
                    <span className="text-sm">{t("label.emails_sent")}</span>
                  </div>
                  <Badge variant="outline">{stats.emailsSent}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{t("label.payments_received")}</span>
                  </div>
                  <Badge
                    variant="default"
                    className="bg-green-100 text-green-800"
                  >
                    {stats.paymentsReceived}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Collection Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  {t("label.dashboard_targets_title")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{t("label.monthly_target")}</span>
                    <span>73.5%</span>
                  </div>
                  <Progress value={73.5} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{t("label.weekly_target")}</span>
                    <span>85.2%</span>
                  </div>
                  <Progress value={85.2} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{t("label.daily_target")}</span>
                    <span>92.1%</span>
                  </div>
                  <Progress value={92.1} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Risk Assessment */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  {t("label.risk_assessment")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm">{t("label.high_risk")}</span>
                  </div>
                  <Badge variant="destructive">234</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm">
                      {t("label.medium_risk")}
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-yellow-100 text-yellow-800"
                  >
                    567
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">{t("label.low_risk")}</span>
                  </div>
                  <Badge
                    variant="default"
                    className="bg-green-100 text-green-800"
                  >
                    2046
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>{t("label.dashboard_collection_title")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      ${stats.totalDebtAmount.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {t("label.monthly_total")}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold">
                        {stats.collectionRate}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t("label.success_rate")}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold">
                        {stats.activeCollectors}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t("label.active_collectors")}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.top_performing_collectors")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Sarah Johnson", collections: 45, amount: 125000 },
                    { name: "Mike Chen", collections: 38, amount: 98000 },
                    { name: "Lisa Rodriguez", collections: 32, amount: 87000 },
                    { name: "David Kim", collections: 29, amount: 72000 },
                  ].map((collector, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between"
                    >
                      <div>
                        <div className="font-medium">{collector.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {collector.collections} {t("label.collections")}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">
                          ${collector.amount.toLocaleString()}
                        </div>
                        <Badge
                          variant="outline"
                          className="bg-green-100 text-green-800"
                        >
                          #{index + 1}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.quick_actions")}</CardTitle>
              </CardHeader>
              <CardContent>
                {/* TODO: Implement actual functionality for Quick Actions */}
                {/* Mark as known issue: Quick Actions are not fully implemented. */}
                <div className="space-y-2">
                  <Button className="w-full justify-start" variant="outline">
                    <Phone className="h-4 w-4 mr-2" />
                    {t("button.schedule_calls")}
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Mail className="h-4 w-4 mr-2" />
                    {t("button.send_bulk_emails")}
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Target className="h-4 w-4 mr-2" />
                    {t("button.set_monthly_target")}
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    {t("button.hard_collection_actions_generate_report")}
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    {t("button.assign_collectors")}
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    {t("button.review_high_risk")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>{t("label.performance_analytics")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      {t("label.call_success")}
                    </span>
                    <span className="font-semibold">78.5%</span>
                  </div>
                  <Progress value={78.5} className="h-2" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      {t("label.email_response")}
                    </span>
                    <span className="font-semibold">34.2%</span>
                  </div>
                  <Progress value={34.2} className="h-2" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      {t("label.dashboard_metrics_payment_promise")}
                    </span>
                    <span className="font-semibold">62.1%</span>
                  </div>
                  <Progress value={62.1} className="h-2" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      {t("label.promise_fulfillment")}
                    </span>
                    <span className="font-semibold">45.8%</span>
                  </div>
                  <Progress value={45.8} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("label.recovery_trends")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        +15.2%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t("label.vs_last_month")}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        +8.7%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t("label.vs_last_quarter")}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{t("label.best_performing_day")}</span>
                      <span className="font-semibold">{t("label.wednesday")}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>{t("label.best_performing_time")}</span>
                      <span className="font-semibold">{t("label.10_00_am_12_00_pm")}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>{t("label.most_effective_method")}</span>
                      <span className="font-semibold">{t("label.phone_calls")}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>{t("label.average_collection_time")}</span>
                      <span className="font-semibold">{t("label.14_days")}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t("label.recent_activity")}</CardTitle>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  {t("button.add_activity")}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>
                      <Edit className="h-4 w-4 mr-2" />
                      {t("label.edit_activities")}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="h-4 w-4 mr-2" />
                      {t("label.copy_to_clipboard")}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Download className="h-4 w-4 mr-2" />
                      {t("label.export_activities")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {getFilteredActivities().length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t("label.no_activities_found_matching_your_filters")}</p>
                    <Button
                      variant="outline"
                      className="mt-2"
                      onClick={() => {
                        setSearchTerm("");
                        setSelectedStatus("all");
                      }}
                    >
                      {t("button.clear_filters")}
                    </Button>
                  </div>
                ) : (
                  getFilteredActivities().map((activity) => (
                    <div
                      key={activity.id}
                      className={`flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors ${compactMode ? "py-2" : ""}`}
                    >
                      <ActivityIcon type={activity.type} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">
                              {activity.customer}
                            </div>
                            <div
                              className={`text-sm text-muted-foreground ${compactMode ? "text-xs" : ""}`}
                            >
                              {activity.description}
                            </div>
                          </div>
                          <div className="text-right">
                            {activity.amount && (
                              <div className="font-semibold text-green-600">
                                ${activity.amount.toLocaleString()}
                              </div>
                            )}
                            <div
                              className={`text-xs text-muted-foreground ${compactMode ? "text-xs" : ""}`}
                            >
                              {activity.timestamp}
                            </div>
                          </div>
                        </div>
                      </div>
                      {getStatusBadge(activity.status)}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            {t("button.view_details")}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            {t("button.edit")}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Star className="h-4 w-4 mr-2" />
                            {t("label.mark_important")}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="h-4 w-4 mr-2" />
                            {t("button.label_delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="targets" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("label.collection_targets")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {collectionTargets.map((target, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="font-medium">{target.month} 2024</div>
                      <div className="text-sm text-muted-foreground">
                        ${target.achieved.toLocaleString()} / $
                        {target.target.toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Progress value={target.percentage} className="flex-1" />
                      <div className="text-sm font-medium min-w-12">
                        {target.percentage.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardPage;

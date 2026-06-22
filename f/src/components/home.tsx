import CallingDialog from "@/components/CallingDialog.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_ENDPOINTS } from "@/constants";
import { useAuth } from "@/contexts/AuthContext.tsx";
import { CallRecord } from "@/Interfaces/CallRecord.interface.ts";
import { SummaryStats } from "@/Interfaces/DasboardInterface.ts";
import {
  DebtorSearchResult,
  defaultDebtor,
} from "@/Interfaces/DebtorInterface.ts";
import apiClient from "@/lib/api.ts";
import { formatCurrency, formatCurrencySuffix } from "@/lib/utils";
import { ApiResponse } from "@/types/api.ts";
import { CheckCircle, DollarSign, LineChart, MessageSquare, PhoneCall, PhoneOff, TrendingUp, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { User } from "../types/user";
import DashboardAccountCard from "./DashboardAccountCard";
import { useApp } from "@/contexts/AppContext.tsx";

interface HomeProps {
  currentUser: User;
}

interface RecentActivity {
  id: string;
  user: string;
  account: string;
  action: string;
  details: string;
  timestamp: string;
}

interface Account {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  totalDebt: number;
  status: "OVERDUE" | "CURRENT" | "CRITICAL";
  riskLevel: "High" | "Medium" | "Low";
  riskReason?: string;
}

export default function Home({ currentUser }: HomeProps) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { clients } = useApp();
  const [summaryStats, setSummaryStats] = useState<SummaryStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [accounts, setAccounts] = useState<DebtorSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // const [callRecords, setCallRecords] = useState<CallRecord[]>([]);
  // Calling dialog state
  const [isCallingDialogOpen, setIsCallingDialogOpen] = useState(false);
  const [debtor, setDebtor] = useState<DebtorSearchResult>(defaultDebtor);
  // Client filter state
  const [selectedClientName, setSelectedClientName] = useState<string | null>(
    null,
  );
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);

  // Check if user has role id 1 (authorized to see stats)
  const canViewStats = user?.roleId
    ? user.roleId === "1" || Number(user.roleId) === 1
    : false;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const mockRecentActivity: RecentActivity[] = [
          {
            id: "1",
            user: "John Doe",
            account: "ACC-001",
            action: "called",
            details: "Discussed payment plan",
            timestamp: "2 minutes ago",
          },
          {
            id: "2",
            user: "Jane Smith",
            account: "ACC-002",
            action: "sent SMS",
            details: "Payment reminder",
            timestamp: "15 minutes ago",
          },
          {
            id: "3",
            user: "John Doe",
            account: "ACC-003",
            action: "updated status",
            details: "Promise to pay",
            timestamp: "1 hour ago",
          },
        ];

        // Build endpoint with query parameters
        let endpoint = API_ENDPOINTS.DASHBOARD;
        const queryParams: string[] = [];

        if (user?.role_slug != "director") {
          queryParams.push(`agent_id=${user?.id}`);
        }

        // Add client_id if a client is selected
        if (selectedClientId !== null) {
          queryParams.push(`client_id=${selectedClientId}`);
        }

        if (queryParams.length > 0) {
          endpoint += `?${queryParams.join("&")}`;
        }

        const response: ApiResponse = await apiClient.get(endpoint);
        const { accounts, ...summaryStats } = response.data;
        console.log(response);
        setSummaryStats(summaryStats);
        setRecentActivity(mockRecentActivity);
        // Hide items that have been assigned to a module (soft-removed)
        const visibleAccounts = Array.isArray(accounts)
          ? accounts.filter((a: any) => a?.moduleId == null)
          : [];
        setAccounts(visibleAccounts);
      } catch (err: any) {
        setError(err.message);
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedClientId, user?.id, user?.role_slug]);

  // Filter accounts by selected client
  const filteredAccounts =
    selectedClientName === null
      ? accounts
      : accounts.filter((account) => account.client === selectedClientName);

  const handleClientFilterChange = (value: string) => {
    if (value === "all") {
      setSelectedClientName(null);
      setSelectedClientId(null);
    } else {
      setSelectedClientName(value);
      // Find the client ID from the clients array
      const client = clients.find((c) => c.clientName === value);
      setSelectedClientId(client ? Number(client.id) : null);
    }
  };

  if (loading) {
    return <div className="text-center">{t("button.common_loading")}...</div>;
  }

  if (error) {
    return (
      <div className="text-center text-destructive">
        {t("message.error")}: {error}
      </div>
    );
  }

  // Handle phone call
  const handlePhoneCall = (account: DebtorSearchResult) => {
    setDebtor(account);
    setIsCallingDialogOpen(true);
  };

  // Handle call completion with remark
  const handleCallComplete = (callData: {
    duration: number;
    remark: string;
    disposition: CallRecord["disposition"];
  }) => {
    const now = new Date();
    const startTime = new Date(now.getTime() - callData.duration * 1000);

    const newCallRecord: CallRecord = {
      id: `call_${Date.now()}`,
      phoneNumber: debtor.phoneNumber,
      callType: "outbound",
      startTime: startTime.toLocaleString(),
      endTime: now.toLocaleString(),
      duration: callData.duration,
      status: "completed",
      callerName: "Current User",
      agent: user?.name ? ` (${user?.name})` : "",
      remark: callData.remark,
      disposition: callData.disposition,
    };

    // setCallRecords(prev => [newCallRecord, ...prev]);
    setIsCallingDialogOpen(false);
  };
  console.log("Rendering main home page content"); // Added log
  return (
    <div className="space-y-4">
      {/* Client Filter at Top */}
      <div className="flex items-center justify-end">
        <Select
          value={selectedClientName ?? "all"}
          onValueChange={handleClientFilterChange}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={t("label.common_filter_by_client")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("label.common_all_clients")}</SelectItem>
            {clients.map((client) => (
              <SelectItem key={client.id} value={client.clientName}>
                {client.clientName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards - Only visible to users with role id 1 */}
      {canViewStats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.total_accounts")}
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.totalAccounts ?? "N/A"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.total_debt_outstanding")}
                </CardTitle>
              </CardHeader>
              <CardContent>
              <div className="font-bold text-lg md:text-xl">
                  {summaryStats?.totalDebtOutstanding
                    ? formatCurrencySuffix(summaryStats.totalDebtOutstanding)
                    : "N/A"}
                </div>
              </CardContent>



            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.payments_collected_today")}
                </CardTitle>
              </CardHeader>
              <CardContent>
              <div className="font-bold text-lg md:text-xl">
                  {formatCurrencySuffix(summaryStats?.paymentsCollectedToday ?? 0) ??
                    "N/A"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.new_accounts_last7_days")}
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.newAccountsLast7Days ?? "N/A"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.total_pinfl")}
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.totalPINFL ?? "N/A"}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.average_daily_collections")}
                </CardTitle>
                <LineChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.averageDailyCollections?.toLocaleString() ??
                    "N/A"}
                </div>
              </CardContent>
            </Card>
            {
              /* <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.average_call_duration")}
                </CardTitle>
                <PhoneCall className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.averageCallDuration ?? "N/A"}
                </div>
              </CardContent>
            </Card> */
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {t("label.no_answers")}
                  </CardTitle>
                  <PhoneCall className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {summaryStats?.noAnswers ?? "N/A"}
                  </div>
                </CardContent>
              </Card>
            }
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.today_calls")}
                </CardTitle>
                <PhoneCall className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.todayCalls ?? "N/A"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.online_staff")}
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.onlineStaff ?? "N/A"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.connected_calls")}
                </CardTitle>
                <PhoneCall className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.connectedCalls ?? "N/A"}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.success_rate")}
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.successRate ?? "N/A"}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.failed_calls")}
                </CardTitle>
                <PhoneOff className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.failedCalls ?? "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.sms_sent")}
                </CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.smsSent ?? "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.ptp")}
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.ptp ?? "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">   {t("label.unique_phone_numbers")}</CardTitle>
                <PhoneCall className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summaryStats?.uniquePhoneNumbers ?? 'N/A'}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.ptp_amount")}
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.ptpAmount
                    ? formatCurrency(summaryStats.ptpAmount)
                    : "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.response_rate")}
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.responseRate ?? "N/A"}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.recovery_rate")}
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.recoveryRate ?? "N/A"}%
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.collections_this_week")}
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.collectionsThisWeek
                    ? formatCurrency(summaryStats.collectionsThisWeek)
                    : "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.collections_this_month")}
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.collectionsThisMonth
                    ? formatCurrency(summaryStats.collectionsThisMonth)
                    : "N/A"}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("label.average_payment_amount")}
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {summaryStats?.averagePaymentAmount
                    ? formatCurrency(summaryStats.averagePaymentAmount)
                    : "N/A"}
                </div>
              </CardContent>
            </Card>
          </div>


        </>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{t("label.account_management")}</h2>
        </div>
        {filteredAccounts.map((account) => (
          <DashboardAccountCard
            key={account.recordNo}
            customer={account}
            totalDebtAmount={account.debtAmount || 0}
            riskInfo={{
              level: "Low",
              color: "success",
            }}
            onCaseCreated={(id) =>
              setAccounts((prev) =>
                prev.filter((a) => String(a.recordNo) !== String(id)),
              )
            }
          />
        ))}
      </div>

      {/*      <div className="space-y-4">
        <h2 className="text-xl font-bold">Recent Activity</h2>
        <Card>
          <CardContent className="p-4">
            <ul className="space-y-3">
              {recentActivity.map((activity) => (
                <li key={activity.id} className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{activity.user}</span> {activity.action} <span className="font-medium text-foreground">{activity.account}</span> - {activity.details}
                  <span className="ml-2 text-xs text-gray-500">{activity.timestamp}</span>  Placeholder for timestamp formatting
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>*/}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              {t("label.collection_trends")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Placeholder for chart or graph */}
            <div className="h-40 bg-gray-100 rounded-md flex items-center justify-center text-muted-foreground text-sm">
              {t("label.chart_placeholder")}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              {t("label.risk_score_distribution")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Placeholder for chart or graph */}
            <div className="h-40 bg-gray-100 rounded-md flex items-center justify-center text-muted-foreground text-sm">
              {t("label.chart_placeholder")}
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Calling Dialog */}
      {isCallingDialogOpen && (
        <CallingDialog
          isOpen={isCallingDialogOpen}
          onClose={() => setIsCallingDialogOpen(false)}
          contactName={debtor.name}
          phoneNumber={debtor.phoneNumber}
          accountId={debtor.recordNo}
          contactInfo={{
            email: debtor.email,
            company: debtor?.client || "",
          }}
          // Soft Collection module id (from DB: modules.id = 1)
          moduleId={1}
        />
      )}
    </div>
  );
}

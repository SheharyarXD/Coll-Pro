import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { API_ENDPOINTS } from "@/constants";
import apiClient from "@/lib/api";
import {
    Calendar,
    CheckCircle,
    Copy,
    Download,
    Eye,
    Filter,
    Loader2,
    MoreHorizontal,
    RefreshCw,
    Search,
    Settings,
    ShieldBan,
    ThumbsDown,
    Timer,
    UserCheck,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";

type ApprovalStatus = "Pending" | "Approved" | "Rejected" | "Suspended";

type FieldAgentRequest = {
  id: number;
  name: string;
  username?: string;
  phoneNumber?: string;
  role?: string;
  status?: string;
  approved?: boolean;
  createdAt?: string;
};

const statusBadgeVariant = (status: ApprovalStatus) => {
  switch (status) {
    case "Approved":
      return "success";
    case "Pending":
      return "warning";
    case "Rejected":
      return "destructive";
    case "Suspended":
      return "secondary";
    default:
      return "secondary";
  }
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";

const resolveApprovalState = (agent: FieldAgentRequest): ApprovalStatus => {
  const status = agent.status?.toLowerCase() || "";
  if (status === "rejected") return "Rejected";
  if (["suspended", "block", "blocked"].includes(status)) return "Suspended";
  if (agent.approved) return "Approved";
  return "Pending";
};

export const ApprovalsTab: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [requests, setRequests] = useState<FieldAgentRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | "all">("all");

  const copyToClipboard = async (value: string, label: string) => {
    
    try {
      if (!value) {
        throw new Error("Nothing to copy");
      }

      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      toast({ title: `${label} copied` });
    } catch (err) {
      toast({
        title: t("message.copy_failed"),
        description: err instanceof Error ? err.message : "Unable to copy",
        variant: "destructive",
      });
    }
  };

  const fetchApprovals = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<FieldAgentRequest[]>(API_ENDPOINTS.FIELD_AGENT_APPROVALS);
      if (response.success && response.data) {
        setRequests(response.data);
      } else {
        setError(response.error || "Unable to load user approvals.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load user approvals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleApproval = async (id: number, approve: boolean) => {
    
    setActionLoading(id);
    try {
      const response = await apiClient.patch<FieldAgentRequest>(
        API_ENDPOINTS.FIELD_AGENT_APPROVAL(id),
        { approved: approve },
      );

      if (!response.success) {
        throw new Error(response.error || "Unable to update approval status");
      }

      const updatedAgent = response.data;
      if (!updatedAgent) {
        throw new Error("Field agent data missing from response");
      }

      setRequests((prev) =>
        prev.map((agent) => (agent.id === updatedAgent.id ? updatedAgent : agent)),
      );

      toast({
        title: approve ? "Field agent approved" : "Field agent rejected",
        variant: approve ? "default" : "destructive",
      });
    } catch (err) {
      toast({
        title: t("message.approval_update_failed"),
        description:
          err instanceof Error ? err.message : "Unable to update approval status",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const counts = useMemo<{
    pending: number;
    approved: number;
    rejected: number;
    suspended: number;
    thisWeek: number;
  }>(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);

    return requests.reduce(
      (acc, agent) => {
        const state = resolveApprovalState(agent);
        if (state === "Pending") acc.pending += 1;
        if (state === "Approved") acc.approved += 1;
        if (state === "Rejected") acc.rejected += 1;
        if (state === "Suspended") acc.suspended += 1;

        const createdAt = agent.createdAt ? new Date(agent.createdAt) : null;
        if (createdAt && createdAt >= weekAgo) {
          acc.thisWeek += 1;
        }

        return acc;
      },
      { pending: 0, approved: 0, rejected: 0, suspended: 0, thisWeek: 0 },
    );
  }, [requests]);

  const kpis = useMemo(
    () => [
      {
        title: "Pending",
        value: counts.pending,
        icon: <Timer className="h-6 w-6" />, 
        cardClassName:
          "bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-l-4 border-l-orange-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-orange-600",
      },
      {
        title: "Approved",
        value: counts.approved,
        icon: <CheckCircle className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-green-500/10 to-green-600/5 border-l-4 border-l-green-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-green-600",
      },
      {
        title: "Rejected",
        value: counts.rejected,
        icon: <ThumbsDown className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-red-500/10 to-red-600/5 border-l-4 border-l-red-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-red-600",
      },
      {
        title: "Suspended",
        value: counts.suspended,
        icon: <ShieldBan className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-slate-500/10 to-slate-600/5 border-l-4 border-l-slate-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-slate-600",
      },
      {
        title: "This Week",
        value: counts.thisWeek,
        icon: <UserCheck className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-l-4 border-l-blue-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-blue-600",
      },
    ],
    [counts],
  );

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((agent) => {
      const state = resolveApprovalState(agent);
      const matchesStatus = statusFilter === "all" || state === statusFilter;
      const matchesSearch =
        !term ||
        agent.name.toLowerCase().includes(term) ||
        agent.phoneNumber?.toLowerCase().includes(term) ||
        agent.username?.toLowerCase().includes(term) ||
        String(agent.id).includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [requests, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <Card key={kpi.title} className={kpi.cardClassName}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-cyan-400 mb-2">{kpi.title}</p>
                  <p className="text-4xl font-bold text-cyan-400 mb-1">{kpi.value}</p>
                </div>
                <div className="bg-white rounded-2xl p-3 shadow-sm">
                  <span className={kpi.iconClassName}>{kpi.icon}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main panel */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck className="h-5 w-5 text-muted-foreground" />
                {t("label.mobile_user_approvals")}
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("label.review_and_manage_mobile_user_registration_requests")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <Button variant="outline" className="gap-2" type="button">
                <Download className="h-4 w-4" />
                {t("button.export")}
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                type="button"
                onClick={fetchApprovals}
                disabled={loading}
              >
                <RefreshCw className="h-4 w-4" />
                {t("button.refresh")}
              </Button>
              <Button variant="outline" size="icon" type="button">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder={t("label.search_by_name_phone_or_id")}
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Select defaultValue="all-departments">
                  <SelectTrigger className="h-10 w-[170px]">
                    <SelectValue placeholder={t("label.all_departments")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-departments">{t("label.all_departments")}</SelectItem>
                  </SelectContent>
                </Select>

                <Select defaultValue="all-time">
                  <SelectTrigger className="h-10 w-[130px]">
                    <SelectValue placeholder={t("label.all_time")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-time">{t("label.all_time")}</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" className="h-10 gap-2" type="button">
                  <Calendar className="h-4 w-4" />
                  {t("button.label_date")}
                </Button>

                <Button variant="outline" className="h-10 gap-2" type="button">
                  <Filter className="h-4 w-4" />
                  {t("label.name")}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <Select
                  value={statusFilter}
                  onValueChange={(value) =>
                    setStatusFilter(value as ApprovalStatus | "all")
                  }
                >
                  <SelectTrigger className="h-10 w-[140px]">
                    <SelectValue placeholder={t("label.all_status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_status")}</SelectItem>
                    <SelectItem value="Pending">{t("label.pending")}</SelectItem>
                    <SelectItem value="Approved">{t("label.approved")}</SelectItem>
                    <SelectItem value="Rejected">{t("label.rejected")}</SelectItem>
                    <SelectItem value="Suspended">{t("label.suspended")}</SelectItem>
                  </SelectContent>
                </Select>

                <Select defaultValue="all-roles">
                  <SelectTrigger className="h-10 w-[140px]">
                    <SelectValue placeholder={t("label.all_roles")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-roles">{t("label.all_roles")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Table */}
          <div className="rounded-xl border overflow-hidden">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("label.user_info")}</TableHead>
                  <TableHead>{t("label.contact")}</TableHead>
                  <TableHead>{t("label.role")}</TableHead>
                  <TableHead>{t("label.status")}</TableHead>
                  <TableHead>{t("label.registration_date")}</TableHead>
                  <TableHead className="text-right">{t("button.actions")}</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("label.loading_approvals")}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        {t("label.no_field_agent_registrations_found")}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRows.map((row) => {
                    
                    const state = resolveApprovalState(row);
                    const registrationDate = row.createdAt
                      ? new Date(row.createdAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "N/A";
                    return (
                      <TableRow key={row.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback>{initials(row.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="text-sm font-medium">{row.name}</div>
                              <div className="text-xs text-muted-foreground">{t("label.id")} {row.id}</div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">{row.phoneNumber || row.username}</div>
                            <div className="text-xs text-muted-foreground">{row.username}</div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">{row.role || "Field Agent"}</div>
                            <div className="text-xs text-muted-foreground">{t("label.registered_via_mobile")}</div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant={statusBadgeVariant(state) as any}>{state}</Badge>
                        </TableCell>

                        <TableCell>
                          <div className="text-sm">{registrationDate}</div>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" type="button">
                              <Eye className="h-4 w-4" />
                            </Button>
                            {state === "Pending" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  onClick={() => handleApproval(row.id, true)}
                                  disabled={actionLoading === row.id}
                                  aria-label={t("button.approve_field_agent")}
                                >
                                  {actionLoading === row.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  onClick={() => handleApproval(row.id, false)}
                                  disabled={actionLoading === row.id}
                                  aria-label={t("button.reject_field_agent")}
                                >
                                  <ThumbsDown className="h-4 w-4 text-red-600" />
                                </Button>
                              </>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  type="button"
                                  aria-label={t("button.more_actions")}
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                {state !== "Approved" && (
                                  <DropdownMenuItem
                                    onClick={() => handleApproval(row.id, true)}
                                    disabled={actionLoading === row.id}
                                  >
                                    <CheckCircle className="mr-2 h-4 w-4 text-emerald-600" />
                                    {t("button.approve")}
                                  </DropdownMenuItem>
                                )}

                                {state !== "Rejected" && (
                                  <DropdownMenuItem
                                    onClick={() => handleApproval(row.id, false)}
                                    disabled={actionLoading === row.id}
                                  >
                                    <ThumbsDown className="mr-2 h-4 w-4 text-red-600" />
                                    {t("button.reject")}
                                  </DropdownMenuItem>
                                )}

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                  onClick={() =>
                                    copyToClipboard(String(row.id), "User ID")
                                  }
                                >
                                  <Copy className="mr-2 h-4 w-4" />
                                  {t("label.copy_id")}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    copyToClipboard(
                                      row.phoneNumber || row.username || "",
                                      "Contact",
                                    )
                                  }
                                  disabled={!row.phoneNumber && !row.username}
                                >
                                  <Copy className="mr-2 h-4 w-4" />
                                  {t("label.copy_contact")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

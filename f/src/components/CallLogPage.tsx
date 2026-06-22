import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  Play,
  Download,
  Filter,
  X,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownLeft,
  Info,
  Search,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Copy,
  Trash2,
  Edit3,
  Eye,
  Volume2,
  BarChart3,
  Zap,
  Clock,
  Target,
  TrendingUp,
  Users,
  FileAudio,
  User,
  Zap as BoltIcon, Pause,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import apiClient from "@/lib/api.ts";
import {ApiResponse} from "@/types/api.ts";
import {formatDateTime} from "@/lib/utils.ts";
import * as XLSX from 'xlsx';
import { useLanguage } from "@/contexts/LanguageContext";
import { useApp } from "@/contexts/AppContext";
import {CompletePagination} from "@/components/ui/pagination.tsx";
import {useAudioPlayer} from "@/hooks/useAudioPlayer.ts";
import {ResumeIcon, StopIcon} from "@radix-ui/react-icons";
import {API_ENDPOINTS} from "@/constants";
import {Campaign} from "@/types/debtCollection.enhanced.ts";
import {MultiSelect} from "@/components/ui/multi-select.tsx";







interface CallLog {
  id: string;
  type: 'outgoing' | 'incoming';
  contactName: string;
  phoneNumber: string;
  agentName: string;
  duration: number;
  status: 'completed' | 'missed' | 'abandoned' | 'no_answer';
  connected: boolean;
  startTime: Date;
  endTime: Date;
  field?: string;
  disposition?: string;
  notes?: string;
  callQuality?: 'excellent' | 'good' | 'fair' | 'poor';
  tags?: string[];
  recordingUrl?: string;
  campaignId?: string;
}
interface CallLogOverview {
  id: string;
  calls: number;
  avgDuration: number;
  completed: number;
  agentName: string;
}
const CallLogPage: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const {
    playingId,
    playState,
    playAudioFile,
    pauseAudio,
    resumeAudio,
    stopAudio,
    downloadFile,
  } = useAudioPlayer();
  const { agents } = useApp();
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [overview, setOverview] = useState<CallLogOverview[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [callLogsSearch, setCallLogsSearch] = useState<string>('');
  const [callLogsTypeFilter, setCallLogsTypeFilter] = useState<string>('all');
  const [callLogsStatusFilter, setCallLogsStatusFilter] = useState<string>('all');
  const [callLogsConnectionFilter, setCallLogsConnectionFilter] = useState<string>('all');
  const [callLogsAgentFilter, setCallLogsAgentFilter] = useState<string>('all');
  const [callLogsMinDuration, setCallLogsMinDuration] = useState<string>('');
  const [selectedCampaignFilter, setSelectedCampaignFilter] = useState<string[]>([]);
  const [callLogsMaxDuration, setCallLogsMaxDuration] = useState<string>('');
  const [callLogsFromDate, setCallLogsFromDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [callLogsToDate, setCallLogsToDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showCallLogsAdvancedFilters, setShowCallLogsAdvancedFilters] = useState<boolean>(true);

  const [selectedCallLogs, setSelectedCallLogs] = useState<Set<string>>(new Set());
  const [expandedCallId, setExpandedCallId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<'date' | 'duration' | 'agent'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [callQualityFilter, setCallQualityFilter] = useState<string>('all');
  const [dispositionFilter, setDispositionFilter] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalRecord, setTotalRecord] = useState<number>(0);

  const itemsPerPage = 100;

  useEffect(() => {
    fetchCallLogs();
  }, [sortBy,sortOrder]);
  useEffect(() => {
    fetchCampaigns();
  }, []);
  const fetchCallLogsOverview = async (params: Record<string, any>) => {
    const overviewResponse: ApiResponse = await apiClient.get('/vici-dial/call-logs/overview', params);
    if(overviewResponse.success && overviewResponse.data){
      setOverview(overviewResponse.data.data);
    } else {
      console.warn('⚠️ Call logs response not successful or no data:', overviewResponse);
      setOverview([]);
    }
  }
  const fetchCampaigns = async () => {

    try {

      let endpoint: string = `${API_ENDPOINTS.CAMPAIGN}`;
      // const params = new URLSearchParams();
      // if (user?.role_slug != "director" && user?.id != null) {
      //   params.set("users.id", String(user.id));
      // }
      // const qs = params.toString();
      // if (qs) endpoint += `?${qs}`;
      const response: ApiResponse = await apiClient.get(endpoint);
      if (response.success) {
        setCampaigns(response.data);
      }
      // await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (err) {
    } finally {

    }
  };
  const fetchCallLogs = async (page = 1,exportData = false) => {
    
    try {

      setLoading(true);
      // Build query parameters for date filtering
      const params: Record<string, any> = {};
      if (callLogsFromDate) {
        params.from = callLogsFromDate;
      }
      if (callLogsToDate) {
        params.to = callLogsToDate;
      }
      if(callLogsAgentFilter != 'all'){
        params.ext = callLogsAgentFilter;
      }
      if(callLogsMinDuration){
        params.minDuration = callLogsMinDuration;
      }
      if(callLogsMaxDuration){
        params.maxDuration = callLogsMaxDuration;
      }
      if(dispositionFilter != 'all'){
        params.disposition = dispositionFilter;
      }
      if(selectedCampaignFilter.length > 0){
        params.campaignIds = selectedCampaignFilter;
      }
      if(callLogsSearch.trim() != ''){
        params.search = callLogsSearch;
      }
      if(sortBy === 'duration'){
        params.sortBy = 'length_in_sec';
      } else if(sortBy === 'agent'){
        params.sortBy = 'user';
      }else{
        params.sortBy = 'call_date';
      }
      params.sortOrder = sortOrder;
      params.page = page;
      const callResponse: ApiResponse = await apiClient.get('/vici-dial/call-logs', params);


      if(callResponse.success && callResponse.data){
        // Ensure dates are properly parsed from strings to Date objects
        const formattedLogs = Array.isArray(callResponse.data.data) ? callResponse.data.data.map((log: any) => ({
          ...log,
          startTime: log.startTime ? new Date(log.startTime) : new Date(),
          endTime: log.endTime ? new Date(log.endTime) : new Date(),
          // Normalize status values to match expected types
          status: log.status === 'ANSWERED' ? 'completed' :
              log.status === 'NOANSWER' || log.status === 'BUSY' ? 'no_answer' :
                  log.status === 'ABANDON' ? 'abandoned' :
                      log.status || 'missed',
          // Ensure type is set
          type: log.type || 'outgoing',
        })) : [];

        if(exportData){
          return formattedLogs;
        }
        setCurrentPage(page);
        setCallLogs(formattedLogs);
        if (page == 1){
          setTotalRecord(callResponse.data.meta?.total || 0);
          setTotalPages(callResponse.data.meta?.totalPages || 0);
          await fetchCallLogsOverview(params);
        }
      } else {
        console.warn('⚠️ Call logs response not successful or no data:', callResponse);
        setCallLogs([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching call logs:', err);
      toast({
        title: t("message.error"),
        description: err?.message || t("message.call_log_error_fetch_failed"),
        variant: "destructive"
      });
      setCallLogs([]);
    } finally {
      setLoading(false);
    }
  };
  async function exportCallLogsXLSX(filename = "Call-Logs.xlsx", selectedData: CallLog[] = []) {
    
    let exportData: CallLog[] = selectedData;
    if(exportData.length === 0){
      // Fetch all pages SEQUENTIALLY (safe for APIs)
      for (let i = 1; i <= totalPages; i++) {
        // toast({
        //   title: t("button.in_progress"),
        //   description: ''
        // });
        const pageData = await fetchCallLogs(i, true);
        exportData.push(...pageData);
      }
    }
    // Convert logs to plain objects (NO Action Column)
    const formatted = exportData.map(log => ({
      Date: log.startTime,
      Contract: log.field || "—",
      Type: log.type,
      Connected: log.connected ? "Yes" : "No",
      AgentName: log.agentName,
      ContactName: log.contactName,
      PhoneNumber: log.phoneNumber,
      Status: log.status,
      Duration: log.duration,
      Expectation: log.duration > 0 ? `${Math.floor(Math.random() * 60)}s` : "—",
      Disposition: log.disposition || "—",
      EndTime: log.endTime,
      Account: log.field || "—",
      Notes: log.notes || "—",
      Tags: log.tags ? log.tags.join(", ") : "—",
    }));

    // Create sheet
    const sheet = XLSX.utils.json_to_sheet(formatted);

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Call Logs");

    // Export
    XLSX.writeFile(wb, filename);
    toast({
      title: t("message.export_complete"),
      description: t(selectedData.length > 0?"callLog.export.selected":"callLog.export.all", { count: exportData.length })
    });
  }

  const formatCallDuration = (seconds: number) => {
    if (seconds === 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getFilteredAndSortedLogs = () => {
    let filtered = callLogs.filter(log => {

      const matchesType =
          callLogsTypeFilter === 'all' || log.type === callLogsTypeFilter;

      const matchesStatus =
          callLogsStatusFilter === 'all' || log.status === callLogsStatusFilter;

      const matchesConnection =
          callLogsConnectionFilter === 'all' ||
          (callLogsConnectionFilter === 'connected' && log.connected) ||
          (callLogsConnectionFilter === 'disconnected' && !log.connected);

      const matchesQuality =
          callQualityFilter === 'all' || log.callQuality === callQualityFilter;

      return matchesType && matchesStatus && matchesConnection && matchesQuality;
    });

    return filtered;
  };

  const filteredLogs = getFilteredAndSortedLogs();

  const toggleSelectLog = (id: string) => {
    const newSelected = new Set(selectedCallLogs);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedCallLogs(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedCallLogs.size === filteredLogs.length) {
      setSelectedCallLogs(new Set());
    } else {
      setSelectedCallLogs(new Set(filteredLogs.map(log => log.id)));
    }
  };

  const getUniqueAgents = () => {
    return Array.from(new Set(callLogs.map(log => log.agentName)));
  };

  const getUniqueDispositions = () => {
    // return Array.from(new Set(callLogs.filter(log => log.disposition).map(log => log.disposition!)));
    return Array.from(new Set(['NA','ANSWERED','DROP']));
  };

  // const agentMetrics = getAgentMetrics();

  return (
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t("label.call_log_title")}</h1>
            <p className="text-muted-foreground mt-2">{t("label.call_log_description")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {overview.map(metrics => {
            
            const completionRate = Math.round((metrics.completed / metrics.calls) * 100);
            return (
                <Card key={metrics.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{metrics.id === 'VDAD'? 'No Answer': metrics.agentName}</p>
                        <p className="text-2xl font-bold mt-2">{metrics.calls}</p>
                        <p className="text-xs text-muted-foreground mt-1">{t("label.total_calls")}</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-blue-500/50" />
                    </div>
                    <div className="mt-4 pt-4 border-t space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("label.completed")}:</span>
                        <span className="font-semibold">{completionRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("label.avg_duration")}:</span>
                        <span className="font-semibold">{formatCallDuration(metrics.avgDuration)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
            );
          })}
        </div>

        {selectedCallLogs.size > 0 && (
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="font-medium">{t("label.call_log_selected", { count: selectedCallLogs.size })}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-100"
                        onClick={() => {
                          
                          toast({
                            title: t("button.call_log_bulk_delete_title"),
                            description: t("button.campaigns_form_description", { count: selectedCallLogs.size })
                          });
                          setSelectedCallLogs(new Set());
                        }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {t("button.delete_selected")}
                    </Button>
                    {/* <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          toast({
                            title: "Bulk Export",
                            description: `Exporting ${selectedCallLogs.size} selected call(s)...`
                          });
                        }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Selected
                    </Button> */}
                    <Button
                        size="sm"
                        variant="outline"
                       onClick={() => {
                const selected = filteredLogs.filter(log => selectedCallLogs.has(log.id));

                   exportCallLogsXLSX( "Selected-Call-Logs.xlsx",selected);
                       }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      {t("button.export_selected")}
                    </Button>
  

                  </div>
                </div>
              </CardContent>
            </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                <div>
                  <CardTitle>{t("label.call_history")}</CardTitle>
                  <CardDescription>{t("label.call_log_history_total", { count: filteredLogs.length })}</CardDescription>
                </div>
              </div>
              {/* <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    toast({
                      title: "Export Started",
                      description: "Filtered call logs are being exported..."
                    });
                  }}
              >
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button> */}
              <Button
                  size="sm"
                  variant="outline"
                   onClick={() => {
  exportCallLogsXLSX( "All-Filtered-Call-Logs.xlsx");
}}
              >
                <Download className="h-4 w-4 mr-2" />
                {t("button.export_all")}
              </Button>

            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div>
                <Label htmlFor="call-logs-search" className="text-xs">{t("button.search")}</Label>
                <Input
                    id="call-logs-search"
                    placeholder={t("label.call_log_filters_search_placeholder")}
                    value={callLogsSearch}
                    onChange={(e) => setCallLogsSearch(e.target.value)}
                    className="mt-2"
                />
              </div>
              {/*<div>
                <Label htmlFor="call-logs-type" className="text-xs">{t("label.type")}</Label>
                <Select value={callLogsTypeFilter} onValueChange={setCallLogsTypeFilter}>
                  <SelectTrigger id="call-logs-type" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.call_log_filters_all_types")}</SelectItem>
                    <SelectItem value="outgoing">{t("label.outgoing")}</SelectItem>
                    <SelectItem value="incoming">{t("label.incoming")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="call-logs-status" className="text-xs">{t("label.status")}</Label>
                <Select value={callLogsStatusFilter} onValueChange={setCallLogsStatusFilter}>
                  <SelectTrigger id="call-logs-status" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_status")}</SelectItem>
                    <SelectItem value="completed">{t("label.completed")}</SelectItem>
                    <SelectItem value="missed">{t("label.missed")}</SelectItem>
                    <SelectItem value="abandoned">{t("label.abandoned")}</SelectItem>
                    <SelectItem value="no_answer">{t("label.no_answer")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>*/}
              <div>
                <Label htmlFor="call-logs-quality" className="text-xs">{t("label.campaign")}</Label>
                <MultiSelect
                    className={'mt-2'}
                    selected={selectedCampaignFilter}
                    options={campaigns}
                    onChange={setSelectedCampaignFilter}
                    placeholder={`${t('label.select')} ${t('label.campaign')}`}
                />
              </div>
              <div>
                <Label htmlFor="call-logs-disposition" className="text-xs">{t("label.disposition")}</Label>
                <Select value={dispositionFilter} onValueChange={setDispositionFilter}>
                  <SelectTrigger id="call-logs-disposition" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("label.all_disposition")}</SelectItem>
                    {getUniqueDispositions().map(disp => (
                        <SelectItem key={disp} value={disp}>
                          {disp.replace(/_/g, ' ').charAt(0).toUpperCase() + disp.slice(1).replace(/_/g, ' ')}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => fetchCallLogs()}
                >
                  <Search className="h-4 w-3 mr-2" />
                  {t("button.search")}
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowCallLogsAdvancedFilters(!showCallLogsAdvancedFilters)}
                >
                  <Filter className="h-4 w-2 mr-2" />
                  {t("button.common_more")}
                </Button>
              </div>
            </div>

            {showCallLogsAdvancedFilters && (
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-muted rounded-lg border">
                  <div>
                    <Label htmlFor="call-logs-agent" className="text-xs">{t("button.agent")}</Label>
                    <Select value={callLogsAgentFilter} onValueChange={setCallLogsAgentFilter}>
                      <SelectTrigger id="call-logs-agent" className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("label.all_agents")}</SelectItem>
                        {agents
                            .filter((agent) => agent.ext)
                            .map((agent) => (
                              <SelectItem key={agent.id} value={agent.ext as string}>
                                {agent.name}
                              </SelectItem>
                            ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="call-logs-from-date" className="text-xs">{t("label.from_date")}</Label>
                    <Input
                        id="call-logs-from-date"
                        type="date"
                        value={callLogsFromDate}
                        onChange={(e) => setCallLogsFromDate(e.target.value)}
                        className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="call-logs-to-date" className="text-xs">{t("label.to_date")}</Label>
                    <Input
                        id="call-logs-to-date"
                        type="date"
                        value={callLogsToDate}
                        onChange={(e) => setCallLogsToDate(e.target.value)}
                        className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="call-logs-min-duration" className="text-xs">{t("label.min_duration")}</Label>
                    <Input
                        id="call-logs-min-duration"
                        type="number"
                        placeholder={t("label.0")}
                        value={callLogsMinDuration}
                        onChange={(e) => setCallLogsMinDuration(e.target.value)}
                        className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="call-logs-max-duration" className="text-xs">{t("label.max_duration")}</Label>
                    <Input
                        id="call-logs-max-duration"
                        type="number"
                        placeholder={t("label.999")}
                        value={callLogsMaxDuration}
                        onChange={(e) => setCallLogsMaxDuration(e.target.value)}
                        className="mt-2"
                    />
                  </div>
                  <div className="flex gap-2 items-end">
                    <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          
                          setCallLogsTypeFilter('all');
                          setSelectedCampaignFilter([]);
                          setCallLogsStatusFilter('all');
                          setCallLogsConnectionFilter('all');
                          setCallLogsAgentFilter('all');
                          setCallLogsMinDuration('');
                          setCallLogsMaxDuration('');
                          setCallLogsFromDate('');
                          setCallLogsToDate('');
                          setCallLogsSearch('');
                          setCallQualityFilter('all');
                          setDispositionFilter('all');
                          setCurrentPage(1);
                          toast({
                            title: t("button.call_log_filters_reset_title"),
                            description: t("button.call_log_filters_reset_description")
                          });
                        }}
                    >
                      <X className="h-4 w-4 mr-2" />
                      {t("button.reset")}
                    </Button>
                  </div>
                </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <div className="text-sm text-muted-foreground">
                {t("label.sort_by")}:
                <Button
                    size="sm"
                    variant={sortBy === 'date' ? 'default' : 'ghost'}
                    className="ml-2"
                    onClick={() => {
                      if (sortBy === 'date') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('date'); setSortOrder('desc'); }
                    }}
                >
                  {t("label.date")} {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Button>
                <Button
                    size="sm"
                    variant={sortBy === 'duration' ? 'default' : 'ghost'}
                    className="ml-1"
                    onClick={() => {
                      if (sortBy === 'duration') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('duration'); setSortOrder('desc'); }
                    }}
                >
                  {t("button.duration")} {sortBy === 'duration' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Button>
                <Button
                    size="sm"
                    variant={sortBy === 'agent' ? 'default' : 'ghost'}
                    className="ml-1"
                    onClick={() => {
                      if (sortBy === 'agent') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('agent'); setSortOrder('asc'); }
                    }}
                >
                  {t("button.agent")} {sortBy === 'agent' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Button>
              </div>
            </div>

            {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                  <p className="text-muted-foreground font-medium">{t("label.loading_call_logs")}</p>
                </div>
            ) : callLogs.length === 0 ? (
                <div className="text-center py-12">
                  <Phone className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p className="text-muted-foreground font-medium">{t("label.no_logs")}</p>
                  <p className="text-sm text-muted-foreground/70 mt-2">{t("label.no_logs_description")}</p>
                  <p className="text-xs text-muted-foreground/50 mt-2">{t("label.check_browser_console_for_debug_info")}</p>
                </div>
            ) : filteredLogs.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                  <p className="text-muted-foreground font-medium">{t("label.no_matches")}</p>
                  <p className="text-sm text-muted-foreground/70 mt-2">{t("label.adjust_filters")}</p>
                </div>
            ) : (
                <>
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-xs">
                      <thead className="bg-gray-100 dark:bg-gray-800 border-b">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.date")}</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.contract")}</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.type")}</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.status")}</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("button.agent")}</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.contact_name")}</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.phone_number")}</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.result")}</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("button.duration")}</th>
                        {/*<th className="text-center py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">*/}
                        {/*  {t("label.expectations")}</th>*/}
                        <th className="text-center py-3 px-4 font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{t("label.action")}</th>
                      </tr>
                      </thead>
                      <tbody>
                      {filteredLogs.map((log) => (
                          <React.Fragment key={log.id}>
                            <tr className="border-b hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
                              <td className="py-3 px-4 font-mono whitespace-nowrap ">
                                {formatDateTime(log.startTime)}
                              </td>
                              <td className="py-3 px-4 font-mono whitespace-nowrap {/*text-gray-700 dark:text-gray-300*/}">
                                {log.field || '—'}
                              </td>
                              <td className="py-3 px-4 text-center">
                                {log.type === 'outgoing' ? (
                                    <ArrowUpRight className="h-4 w-4 text-blue-500 mx-auto"/>
                                ) : (
                                    <ArrowDownLeft className="h-4 w-4 text-green-500 mx-auto"/>
                                )}
                              </td>
                              <td className="py-3 px-4 text-center">
                                {log.connected ? (
                                    <Phone className="h-4 w-4 text-green-500 mx-auto"/>
                                ) : (
                                    <Phone className="h-4 w-4 text-gray-400 mx-auto"/>
                                )}
                              </td>
                              <td className="py-3 px-4 font-mono whitespace-nowrap ">
                                {log.agentName}
                              </td>
                              <td className="py-3 px-4 font-mono whitespace-nowrap ">
                                {log.contactName}
                              </td>
                              <td className="py-3 px-4 font-mono whitespace-nowrap ">
                                {log.phoneNumber}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                {log.status === 'completed' ? (
                                    <div className="flex items-center gap-2">
                                      <CheckCircle className="h-4 w-4 text-green-500"/>
                                      <span
                                          className="text-green-700 dark:text-green-400 font-medium">{t("label.completed")}</span>
                                    </div>
                                ) : log.status === 'no_answer' ? (
                                    <div className="flex items-center gap-2">
                                      <ArrowUpRight className="h-4 w-4 text-orange-500"/>
                                      <span
                                          className="text-orange-700 dark:text-orange-400 font-medium">{t("label.no_answer")}</span>
                                    </div>
                                ) : log.status === 'missed' ? (
                                    <div className="flex items-center gap-2">
                                      <XCircle className="h-4 w-4 text-red-500"/>
                                      <span
                                          className="text-red-700 dark:text-red-400 font-medium">{t("label.missed")}</span>
                                    </div>
                                ) : (
                                    <span className="text-gray-600 dark:text-gray-400">{log.status}</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-center font-semibold  whitespace-nowrap">
                                {log.duration > 0 ? `${Math.floor(log.duration / 60)}м. ${log.duration % 60}с.` : '—'}
                              </td>
                              {/*<td className="py-3 px-4 text-center  whitespace-nowrap">*/}
                              {/*  {log.duration > 0 ? `${Math.floor(Math.random() * 60)}с.` : '—'}*/}
                              {/*</td>*/}
                              <td className="py-3 px-4 text-center space-y-1">
                                <div className="flex items-center justify-center gap-2">
                                  {log.status === 'completed' && (
                                      <>
                                        {playState === "stop" || playingId !== log.id ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0"
                                                onClick={() =>
                                                    playAudioFile({
                                                      id: log.id,
                                                      campaignId: log?.campaignId || "",
                                                      phoneNumber: log.phoneNumber,
                                                    })
                                                }
                                            >
                                              <Play className="h-4 w-4" />
                                            </Button>
                                        ) : playState === "play" || playState === "resume" ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0"
                                                onClick={pauseAudio}
                                            >
                                              <Pause className="h-4 w-4" />
                                            </Button>
                                        ) : playState === "pause" ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0"
                                                onClick={resumeAudio}
                                            >
                                              <ResumeIcon className="h-4 w-4" />
                                            </Button>
                                        ) : null}

                                        {playingId === log.id && playState !== "stop" && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0"
                                                onClick={stopAudio}
                                            >
                                              <StopIcon className="h-4 w-4" />
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0"
                                            onClick={() =>
                                                downloadFile({
                                                  campaignId: log?.campaignId || "",
                                                  phoneNumber: log.phoneNumber,
                                                })
                                            }
                                        >
                                          <Download className="h-4 w-4" />
                                        </Button>
                                      </>
                                  )}
                                  <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-5 w-5 p-0 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                                      onClick={() => setExpandedCallId(expandedCallId === log.id ? null : log.id)}
                                  >
                                    <Info className="h-4 w-4"/>
                                  </Button>
                                </div>
                              </td>
                            </tr>
                            {expandedCallId === log.id && (
                                <tr className="/*bg-gray-50 dark:bg-gray-900/20*/ border-b">
                                  <td colSpan={10} className="py-3 px-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                                      <div>
                                        <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">{t("label.call_log_details_disposition")}</p>
                                        <p className="font-medium ">{log.disposition?.replace(/_/g, ' ') || '—'}</p>
                                      </div>
                                      <div>
                                        <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">{t("label.call_log_details_end_time")}</p>
                                        <p className="font-medium ">{formatDateTime(log.endTime)}</p>
                                      </div>
                                      <div>
                                        <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">{t("label.call_log_details_connection")}</p>
                                        <p className="font-medium ">{log.connected ? t("label.connected") : t("label.disconnected")}</p>
                                      </div>
                                      <div>
                                        <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">{t("label.call_log_details_account")}</p>
                                        <p className="font-mono ">{log.field || '—'}</p>
                                      </div>
                                      {log.notes && (
                                          <div className="md:col-span-2 lg:col-span-4">
                                            <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">{t("label.call_log_details_notes")}</p>
                                            <p className="font-medium ">{log.notes}</p>
                                          </div>
                                      )}
                                      {log.tags && log.tags.length > 0 && (
                                          <div className="md:col-span-2 lg:col-span-4">
                                            <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">{t("label.call_log_details_tags")}</p>
                                            <div className="flex flex-wrap gap-1">
                                              {log.tags.map(tag => (
                                                  <Badge key={tag} variant="secondary" className="text-xs">
                                                    {tag}
                                                  </Badge>
                                              ))}
                                            </div>
                                          </div>
                                      )}
                                      <div className="md:col-span-2 lg:col-span-4 flex gap-2 pt-2">
                                        <Button
                                            size="sm"
                                            className="text-xs"
                                            onClick={() => {
                                              
                                              toast({
                                                title: t("button.call_log_actions_play_title"),
                                                description: t("button.call_log_actions_play_description", { id: log.id })
                                              });
                                            }}
                                        >
                                          <Play className="h-3 w-3 mr-1" />
                                          {t("button.call_log_actions_play_button")}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-xs"
                                            onClick={() => {
                                              
                                              toast({
                                                title: t("button.download_started"),
                                                description: t("button.call_log_actions_download_description", { url: log?.recordingUrl || "" })
                                              });
                                            }}
                                        >
                                          <Download className="h-3 w-3 mr-1" />
                                          {t("button.call_log_actions_download_button")}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-xs"
                                            onClick={() => {
                                              
                                              navigator.clipboard.writeText(log.phoneNumber);
                                              toast({
                                                title: t("button.call_log_actions_copy_title"),
                                                description: t("button.call_log_actions_copy_description")
                                              });
                                            }}
                                        >
                                          <Copy className="h-3 w-3 mr-1" />
                                          {t("button.call_log_actions_copy_button")}
                                        </Button>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                            )}
                          </React.Fragment>
                      ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t">
                    {/*<div className="text-sm text-muted-foreground">
                      {t("label.call_log_pagination_page", { current: currentPage, total: totalPages, count: filteredLogs.length })}
                    </div>
                    <div className="flex gap-2">
                      <Button
                          size="sm"
                          variant="outline"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      >
                        {t("button.previous")}
                      </Button>
                      <Button
                          size="sm"
                          variant="outline"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      >
                        {t("button.next")}
                      </Button>
                    </div>*/}
                    <CompletePagination currentPage={currentPage} totalPages={totalPages} paginate={fetchCallLogs} total={totalRecord} limit={itemsPerPage} />
                  </div>
                </>
            )}
          </CardContent>
        </Card>
      </div>
  );
};

export default CallLogPage;

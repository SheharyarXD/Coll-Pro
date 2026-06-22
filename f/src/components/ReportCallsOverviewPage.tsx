import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import * as XLSX from 'xlsx';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/constants';
import {
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Download,
  Search,
  RefreshCw,
  Filter,
  Settings,
  MoreVertical,
  Calendar,
  User,
  Zap,
  AlertCircle,
  Info,
  Eye,
  Moon,
  Sun,
  Bell,
  Bookmark,
  Share2,
  FileText,
  Target,
  Activity,
  MoreHorizontal,
  MapPin,
  Award,
  TrendingUpIcon,
  Headphones,
  Flag,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Lock,
  Eye as EyeIcon,
  SkipForward,
  Grid,
  List,
  AlertTriangle
} from 'lucide-react';
import {formatDate} from "@/lib/utils.ts";

interface CallStatistic {
  label: string;
  value: number;
  unit: string;
  color: string;
  icon: React.ReactNode;
  trend?: number;
}

interface CallMetric {
  operator: string;
  totalCalls: number;
  incomingCalls: number;
  outgoingCalls: number;
  completedCalls: number;
  missedCalls: number;
  avgDuration: number;
  successRate: number;
  totalMinutes: number;
  clientId?: number;
  date: any;

}

interface DailyCallData {
  day: string;
  incoming: number;
  outgoing: number;
  completed: number;
  missed: number;
  paused: number;
}

interface LiveCallEvent {
  id: string;
  timestamp: Date;
  operatorId: string;
  type: 'incoming' | 'outgoing' | 'ended' | 'missed';
  duration: number;
  status: 'active' | 'completed' | 'missed';
}

interface OperatorSkill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'expert';
}

interface OperatorAvailability {
  operatorId: string;
  status: 'available' | 'on-call' | 'on-break' | 'training' | 'offline';
  statusSince: Date;
}

interface SLAMetric {
  name: string;
  target: number;
  actual: number;
  unit: string;
  compliant: boolean;
}

interface CallQualityMetric {
  callId: string;
  operatorId: string;
  rating: number;
  feedback: string;
  recordingUrl?: string;
}

interface WaitTimeAnalysis {
  avgWaitTime: number;
  maxWaitTime: number;
  callbackPercentage: number;
  abandonRate: number;
}

interface HourlyCallData {
  hour: string;
  incoming: number;
  outgoing: number;
  avgDuration: number;
}

interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'info' | 'success';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

interface CallRecord {
  id: string;
  from: string;
  to: string;
  duration: number;
  timestamp: Date;
  outcome: 'completed' | 'missed' | 'transferred';
  operatorId: string;
  recordingUrl?: string;
  transcript?: string;
  tags: string[];
}

interface BenchmarkGoal {
  name: string;
  target: number;
  current: number;
  unit: string;
  trend: number;
}

interface UserRole {
  role: 'admin' | 'supervisor' | 'operator' | 'analyst';
  permissions: string[];
}

interface FilterPreferences {
  savedFilters: Array<{
    id: string;
    name: string;
    filters: Record<string, any>;
  }>;
}

interface HeatmapData {
  hour: number;
  day: string;
  calls: number;
  intensity: number;
}

const calculateSLAMetrics = (operators: CallMetric[]): SLAMetric[] => {
  if (!operators || operators.length === 0) {
    return [];
  }

  const totalCalls = operators.reduce((sum, op) => sum + op.totalCalls, 0);
  const completedCalls = operators.reduce((sum, op) => sum + op.completedCalls, 0);
  const avgDuration = operators.reduce((sum, op) => sum + op.avgDuration, 0) / operators.length;
  
  const answerRate = totalCalls > 0 ? (completedCalls / totalCalls) * 100 : 0;
  const abandonRate = totalCalls > 0 ? ((totalCalls - completedCalls) / totalCalls) * 100 : 0;
  
  return [
    {
      name: 'Answer Rate',
      target: 95,
      actual: Math.round(answerRate * 10) / 10,
      unit: '%',
      compliant: answerRate >= 95
    },
    {
      name: 'Avg Handle Time',
      target: 300,
      actual: Math.round(avgDuration),
      unit: 's',
      compliant: avgDuration <= 300
    },
    {
      name: 'Abandon Rate',
      target: 5,
      actual: Math.round(abandonRate * 10) / 10,
      unit: '%',
      compliant: abandonRate <= 5
    }
  ];
};

const calculateWaitTimeAnalysis = (): WaitTimeAnalysis => {
  return {
    avgWaitTime: 45,
    maxWaitTime: 180,
    callbackPercentage: 15,
    abandonRate: 8
  };
};

const generateHeatmapData = (dailyData: DailyCallData[]): HeatmapData[] => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return hours.flatMap(hour =>
    days.map((day, dayIdx) => {
      const dayData = dailyData[dayIdx] || { incoming: 0, outgoing: 0 };
      const totalCalls = (dayData.incoming + dayData.outgoing) * (1 + Math.sin(hour / 24 * Math.PI) * 0.5);
      return {
        hour,
        day,
        calls: Math.round(totalCalls),
        intensity: Math.min(100, (totalCalls / 100) * 100)
      };
    })
  );
};

const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;
  
  const csv = [
    Object.keys(data[0]).join(','),
    ...data.map(row => Object.values(row).map(v => `"${v}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};

const exportToExcel = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;
  
  try {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Operator Report');
    
    const maxWidth = 30;
    const minWidth = 10;
    const columnWidths = Object.keys(data[0]).map((key) => ({
      wch: Math.min(maxWidth, Math.max(minWidth, key.length + 5))
    }));
    worksheet['!cols'] = columnWidths;
    
    XLSX.writeFile(workbook, filename);
  } catch (error) {
    console.error('Error exporting Excel:', error);
  }
};

const exportToJSON = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;
  
  try {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exporting JSON:', error);
  }
};

const calculatePredictiveMetrics = (dailyData: DailyCallData[]) => {
  const avgDaily = dailyData.reduce((sum, d) => sum + d.incoming + d.outgoing, 0) / dailyData.length;
  const trend = dailyData.length > 1 
    ? (dailyData[dailyData.length - 1].incoming - dailyData[0].incoming) / dailyData[0].incoming
    : 0;
  
  return {
    predictedTomorrow: Math.round(avgDaily * (1 + trend)),
    trend: Math.round(trend * 100),
    confidence: 85
  };
};

const identifyAnomalies = (dailyData: DailyCallData[]): Array<{ day: string; anomaly: string }> => {
  const anomalies: Array<{ day: string; anomaly: string }> = [];
  const avgIncoming = dailyData.reduce((sum, d) => sum + d.incoming, 0) / dailyData.length;
  
  dailyData.forEach(day => {
    if (day.incoming > avgIncoming * 1.5) {
      anomalies.push({ day: day.day, anomaly: 'High call volume detected' });
    }
    if (day.missed > avgIncoming * 0.3) {
      anomalies.push({ day: day.day, anomaly: 'High miss rate detected' });
    }
  });
  
  return anomalies;
};

const calculatePerformanceMetrics = (operators: CallMetric[]) => {
  const avgSuccessRate = operators.reduce((sum, op) => sum + op.successRate, 0) / operators.length;
  const totalCalls = operators.reduce((sum, op) => sum + op.totalCalls, 0);
  const avgDuration = operators.reduce((sum, op) => sum + op.avgDuration, 0) / operators.length;
  return { avgSuccessRate: avgSuccessRate.toFixed(1), totalCalls, avgDuration };
};

const getCallQualityScore = (successRate: number, avgDuration: number) => {
  return Math.round(successRate * (Math.min(avgDuration / 200, 1)));
};

const calculateDailyStats = (dailyData: DailyCallData[]) => {
  if (!dailyData || dailyData.length === 0) {
    return {
      totalIncoming: 0,
      totalOutgoing: 0,
      totalCompleted: 0,
      totalMissed: 0,
      avgIncoming: 0,
      avgOutgoing: 0
    };
  }
  
  const length = Math.max(dailyData.length, 1);
  
  return {
    totalIncoming: dailyData.reduce((sum, d) => sum + (d?.incoming || 0), 0),
    totalOutgoing: dailyData.reduce((sum, d) => sum + (d?.outgoing || 0), 0),
    totalCompleted: dailyData.reduce((sum, d) => sum + (d?.completed || 0), 0),
    totalMissed: dailyData.reduce((sum, d) => sum + (d?.missed || 0), 0),
    avgIncoming: Math.round(dailyData.reduce((sum, d) => sum + (d?.incoming || 0), 0) / length),
    avgOutgoing: Math.round(dailyData.reduce((sum, d) => sum + (d?.outgoing || 0), 0) / length)
  };
};

const getOperatorRanking = (operators: CallMetric[]) => {
  if (!operators || operators.length === 0) return [];
  return [...operators].sort((a, b) => b.totalCalls - a.totalCalls);
};

const getTopPerformer = (operators: CallMetric[]) => {
  if (!operators || operators.length === 0) return undefined;
  return operators.reduce((top, op) => op.successRate > top.successRate ? op : top);
};

const PERIOD_OPTIONS = [
  { value: 'today', label: 'Today', icon: Calendar, color: 'text-blue-500', bgColor: 'bg-blue-50', description: 'Current day' },
  { value: 'yesterday', label: 'Yesterday', icon: Calendar, color: 'text-slate-500', bgColor: 'bg-slate-50', description: 'Previous day' },
  { value: 'week', label: 'This Week', icon: Calendar, color: 'text-emerald-500', bgColor: 'bg-emerald-50', description: 'Current week' },
  { value: 'last_week', label: 'Last Week', icon: Calendar, color: 'text-slate-500', bgColor: 'bg-slate-50', description: 'Previous week' },
  { value: 'month', label: 'This Month', icon: Calendar, color: 'text-amber-500', bgColor: 'bg-amber-50', description: 'Current month' },
  { value: 'last_month', label: 'Last Month', icon: Calendar, color: 'text-slate-500', bgColor: 'bg-slate-50', description: 'Previous month' },
  { value: 'last_30_days', label: 'Last 30 Days', icon: Calendar, color: 'text-indigo-500', bgColor: 'bg-indigo-50', description: 'Past 30 days' },
  { value: 'last_90_days', label: 'Last 90 Days', icon: Calendar, color: 'text-purple-500', bgColor: 'bg-purple-50', description: 'Past 90 days' },
  { value: 'year', label: 'This Year', icon: Calendar, color: 'text-red-500', bgColor: 'bg-red-50', description: 'Current year' },
  { value: 'custom', label: 'Custom Range', icon: Calendar, color: 'text-slate-600', bgColor: 'bg-slate-100', description: 'Select custom dates' }
];

/** Normalize date to YYYY-MM-DD for comparison (handles ISO strings or timestamps). */
const toDateString = (d: any): string => {
  if (d == null) return '';
  if (typeof d === 'string') return d.split('T')[0].trim();
  const dt = d instanceof Date ? d : new Date(d);
  return isNaN(dt.getTime()) ? '' : dt.toISOString().split('T')[0];
};

/** Return PERIOD_OPTIONS label for a given date relative to today (e.g. Today, Yesterday, This Week). */
const getPeriodLabelForDate = (dateInput: any): string => {
  const dateStr = toDateString(dateInput);
  if (!dateStr) return PERIOD_OPTIONS[0].label;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  if (dateStr === todayStr) return PERIOD_OPTIONS[0].label;
  if (dateStr === yesterdayStr) return PERIOD_OPTIONS[1].label;
  const dayOfWeek = today.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() + mondayOffset);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const lastWeekStart = new Date(weekStart);
  lastWeekStart.setDate(weekStart.getDate() - 7);
  const lastWeekEnd = new Date(weekStart);
  lastWeekEnd.setDate(weekStart.getDate() - 1);
  const ymd = (dt: Date) => dt.toISOString().split('T')[0];
  if (dateStr >= ymd(weekStart) && dateStr <= ymd(weekEnd)) return PERIOD_OPTIONS[2].label;
  if (dateStr >= ymd(lastWeekStart) && dateStr <= ymd(lastWeekEnd)) return PERIOD_OPTIONS[3].label;
  const thisMonthStart = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
  const thisMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
  if (dateStr >= thisMonthStart && dateStr <= thisMonthEnd) return PERIOD_OPTIONS[4].label;
  const lastMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  if (dateStr >= ymd(lastMonthStart) && dateStr <= ymd(lastMonthEnd)) return PERIOD_OPTIONS[5].label;
  const days30 = new Date(today);
  days30.setDate(today.getDate() - 30);
  if (dateStr >= ymd(days30)) return PERIOD_OPTIONS[6].label;
  const days90 = new Date(today);
  days90.setDate(today.getDate() - 90);
  if (dateStr >= ymd(days90)) return PERIOD_OPTIONS[7].label;
  const thisYearStart = `${today.getFullYear()}-01-01`;
  if (dateStr >= thisYearStart) return PERIOD_OPTIONS[8].label;
  return PERIOD_OPTIONS[9].label;
};

const getOperatorStatusColor = (successRate: number): string => {
  if (successRate >= 95) return 'text-emerald-600';
  if (successRate >= 90) return 'text-blue-600';
  return 'text-yellow-600';
};
const ReportCallsOverviewPage: React.FC = () => {
  const { t } = useLanguage();
  const { clients } = useApp();
  const [selectedClientId, setSelectedClientId] = useState<string>('all');

const today = new Date();
const formattedToday = today.toISOString().split('T')[0];

const lastWeek = new Date();
lastWeek.setDate(today.getDate() - 7);
const formattedLastWeek = lastWeek.toISOString().split('T')[0];

const [startDate, setStartDate] = useState<string>(formattedLastWeek);
const [endDate, setEndDate] = useState<string>(formattedToday);
  
  
 // const fetchOperatorMetrics = useCallback(async ()  => {
const fetchOperatorMetrics = useCallback(async () => {
  setLoadingOperators(true);

  try {
    const params: Record<string, any> = { };

    if (selectedClientId && selectedClientId !== 'all') {
      params.clientId = selectedClientId;
    }

    if (startDate) params.from = startDate;
    if (endDate) params.to = endDate;

    const response: any = await apiClient.get(`${API_ENDPOINTS.CALL_RECORD}/operator-metric`, params);
    console.log(response);
    if (response.success) {
      setOperatorMetrics(response.data.data || []);
    } else {
      setOperatorMetrics([]);
    }

  } catch (error) {
    console.error('Error fetching operator metrics:', error);
    setOperatorMetrics([]);
  } finally {
    setLoadingOperators(false);
  }
}, [selectedClientId, startDate, endDate]);


useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes slideInLeft {
        from {
          opacity: 0;
          transform: translateX(-40px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(40px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes slideInDown {
        from {
          opacity: 0;
          transform: translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes subtleGlow {
        0%, 100% {
          box-shadow: 0 10px 30px rgba(10, 186, 181, 0.1);
        }
        50% {
          box-shadow: 0 15px 40px rgba(10, 186, 181, 0.2);
        }
      }
      @keyframes floatUp {
        0%, 100% {
          transform: translateY(0px);
        }
        50% {
          transform: translateY(-8px);
        }
      }
      @keyframes scaleInSmooth {
        from {
          opacity: 0;
          transform: scale(0.95);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      @keyframes shimmer {
        0% {
          background-position: -1000px 0;
        }
        100% {
          background-position: 1000px 0;
        }
      }
      
      .animate-fadeInUp {
        animation: fadeInUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        opacity: 0;
      }
      .animate-slideInLeft {
        animation: slideInLeft 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        opacity: 0;
      }
      .animate-slideInRight {
        animation: slideInRight 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        opacity: 0;
      }
      .animate-slideInDown {
        animation: slideInDown 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        opacity: 0;
      }
      .animate-subtleGlow {
        animation: subtleGlow 3s ease-in-out infinite;
      }
      .animate-floatUp {
        animation: floatUp 3s ease-in-out infinite;
      }
      .animate-scaleInSmooth {
        animation: scaleInSmooth 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        opacity: 0;
      }
      .animate-shimmer {
        animation: shimmer 2s infinite;
        background-size: 1000px 100%;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [selectedOperator, setSelectedOperator] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedMetrics, setExpandedMetrics] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [loadingOperators, setLoadingOperators] = useState(false);

  const [callStats, setCallStats] = useState<CallStatistic[]>([
    {
      label: t('label.incoming'),
      value: 10177,
      unit: t('label.calls'),
      color: 'bg-blue-50 text-blue-700',
      icon: <PhoneIncoming className="h-5 w-5" />,
      trend: 12
    },
    {
      label: t('label.outgoing'),
      value: 5370,
      unit: t('label.calls'),
      color: 'bg-slate-50 text-slate-700',
      icon: <PhoneOutgoing className="h-5 w-5" />,
      trend: -5
    },
    {
      label: t('label.answered'),
      value: 6522,
      unit: t('label.calls'),
      color: 'bg-emerald-50 text-emerald-700',
      icon: <CheckCircle className="h-5 w-5" />,
      trend: 8
    },
    {
      label: t('label.missed'),
      value: 1424,
      unit: t('label.calls'),
      color: 'bg-red-50 text-red-700',
      icon: <XCircle className="h-5 w-5" />,
      trend: -2
    },
    {
      label: t('message.active'),
      value: 847,
      unit: t('label.calls'),
      color: 'text-white',
      icon: <Zap className="h-5 w-5" />,
      trend: 5
    },
    {
      label: t('label.report_overview_timeout'),
      value: 0,
      unit: t('label.calls'),
      color: 'bg-amber-50 text-amber-700',
      icon: <Clock className="h-5 w-5" />,
      trend: 0
    }
  ]);

  const [operatorMetrics, setOperatorMetrics] = useState<CallMetric[]>([

  ]);

  
useEffect(() => {
  fetchOperatorMetrics();
}, [fetchOperatorMetrics]);

  const [dailyData, setDailyData] = useState<DailyCallData[]>([
    { day: 'Mon', incoming: 1980, outgoing: 950, completed: 1320, missed: 280, paused: 330 },
    { day: 'Tue', incoming: 1500, outgoing: 820, completed: 1050, missed: 150, paused: 120 },
    { day: 'Wed', incoming: 1850, outgoing: 1050, completed: 1530, missed: 370, paused: 0 },
    { day: 'Thu', incoming: 1100, outgoing: 900, completed: 950, missed: 50, paused: 100 },
    { day: 'Fri', incoming: 1920, outgoing: 1200, completed: 1850, missed: 270, paused: 0 },
    { day: 'Sat', incoming: 1350, outgoing: 900, completed: 1080, missed: 170, paused: 0 },
    { day: 'Sun', incoming: 680, outgoing: 550, completed: 750, missed: 30, paused: 450 }
  ]);

  const [darkMode, setDarkMode] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: '1', type: 'warning', message: 'High abandon rate detected (12%)', timestamp: new Date(), acknowledged: false },
    { id: '2', type: 'info', message: 'Peak hours: 10 AM - 2 PM', timestamp: new Date(), acknowledged: true }
  ]);
  const [selectedRole, setSelectedRole] = useState<UserRole>({ role: 'supervisor', permissions: ['view', 'edit', 'export'] });
  const [dateRange, setDateRange] = useState({ start: new Date('2024-01-01'), end: new Date() });
  const [savedFilters, setSavedFilters] = useState<FilterPreferences>({
    savedFilters: [
      { id: '1', name: 'Top Performers', filters: { successRate: { min: 95 } } },
      { id: '2', name: 'Today\'s Summary', filters: { period: 'today' } }
    ]
  });
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 });
  const [sortBy, setSortBy] = useState<{ field: string; direction: 'asc' | 'desc' }>({ field: 'totalCalls', direction: 'desc' });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [liveCallEvents, setLiveCallEvents] = useState<LiveCallEvent[]>([]);
  const [operatorAvailability, setOperatorAvailability] = useState<OperatorAvailability[]>(operatorMetrics.map((op, idx) => ({
    operatorId: op.operator,
    status: idx % 3 === 0 ? 'available' : idx % 3 === 1 ? 'on-call' : 'on-break',
    statusSince: new Date()
  })));
  const [callRecords, setCallRecords] = useState<CallRecord[]>([]);
  const [notificationCount, setNotificationCount] = useState(2);
  const [showCallDetails, setShowCallDetails] = useState(false);
  const [selectedCallRecord, setSelectedCallRecord] = useState<CallRecord | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);


  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${secs}s`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US');
  };

  const formatPercentage = (value: number, decimals: number = 1) => {
    return `${value.toFixed(decimals)}%`;
  };

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const validateOperatorMetrics = (metric: CallMetric): boolean => {
    return !!(metric &&
      metric.totalCalls >= 0 && 
      metric.successRate >= 0 && 
      metric.successRate <= 100 && 
      metric.avgDuration >= 0 &&
      metric.incomingCalls >= 0 &&
      metric.outgoingCalls >= 0 &&
      metric.completedCalls >= 0 &&
      metric.missedCalls >= 0
    );
  };

  const sortOperatorsByMetric = (operators: CallMetric[], metric: keyof CallMetric, ascending: boolean = false) => {
    return [...operators].sort((a, b) => {
      const aValue = a[metric];
      const bValue = b[metric];
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return ascending ? aValue - bValue : bValue - aValue;
      }
      return 0;
    });
  };

  const filterOperatorsBySuccessRate = (operators: CallMetric[], minRate: number): CallMetric[] => {
    return operators.filter(op => op.successRate >= minRate);
  };

  const calculateTeamAverages = (operators: CallMetric[]) => {
    if (!operators || operators.length === 0) return null;
    
    const validOperators = operators.filter(validateOperatorMetrics);
    if (validOperators.length === 0) return null;
    
    const count = Math.max(validOperators.length, 1);
    return {
      avgTotalCalls: Math.round(validOperators.reduce((sum, op) => sum + (op?.totalCalls || 0), 0) / count),
      avgIncomingCalls: Math.round(validOperators.reduce((sum, op) => sum + (op?.incomingCalls || 0), 0) / count),
      avgOutgoingCalls: Math.round(validOperators.reduce((sum, op) => sum + (op?.outgoingCalls || 0), 0) / count),
      avgCompletedCalls: Math.round(validOperators.reduce((sum, op) => sum + (op?.completedCalls || 0), 0) / count),
      avgMissedCalls: Math.round(validOperators.reduce((sum, op) => sum + (op?.missedCalls || 0), 0) / count),
      avgDuration: Math.round(validOperators.reduce((sum, op) => sum + (op?.avgDuration || 0), 0) / count),
      avgSuccessRate: parseFloat((validOperators.reduce((sum, op) => sum + (op?.successRate || 0), 0) / count).toFixed(1))
    };
  };

  const getOperatorWithHighestMetric = (operators: CallMetric[], metric: keyof CallMetric) => {
    if (!operators || operators.length === 0) return undefined;
    
    return operators.reduce((top, op) => {
      const topValue = top[metric];
      const opValue = op[metric];
      if (typeof topValue === 'number' && typeof opValue === 'number') {
        return opValue > topValue ? op : top;
      }
      return top;
    });
  };

  const getOperatorWithLowestMetric = (operators: CallMetric[], metric: keyof CallMetric) => {
    if (!operators || operators.length === 0) return undefined;
    
    return operators.reduce((low, op) => {
      const lowValue = low[metric];
      const opValue = op[metric];
      if (typeof lowValue === 'number' && typeof opValue === 'number') {
        return opValue < lowValue ? op : low;
      }
      return low;
    });
  };

  const identifyUnderperformers = (operators: CallMetric[], successRateThreshold: number = 90): CallMetric[] => {
    return operators.filter(op => op.successRate < successRateThreshold);
  };

  const identifyTopPerformers = (operators: CallMetric[], successRateThreshold: number = 95): CallMetric[] => {
    return operators.filter(op => op.successRate >= successRateThreshold);
  };

  const calculateMissCallRate = (metric: CallMetric) => {
    if (metric.totalCalls === 0) return 0;
    return parseFloat(((metric.missedCalls / metric.totalCalls) * 100).toFixed(2));
  };

  const calculateAnswerRate = (metric: CallMetric) => {
    if (metric.totalCalls === 0) return 0;
    return parseFloat(((metric.completedCalls / metric.totalCalls) * 100).toFixed(2));
  };

  const calculateCallsPerHour = (dailyData: DailyCallData[], hoursPerDay: number = 8) => {
    const totalCalls = dailyData.reduce((sum, d) => sum + d.incoming + d.outgoing, 0);
    return Math.round((totalCalls / (dailyData.length * hoursPerDay)) * 100) / 100;
  };

  const calculateBusyHours = (dailyData: DailyCallData[]) => {
    return [...dailyData].sort((a, b) => (b.incoming + b.outgoing) - (a.incoming + a.outgoing));
  };

  const getAverageCallDuration = (operators: CallMetric[]) => {
    if (operators.length === 0) return 0;
    return Math.round(operators.reduce((sum, op) => sum + op.avgDuration, 0) / operators.length);
  };

  const calculateCompletionRate = (incoming: number, completed: number) => {
    if (incoming === 0) return 0;
    return parseFloat(((completed / incoming) * 100).toFixed(2));
  };

  const generateOperatorReport = (operator: CallMetric) => {
    return {
      name: operator.operator,
      totalCalls: operator.totalCalls,
      answerRate: calculateAnswerRate(operator),
      missRate: calculateMissCallRate(operator),
      successRate: operator.successRate,
      avgDuration: formatDuration(operator.avgDuration),
      callsBreakdown: {
        incoming: operator.incomingCalls,
        outgoing: operator.outgoingCalls,
        completed: operator.completedCalls,
        missed: operator.missedCalls
      }
    };
  };

  const validateDailyData = (data: DailyCallData[]): boolean => {
    return data.every(day => 
      day.incoming >= 0 && 
      day.outgoing >= 0 && 
      day.completed >= 0 && 
      day.missed >= 0 && 
      day.paused >= 0
    );
  };

  const calculateDailyAverages = (dailyData: DailyCallData[]) => {
    if (!dailyData || dailyData.length === 0) return null;

    const length = dailyData.length;
    if (!validateDailyData(dailyData)) return null;

    return {
      avgIncoming: Math.round(dailyData.reduce((sum, d) => sum + d.incoming, 0) / length),
      avgOutgoing: Math.round(dailyData.reduce((sum, d) => sum + d.outgoing, 0) / length),
      avgCompleted: Math.round(dailyData.reduce((sum, d) => sum + d.completed, 0) / length),
      avgMissed: Math.round(dailyData.reduce((sum, d) => sum + d.missed, 0) / length),
      avgPaused: Math.round(dailyData.reduce((sum, d) => sum + d.paused, 0) / length)
    };
  };

  return (
    <div className="space-y-6 p-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 space-y-4">
            
            {/* Break Information Card */}
            <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-slideInLeft" style={{ 
              backgroundColor: 'hsl(215.3, 27.5%, 15%)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
            }} onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 16px 40px rgba(10, 186, 181, 0.2)';
            }} onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.08)';
            }}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2" style={{ color: '#0ABAB5' }}>
                  <Info className="h-4 w-4" style={{ color: '#0ABAB5' }} />
                  {t('label.report_break_information_title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between items-center py-2 px-2 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="font-medium text-slate-600">{t('label.break5min')}</span>
                    <Badge variant="outline" className="text-xs">10:50</Badge>
                  </div>
                  <div className="flex justify-between items-center py-2 px-2 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="font-medium text-slate-600">{t('label.break5min')}</span>
                    <Badge variant="outline" className="text-xs">13:00</Badge>
                  </div>
                  <div className="flex justify-between items-center py-2 px-2 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="font-medium text-slate-600">{t('label.lunch')}</span>
                    <Badge variant="outline" className="text-xs">13:35</Badge>
                  </div>
                  <div className="flex justify-between items-center py-2 px-2 rounded-md hover:bg-slate-50 transition-colors">
                    <span className="font-medium text-slate-600">{t('label.break5min')}</span>
                    <Badge variant="outline" className="text-xs">15:10</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Call Statistics Summary Card */}
            <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-slideInRight" style={{ 
              backgroundColor: 'hsl(215.3, 27.5%, 15%)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
            }} onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 16px 40px rgba(16, 185, 129, 0.2)';
            }} onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.08)';
            }}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.report_quick_statistics_title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 animate-fadeInUp" style={{ animationDelay: '100ms' }}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">{t('label.total_duration')}</span>
                    <span className="font-semibold" style={{ color: '#0ABAB5' }}>{t("label.16114m_59s")}</span>
                  </div>
                  <Progress value={75} className="h-1" />
                </div>
                <div className="space-y-2 animate-fadeInUp" style={{ animationDelay: '150ms' }}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">{t('label.average_duration')}</span>
                    <span className="font-semibold" style={{ color: '#0ABAB5' }}>{t("label.2m_27s")}</span>
                  </div>
                  <Progress value={45} className="h-1" />
                </div>
                <div className="space-y-2 animate-fadeInUp" style={{ animationDelay: '200ms' }}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">{t('label.talk_pace')}</span>
                    <span className="font-semibold" style={{ color: '#0ABAB5' }}>{t("label.31s")}</span>
                  </div>
                  <Progress value={60} className="h-1" />
                </div>
              </CardContent>
            </Card>

            {/* Period Filter Card */}
            <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-slideInLeft" style={{ 
              animationDelay: '100ms',
              backgroundColor: 'hsl(215.3, 27.5%, 15%)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
            }} onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.12)';
            }} onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.08)';
            }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.report_date_period_title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {PERIOD_OPTIONS.slice(0, 4).map((option) => {
                    const IconComponent = option.icon;
                    const isSelected = selectedPeriod === option.value;
                    const labelKey = option.value === 'today' ? 'report.datePeriod.today' :
                                   option.value === 'yesterday' ? 'report.datePeriod.yesterday' :
                                   option.value === 'week' ? 'report.datePeriod.thisWeek' :
                                   'report.datePeriod.lastWeek';
                    const descriptionKey = option.value === 'today' ? 'report.datePeriod.todayDescription' : option.description;
                    return (
                      <button
                        key={option.value}
                        onClick={() => setSelectedPeriod(option.value)}
                        className={`p-2 rounded-md text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${
                          isSelected 
                            ? `${option.bgColor} ${option.color} ring-2 ring-offset-1` 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title={option.value === 'today' ? t('button.today_description') : option.description}
                      >
                        <IconComponent className="h-3.5 w-3.5" />
                        <span>{t(labelKey)}</span>
                      </button>
                    );
                  })}
                </div>
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-full text-xs h-9 transition-all duration-200">
                    <SelectValue placeholder={t("button.select_date_range")} />
                  </SelectTrigger>
                  <SelectContent>
                    {PERIOD_OPTIONS.map((option) => {
                      const IconComponent = option.icon;
                      const labelKey = option.value === 'today' ? 'report.datePeriod.today' :
                                     option.value === 'yesterday' ? 'report.datePeriod.yesterday' :
                                     option.value === 'week' ? 'report.datePeriod.thisWeek' :
                                     option.value === 'last_week' ? 'report.datePeriod.lastWeek' :
                                     option.label;
                      const descriptionKey = option.value === 'today' ? 'report.datePeriod.todayDescription' : option.description;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <IconComponent className={`h-3.5 w-3.5 ${option.color}`} />
                            <span>{option.value === 'today' || option.value === 'yesterday' || option.value === 'week' || option.value === 'last_week' ? t(labelKey) : option.label}</span>
                            <span className="text-xs text-slate-500 ml-1">({option.value === 'today' ? t(descriptionKey) : option.description})</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Operator Filter Card */}
            <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-slideInRight" style={{ 
              animationDelay: '150ms',
              backgroundColor: 'hsl(215.3, 27.5%, 15%)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
            }} onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.12)';
            }} onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.08)';
            }}>
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.report_operators_title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <button
                  onClick={() => setSelectedOperator('all')}
                  className={`w-full p-2.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                    selectedOperator === 'all' 
                      ? 'bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500 ring-offset-1' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Headphones className="h-4 w-4" />
                  <span>{t('button.all_operators')}</span>
                </button>
                <Select value={selectedOperator} onValueChange={setSelectedOperator}>
                  <SelectTrigger className="w-full text-xs h-9 transition-all duration-200">
                    <SelectValue placeholder={t("label.select_an_operator")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      <div className="flex items-center gap-2">
                        <Headphones className="h-3.5 w-3.5 text-slate-500" />
                        <span className="font-medium">{t('button.all_operators')}</span>
                      </div>
                    </SelectItem>
                    {operatorMetrics.map((op) => (
                      <SelectItem key={op.operator} value={op.operator}>
                        <div className="flex items-center gap-2 w-full text-xs">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span className="font-medium">{op.operator}</span>
                          <Badge className="ml-auto text-xs" variant="outline">{op.successRate}%</Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Export Button */}
            <Button className="w-full text-white gap-2 transition-all duration-300 active:scale-95 animate-fadeInUp font-semibold py-5 h-auto" style={{ 
              background: 'linear-gradient(135deg, #0ABAB5, #00d9cc)',
              boxShadow: '0 12px 30px rgba(10, 186, 181, 0.3)',
              animationDelay: '200ms'
            }} onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 20px 50px rgba(10, 186, 181, 0.4)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }} onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 12px 30px rgba(10, 186, 181, 0.3)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              <Download className="h-5 w-5" />
              <span>{t('button.export_report')}</span>
            </Button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Header */}
          <div className="flex justify-between items-start gap-4 animate-fadeIn animate-slideInRight bg-gradient-to-r from-slate-50 to-slate-100 p-6 rounded-lg border border-slate-200">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: '#0ABAB5' }}>{t('label.report_dashboard_title')}</h1>
              <p className="text-slate-600 mt-2 text-sm">{t('label.report_dashboard_description')}</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" className="gap-2 transition-all duration-200 hover:shadow-md hover:border-blue-500 active:scale-95 font-medium">
                <RefreshCw className="h-4 w-4" />
                {t('button.refresh')}
              </Button>
              <Button variant="outline" size="sm" className="gap-2 transition-all duration-200 hover:shadow-md hover:border-blue-500 active:scale-95 font-medium">
                <Filter className="h-4 w-4" />
                {t('button.filters')}
              </Button>
              <Button variant="outline" size="sm" className="gap-2 transition-all duration-200 hover:shadow-md hover:border-blue-500 active:scale-95" title={t("button.configure_view")}>
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-12 overflow-x-auto">
              <TabsTrigger value="overview" className="transition-all duration-200">{t('button.overview')}</TabsTrigger>
              <TabsTrigger value="operators" className="transition-all duration-200">{t('label.report_operators_title')}</TabsTrigger>
              <TabsTrigger value="daily" className="transition-all duration-200">{t('label.report_tabs_daily')}</TabsTrigger>
              <TabsTrigger value="analytics" className="transition-all duration-200">{t('button.analytics')}</TabsTrigger>
              {/*<TabsTrigger value="sla" className="transition-all duration-200 text-xs">SLA</TabsTrigger>*/}
              <TabsTrigger value="heatmap" className="transition-all duration-200 text-xs">{t('label.heatmap')}</TabsTrigger>
              {/*<TabsTrigger value="alerts" className="transition-all duration-200 text-xs relative">
                Alerts
                {notificationCount > 0 && <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center">{notificationCount}</Badge>}
              </TabsTrigger>*/}
              <TabsTrigger value="live" className="transition-all duration-200 text-xs">{t('label.live')}</TabsTrigger>
              <TabsTrigger value="goals" className="transition-all duration-200 text-xs">{t('label.goals')}</TabsTrigger>
              <TabsTrigger value="calls" className="transition-all duration-200 text-xs">{t('label.call_records')}</TabsTrigger>
              <TabsTrigger value="reports" className="transition-all duration-200 text-xs">{t('label.reports')}</TabsTrigger>
             {/* <TabsTrigger value="settings" className="transition-all duration-200 text-xs">Settings</TabsTrigger>*/}
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Main Statistics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                {callStats.map((stat, idx) => {
                  const getCardStyle = () => {
                    switch(stat.label) {
                      case 'Incoming': return 'bg-gradient-to-br from-blue-500 to-blue-600';
                      case 'Outgoing': return 'bg-gradient-to-br from-slate-500 to-slate-600';
                      case 'Answered': return 'bg-gradient-to-br from-emerald-500 to-emerald-600';
                      case 'Missed': return 'bg-gradient-to-br from-red-500 to-red-600';
                      case 'Active': return 'bg-gradient-to-br from-cyan-400 to-teal-600';
                      case 'Timeout': return 'bg-gradient-to-br from-amber-500 to-amber-600';
                      default: return 'bg-gradient-to-br from-slate-500 to-slate-600';
                    }
                  };
                  const getShadowColor = () => {
                    switch(stat.label) {
                      case 'Incoming': return 'rgba(59, 130, 246, 0.25)';
                      case 'Outgoing': return 'rgba(71, 85, 105, 0.25)';
                      case 'Answered': return 'rgba(16, 185, 129, 0.25)';
                      case 'Missed': return 'rgba(239, 68, 68, 0.25)';
                      case 'Active': return 'rgba(10, 186, 181, 0.25)';
                      case 'Timeout': return 'rgba(217, 119, 6, 0.25)';
                      default: return 'rgba(71, 85, 105, 0.25)';
                    }
                  };
                  return (
                  <Card key={idx} className={`${getCardStyle()} border-0 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp`} style={{ 
                    animationDelay: `${idx * 80}ms`,
                    boxShadow: `0 20px 40px ${getShadowColor()}`,
                  }} onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = `0 30px 60px ${getShadowColor().replace('0.25', '0.35')}`;
                  }} onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = `0 20px 40px ${getShadowColor()}`;
                  }}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-3">
                        <div className="p-2 rounded-lg bg-white/20">
                          {stat.icon}
                        </div>
                        {stat.trend !== undefined && (
                          <div className={`flex items-center gap-1 text-xs font-semibold ${stat.trend >= 0 ? 'text-emerald-200' : 'text-red-200'}`}>
                            {stat.trend >= 0 ? (
                              <TrendingUp className="h-4 w-4" />
                            ) : (
                              <TrendingDown className="h-4 w-4" />
                            )}
                            {Math.abs(stat.trend)}%
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-white/80">{stat.label}</p>
                        <p className="text-2xl font-bold mt-1 text-white">{formatNumber(stat.value)}</p>
                        <p className="text-xs mt-1 text-white/60">{stat.unit}</p>
                      </div>
                    </CardContent>
                  </Card>
                  );
                })}
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <Card className="border-slate-200 transition-all duration-300 hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '160ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.15)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.total_answered_duration')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-emerald-600">{t("label.16114m_59s")}</div>
                    <p className="text-sm text-slate-600 mt-2">{t('label.average_answer_time')}{t("label.2m_27s")}</p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200 transition-all duration-300 hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '240ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.15)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.average_disconnect_time')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-slate-900">{t("label.1m_57s")}</div>
                    <p className="text-sm text-slate-600 mt-2">{t('label.dashboard_cards_avg_wait')}</p>
                  </CardContent>
                </Card>
                <Card className="border-slate-200 transition-all duration-300 hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '320ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.15)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.success_rate')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <div className="text-3xl font-bold text-blue-600">64.1%</div>
                      <div className="w-20 h-20 rounded-full bg-gradient-to-r from-emerald-400 to-red-400 flex items-center justify-center text-white font-bold hover:scale-110 transition-transform duration-300 animate-floatUp" style={{ boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)' }}>
                        64%
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-slate-200 transition-all duration-300 hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '400ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 24px rgba(10, 186, 181, 0.15)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(10, 186, 181, 0.25)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(10, 186, 181, 0.15)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold" style={{ color: '#0ABAB5' }}>{t('label.performance_score')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <div className="text-3xl font-bold" style={{ color: '#0ABAB5' }}>92%</div>
                      <div className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold hover:scale-110 transition-transform duration-300 animate-floatUp" style={{ background: 'linear-gradient(135deg, #0ABAB5, #00d9cc)', boxShadow: '0 8px 20px rgba(10, 186, 181, 0.4)' }}>
                        92%
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Operators Tab */}
            <TabsContent value="operators" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200 transition-all duration-300 hover:-translate-y-1" style={{ 
                backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
              }} onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.15)';
              }} onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
              }}>
                <CardHeader className="flex justify-between items-center">
                  <div>
                    <CardTitle style={{ color: '#0ABAB5' }}>{t('label.metrics')}</CardTitle>
                    <CardDescription>{t('label.statistics_description')}</CardDescription>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Client Filter Dropdown */}
                    <Select 
                      value={selectedClientId} 
                      onValueChange={(value) => {
                        setSelectedClientId(value);
                        fetchOperatorMetrics();
                      }}
                      disabled={loadingOperators}
                    >
                      <SelectTrigger className="w-[200px] text-sm h-9 transition-all duration-200">
                        <SelectValue placeholder={t("label.filter_by_client")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-slate-500" />
                            <span className="font-medium">{t("label.all_clients")}</span>
                          </div>
                        </SelectItem>
                        {clients && clients.map((client) => (
                          <SelectItem key={client.id} value={String(client.id)}>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-slate-400" />
                              <span className="font-medium">{client.clientName || `Client ${client.id}`}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex items-center gap-2">
<Input
  type="date"
  value={startDate}
  onChange={(e) => setStartDate(e.target.value)}
  className="h-9 text-sm"
/>
<span>to</span>
<Input
  type="date"
  value={endDate}
  onChange={(e) => setEndDate(e.target.value)}
  className="h-9 text-sm"
/>

</div>

                    {/* Export Button */}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="gap-2 transition-all duration-200 hover:shadow-md hover:border-blue-500 active:scale-95"
                      disabled={isExporting}
                      onClick={() => {
                        setIsExporting(true);
                        try {
                          // Filter operators by client ID if selected
                          const filteredMetrics = selectedClientId !== 'all' 
                            ? operatorMetrics.filter(metric => metric.clientId && String(metric.clientId) === selectedClientId)
                            : operatorMetrics;

                          // Prepare operator report data
                          const reportData = filteredMetrics.map((metric, idx) => {
                            const clientName = selectedClientId !== 'all' && clients 
                              ? clients.find(c => String(c.id) === selectedClientId)?.clientName || 'N/A'
                              : 'All Clients';
                            
                            return {
                              'No': idx + 1,
                              'Operator': metric.operator,
                              'Client': clientName,
                              'Total Calls': metric.totalCalls,
                              'Incoming Calls': metric.incomingCalls,
                              'Outgoing Calls': metric.outgoingCalls,
                              'Completed Calls': metric.completedCalls,
                              'Missed Calls': metric.missedCalls,
                              'Average Duration (seconds)': metric.avgDuration,
                              'Average Duration (formatted)': formatDuration(metric.avgDuration),
                              'Success Rate (%)': metric.successRate,
                              'Period': getPeriodLabelForDate(metric.date),
                              'Date': metric.date,
                            };
                          });

                          const filename = `operator_report_${selectedClientId !== 'all' ? `client_${selectedClientId}_` : ''}${new Date().toISOString().split('T')[0]}.xlsx`;
                          exportToExcel(reportData, filename);
                        } catch (error) {
                          console.error('Error exporting report:', error);
                        } finally {
                          setIsExporting(false);
                        }
                      }}
                    >
                      <Download className={`h-4 w-4 ${isExporting ? 'animate-spin' : ''}`} />
                      {isExporting ? 'Exporting...' : t('button.export')}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
                        <tr>
                          <th className="text-left py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.date')}</th>
                          <th className="text-left py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.operator')}</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.incoming')}</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.outgoing')}</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.answered')}</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.missed')}</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.avg_duration')}</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>Total Minutes</th>
                          <th className="text-center py-3 px-4 font-semibold" style={{ color: '#0ABAB5' }}>{t('label.report_operators_table_success')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loadingOperators ? (
                          <tr>
                            <td colSpan={8} className="py-8 text-center text-slate-500">
                              {t("label.loading_operator_metrics")}
                            </td>
                          </tr>
                        ) : operatorMetrics.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-8 text-center text-slate-500">
                              {t("label.no_operator_data_found_for_the_selected_client")}
                            </td>
                          </tr>
                        ) : (
                          operatorMetrics.map((metric, idx) => (
                          <tr key={idx} className="border-b border-slate-100 bg-gradient-to-r from-cyan-50 to-teal-50 transition-all duration-200 animate-fadeInUp" style={{ animationDelay: `${idx * 50}ms` }}>
                            <td className="py-3 px-4 text-slate-600">{formatDate(metric.date)}</td>
                            <td className="py-3 px-4 font-medium text-slate-900">{metric.operator}</td>
                            <td className="py-3 px-4 text-center">
                              <Badge variant="secondary" className="transition-all duration-200 hover:scale-110">{formatNumber(metric.incomingCalls)}</Badge>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <Badge variant="outline" className="transition-all duration-200 hover:scale-110">{formatNumber(metric.outgoingCalls)}</Badge>
                            </td>
                            <td className="py-3 px-4 text-center">
                            <Badge className="bg-emerald-100 text-emerald-800 transition-all duration-200 hover:scale-110">{formatNumber(metric.completedCalls)}</Badge>
                            </td>
                            <td className="py-3 px-4 text-center">
                            <Badge className="bg-red-100 text-red-800 transition-all duration-200 hover:scale-110">{metric.missedCalls}</Badge>
                            </td>
                            <td className="py-3 px-4 text-center text-slate-700">{formatDuration(metric.avgDuration)}</td>
                             <td className="py-3 px-4 text-center text-slate-700">
                    {metric.totalMinutes} mins
                  </td>
                            <td className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <Progress value={metric.successRate} className="w-12 h-1" />
                                <span className="font-semibold text-slate-900">{metric.successRate}%</span>
                              </div>
                            </td>
                          </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Daily Tab */}
            <TabsContent value="daily" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200 transition-all duration-300 hover:-translate-y-1" style={{ 
                backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
              }} onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.15)';
              }} onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
              }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t('label.distribution')}</CardTitle>
                  <CardDescription>{t('label.weekly_statistics')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg flex items-end justify-around p-4 gap-2" style={{ boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.05)' }}>
                    {dailyData.map((day, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2 animate-fadeInUp" style={{ animationDelay: `${idx * 60}ms` }}>
                        <div className="flex gap-1">
                          <div 
                            className="bg-blue-500 rounded-sm transition-all duration-300 hover:scale-125 cursor-pointer" 
                            style={{
                              width: '20px',
                              height: `${(day.incoming / 2000) * 200}px`,
                              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.5)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)'; }}
                            title={`${t('label.incoming')}: ${day.incoming}`}
                          />
                          <div 
                            className="bg-slate-700 rounded-sm transition-all duration-300 hover:scale-125 cursor-pointer" 
                            style={{
                              width: '20px',
                              height: `${(day.outgoing / 1500) * 200}px`,
                              boxShadow: '0 4px 12px rgba(55, 65, 81, 0.3)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 20px rgba(55, 65, 81, 0.5)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(55, 65, 81, 0.3)'; }}
                            title={`${t('label.outgoing')}: ${day.outgoing}`}
                          />
                          <div 
                            className="bg-emerald-500 rounded-sm transition-all duration-300 hover:scale-125 cursor-pointer" 
                            style={{
                              width: '20px',
                              height: `${(day.completed / 2000) * 200}px`,
                              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.5)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)'; }}
                            title={`${t('label.answered')}: ${day.completed}`}
                          />
                          <div 
                            className="bg-red-500 rounded-sm transition-all duration-300 hover:scale-125 cursor-pointer" 
                            style={{
                              width: '20px',
                              height: `${(day.missed / 500) * 200}px`,
                              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.5)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)'; }}
                            title={`${t('label.missed')}: ${day.missed}`}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600">{day.day}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4 mt-6 justify-center flex-wrap">
                    <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-200 cursor-pointer p-2 rounded-lg hover:bg-blue-50">
                      <div className="w-3 h-3 rounded-sm bg-blue-500" style={{ boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)' }} />
                      <span className="text-xs font-medium" style={{ color: '#0ABAB5' }}>{t('label.incoming')}</span>
                    </div>
                    <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-200 cursor-pointer p-2 rounded-lg hover:bg-slate-100">
                      <div className="w-3 h-3 rounded-sm bg-slate-700" style={{ boxShadow: '0 2px 8px rgba(55, 65, 81, 0.4)' }} />
                      <span className="text-xs font-medium" style={{ color: '#0ABAB5' }}>{t('label.outgoing')}</span>
                    </div>
                    <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-200 cursor-pointer p-2 rounded-lg hover:bg-emerald-50">
                      <div className="w-3 h-3 rounded-sm bg-emerald-500" style={{ boxShadow: '0 2px 8px rgba(16, 185, 129, 0.4)' }} />
                      <span className="text-xs font-medium" style={{ color: '#0ABAB5' }}>{t('label.answered')}</span>
                    </div>
                    <div className="flex items-center gap-2 hover:scale-110 transition-transform duration-200 cursor-pointer p-2 rounded-lg hover:bg-red-50">
                      <div className="w-3 h-3 rounded-sm bg-red-500" style={{ boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)' }} />
                      <span className="text-xs font-medium" style={{ color: '#0ABAB5' }}>{t('label.missed')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6 animate-fadeInUp">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp" style={{ 
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.15)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
                }}>
                  <CardHeader>
                    <CardTitle style={{ color: '#0ABAB5' }}>{t('label.call_type_distribution')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-center h-64">
                      <div className="relative w-40 h-40 rounded-full bg-gradient-conic from-blue-400 via-emerald-400 to-red-400 flex items-center justify-center hover:scale-110 transition-transform duration-300 animate-floatUp" style={{ boxShadow: '0 15px 40px rgba(10, 186, 181, 0.3)' }}>
                        <div className="bg-white dark:bg-slate-900 rounded-full w-32 h-32 flex flex-col items-center justify-center">
                          <div className="text-2xl font-bold" style={{ color: '#0ABAB5' }}>64%</div>
                          <div className="text-xs text-slate-600">{t('button.agent_tracker_success')}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '100ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.15)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
                }}>
                  <CardHeader>
                    <CardTitle style={{ color: '#0ABAB5' }}>{t("label.performance_statistics")}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="animate-fadeInUp" style={{ animationDelay: '120ms' }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium" style={{ color: '#0ABAB5' }}>{t("label.answer_rate")}</span>
                        <span className="text-sm font-bold text-slate-900">84%</span>
                      </div>
                      <Progress value={84} className="h-2 hover:h-3 transition-all duration-200" />
                    </div>
                    <div className="animate-fadeInUp" style={{ animationDelay: '160ms' }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium" style={{ color: '#0ABAB5' }}>{t("label.completion_level")}</span>
                        <span className="text-sm font-bold text-slate-900">92%</span>
                      </div>
                      <Progress value={92} className="h-2 hover:h-3 transition-all duration-200" />
                    </div>
                    <div className="animate-fadeInUp" style={{ animationDelay: '200ms' }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium" style={{ color: '#0ABAB5' }}>{t("label.call_quality")}</span>
                        <span className="text-sm font-bold text-slate-900">78%</span>
                      </div>
                      <Progress value={78} className="h-2 hover:h-3 transition-all duration-200" />
                    </div>
                    <div className="animate-fadeInUp" style={{ animationDelay: '240ms' }}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium" style={{ color: '#0ABAB5' }}>{t("label.operator_availability")}</span>
                        <span className="text-sm font-bold text-slate-900">88%</span>
                      </div>
                      <Progress value={88} className="h-2 hover:h-3 transition-all duration-200" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '120ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.12)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.08)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm" style={{ color: '#0ABAB5' }}>{t("label.avg_call_duration")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{t("label.2m_34s")}</div>
                    <p className="text-xs text-slate-500 mt-1">{t("label.per_call_average")}</p>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '160ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.12)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.08)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm" style={{ color: '#0ABAB5' }}>{t("label.peak_hours")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{t("label.10_am_2_pm")}</div>
                    <p className="text-xs text-slate-500 mt-1">{t("label.busiest_period")}</p>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '200ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.12)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.08)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm" style={{ color: '#0ABAB5' }}>{t("label.operator_efficiency")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900">95.2%</div>
                    <p className="text-xs text-slate-500 mt-1">{t("label.team_average")}</p>
                  </CardContent>
                </Card>

                <Card className="border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 animate-fadeInUp" style={{ 
                  animationDelay: '240ms',
                  backgroundColor: 'hsl(215.3, 27.5%, 15%)',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)'
                }} onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.12)';
                }} onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.08)';
                }}>
                  <CardHeader>
                    <CardTitle className="text-sm" style={{ color: '#0ABAB5' }}>{t("label.call_satisfaction")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900">4.6/5.0</div>
                    <p className="text-xs text-slate-500 mt-1">{t("label.customer_rating")}</p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* SLA Tab */}
            <TabsContent value="sla" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t("label.service_level_agreement_sla_metrics")}</CardTitle>
                  <CardDescription>{t("label.report_sla_description")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {calculateSLAMetrics(operatorMetrics).map((sla, idx) => (
                    <div key={idx} className="space-y-2 p-4 rounded-lg border border-slate-200 hover:border-cyan-400 transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-slate-900">{sla.name}</p>
                          <p className="text-sm text-slate-600">{t("label.target")} {sla.target}{sla.unit}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold" style={{ color: sla.compliant ? '#10b981' : '#ef4444' }}>
                            {sla.actual}{sla.unit}
                          </p>
                          <Badge variant={sla.compliant ? 'default' : 'destructive'} className="mt-1">
                            {sla.compliant ? '✓ Compliant' : '✗ Non-compliant'}
                          </Badge>
                        </div>
                      </div>
                      <Progress value={Math.min(100, (sla.actual / sla.target) * 100)} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Heatmap Tab */}
            <TabsContent value="heatmap" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t("label.call_volume_heatmap")}</CardTitle>
                  <CardDescription>{t("label.report_heatmap_description")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <div className="grid grid-cols-8 gap-1 p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg">
                      <div />
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                        <div key={day} className="text-xs font-semibold text-center text-slate-600">{day}</div>
                      ))}
                      {Array.from({ length: 24 }).map((_, hour) => (
                        <React.Fragment key={`hour-${hour}`}>
                          <div className="text-xs font-medium text-slate-600 py-1">{hour}:00</div>
                          {Array.from({ length: 7 }).map((_, dayIdx) => {
                            const intensity = Math.random() * 100;
                            const bgColor = intensity > 75 ? '#ef4444' : intensity > 50 ? '#fb923c' : intensity > 25 ? '#eab308' : '#22c55e';
                            return (
                              <div
                                key={`${hour}-${dayIdx}`}
                                className="h-8 rounded transition-all duration-200 hover:scale-110 cursor-pointer"
                                style={{
                                  backgroundColor: bgColor,
                                  opacity: Math.min(intensity / 100, 1),
                                }}
                                title={`${intensity.toFixed(0)} calls`}
                              />
                            );
                          })}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Alerts Tab */}
            <TabsContent value="alerts" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader className="flex flex-row justify-between items-center">
                  <div>
                    <CardTitle style={{ color: '#0ABAB5' }}>{t("label.alerts_and_notifications")}</CardTitle>
                    <CardDescription>{t("label.real_time_monitoring_and_alerts")}</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setAlerts(alerts.map(a => ({ ...a, acknowledged: true })))}>
                    {t("button.mark_all_as_read")}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {alerts.length === 0 ? (
                    <p className="text-center text-slate-500 py-8">{t("label.no_alerts")}</p>
                  ) : (
                    alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-lg border-l-4 flex justify-between items-start ${
                          alert.type === 'critical'
                            ? 'bg-red-50 border-red-500'
                            : alert.type === 'warning'
                            ? 'bg-yellow-50 border-yellow-500'
                            : 'bg-blue-50 border-blue-500'
                        }`}
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{alert.message}</p>
                          <p className="text-xs text-slate-600 mt-1">{alert.timestamp.toLocaleTimeString()}</p>
                        </div>
                        {!alert.acknowledged && (
                          <Badge variant="secondary" className="ml-2">{t("message.new")}</Badge>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Live Tab */}
            <TabsContent value="live" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t("label.operator_availability")}</CardTitle>
                  <CardDescription>{t("label.real_time_operator_status")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {operatorAvailability.map((av) => {

                      const statusColor = av.status === 'available' ? 'bg-green-100 text-green-800' :
                                          av.status === 'on-call' ? 'bg-blue-100 text-blue-800' :
                                          av.status === 'on-break' ? 'bg-yellow-100 text-yellow-800' : 'bg-slate-100 text-slate-800';
                      const statusIcon = av.status === 'available' ? '🟢' : av.status === 'on-call' ? '🔵' : av.status === 'on-break' ? '🟡' : '⚪';
                      
                      return (
                        <Card key={av.operatorId} className="border-slate-200">
                          <CardContent className="pt-6">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="text-2xl">{statusIcon}</span>
                              <div>
                                <p className="font-semibold text-slate-900 text-sm">{av.operatorId}</p>
                                <Badge className={statusColor} variant="secondary">{av.status}</Badge>
                              </div>
                            </div>
                            <p className="text-xs text-slate-600">{t("label.since")} {av.statusSince.toLocaleTimeString()}</p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Goals Tab */}
            <TabsContent value="goals" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t("label.performance_goals_and_benchmarks")}</CardTitle>
                  <CardDescription>{t("label.report_goals_description")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[
                    { name: 'Answer Rate', target: 95, current: 92.3, unit: '%', trend: 2.1 },
                    { name: 'Average Handle Time', target: 300, current: 285, unit: 's', trend: -5 },
                    { name: 'Calls Per Hour', target: 25, current: 28, unit: 'calls', trend: 3 },
                    { name: 'Customer Satisfaction', target: 4.8, current: 4.6, unit: '/5.0', trend: 0.1 }
                  ].map((goal, idx) => (
                    <div key={idx} className="space-y-2 p-4 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-900">{goal.name}</p>
                          <p className="text-sm text-slate-600">{t("label.target")} {goal.target}{goal.unit}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-slate-900">{goal.current}</p>
                          <div className={`flex items-center gap-1 text-xs ${goal.trend >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {goal.trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {Math.abs(goal.trend).toFixed(1)}{goal.unit}
                          </div>
                        </div>
                      </div>
                      <Progress value={Math.min(100, (goal.current / goal.target) * 100)} className="h-2" />
                      <p className="text-xs text-slate-500">{Math.round((goal.current / goal.target) * 100)}{t("label.of_target")}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Call Records Tab */}
            <TabsContent value="calls" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t("label.call_records")}</CardTitle>
                  <CardDescription>{t("label.report_call_records_description")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { from: '+998901234567', to: 'Support', duration: 245, time: '10:30 AM', outcome: 'completed' },
                      { from: 'Internal', to: '+998902345678', duration: 0, time: '10:15 AM', outcome: 'missed' },
                      { from: '+998903456789', to: 'Support', duration: 180, time: '10:00 AM', outcome: 'completed' }
                    ].map((record, idx) => (
                      <div key={idx} className="p-4 border border-slate-200 rounded-lg hover:border-cyan-400 transition-colors cursor-pointer">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900">{record.from} → {record.to}</p>
                            <p className="text-sm text-slate-600">{record.time}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-slate-900">{record.duration}{t("label.s")}</p>
                            <Badge variant={record.outcome === 'completed' ? 'default' : 'destructive'}>
                              {record.outcome}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Reports Tab */}
            <TabsContent value="reports" className="space-y-6 animate-fadeInUp">
              <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                <CardHeader>
                  <CardTitle style={{ color: '#0ABAB5' }}>{t("label.reports_and_export")}</CardTitle>
                  <CardDescription>{t("label.report_reports_description")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: 'Operator Performance', format: 'PDF', icon: FileText },
                      { name: 'Daily Statistics', format: 'Excel', icon: BarChart3 },
                      { name: 'Call Summary', format: 'CSV', icon: Download },
                      { name: 'SLA Report', format: 'PDF', icon: FileText }
                    ].map((report, idx) => {

                      const Icon = report.icon;
                      return (
                        <Button
                          key={idx}
                          variant="outline"
                          className="h-auto p-4 flex flex-col items-start justify-start hover:border-cyan-400"
                          onClick={() => {
                            const data = [{ name: report.name, generated: new Date().toISOString() }];
                            if (report.format === 'CSV') exportToCSV(data, `${report.name}.csv`);
                            else exportToJSON(data, `${report.name}.json`);
                          }}
                        >
                          <Icon className="h-5 w-5 mb-2" style={{ color: '#0ABAB5' }} />
                          <p className="font-semibold text-left text-slate-900">{report.name}</p>
                          <p className="text-xs text-slate-600">{t("button.export_as")} {report.format}</p>
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6 animate-fadeInUp">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                  <CardHeader>
                    <CardTitle style={{ color: '#0ABAB5' }} className="flex items-center gap-2">
                      {darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                      {t("label.theme")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => setDarkMode(!darkMode)}
                      variant="outline"
                      className="w-full"
                    >
                      {darkMode ? 'Light Mode' : 'Dark Mode'}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                  <CardHeader>
                    <CardTitle style={{ color: '#0ABAB5' }} className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t("label.view_mode")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Button
                      onClick={() => setViewMode('grid')}
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => setViewMode('list')}
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                  <CardHeader>
                    <CardTitle style={{ color: '#0ABAB5' }} className="flex items-center gap-2">
                      <Bookmark className="h-4 w-4" />
                      {t("label.saved_filters")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {savedFilters.savedFilters.map((filter) => (
                      <Button
                        key={filter.id}
                        variant="outline"
                        className="w-full justify-start text-left"
                        size="sm"
                      >
                        {filter.name}
                      </Button>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-slate-200" style={{ backgroundColor: 'hsl(215.3, 27.5%, 15%)' }}>
                  <CardHeader>
                    <CardTitle style={{ color: '#0ABAB5' }} className="flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      {t("label.role_and_permissions")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm font-semibold text-slate-900 mb-2">{t("label.current_role")} <span style={{ color: '#0ABAB5' }}>{selectedRole.role}</span></p>
                    <div className="flex flex-wrap gap-2">
                      {selectedRole.permissions.map((perm) => (
                        <Badge key={perm} variant="secondary">{perm}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ReportCallsOverviewPage;
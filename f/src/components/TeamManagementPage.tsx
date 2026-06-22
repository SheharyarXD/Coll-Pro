import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MultiSelect } from '@/components/ui/multi-select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { API_ENDPOINTS } from "@/constants";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { CallRecording } from '@/Interfaces/CallRecording';
import { Client } from '@/Interfaces/Client.interface';
import apiClient from "@/lib/api.ts";
import { Role } from '@/lib/mock-data';
import { PaymentHistoryData } from '@/services/reportsService';
import { ApiResponse } from "@/types/api.ts";
import { User } from "@/types/user";
import { format } from 'date-fns';
import {
    AlertTriangle,
    ArrowUp,
    Award,
    Bell,
    Calendar,
    Check,
    CheckCircle,
    Clock,
    DollarSign,
    Download,
    Edit2,
    Eye,
    Phone,
    Plus,
    RefreshCw,
    Search,
    Shield,
    Star,
    Trash2,
    TrendingUp,
    Users,
    X,
    XCircle
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DateRange } from 'react-day-picker';
import { useNavigate } from 'react-router-dom';
import {
    Area,
    AreaChart,
    Bar,
    CartesianGrid,
    Cell,
    ComposedChart,
    Legend,
    Line,
    Pie,
    PieChart,
    BarChart as RechartsBarChart,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import * as XLSX from 'xlsx';
import { useLanguage } from "../contexts/LanguageContext";

// ============= PROFESSIONAL TYPES & INTERFACES =============
interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: 'Collections' | 'Analytics' | 'Support' | 'Administration';
  position: 'Specialist' | 'Team Lead' | 'Analyst' | 'Manager';
  status: 'Active' | 'On Break' | 'Unavailable' | 'Vacant' | 'Inactive';
  shift: 'Morning' | 'Afternoon' | 'Evening';
  performance: number;
  callsToday: number;
  collectionToday: number;
  targetCollection: number;
  successRate: number;
  lastActivityTime: string;
  joinDate: string;
  totalCollections: number;
  averageCallDuration: number;
  avatar?: string;
  gender?: 'male' | 'female';
}

interface Notification {
  id: string;
  type: 'alert' | 'info' | 'warning' | 'success';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

interface ScheduleEntry {
  id: string;
  userId: string;
  memberName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'Scheduled' | 'Confirmed' | 'Cancelled' | 'Completed';
  shiftType: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  department?: string;
  breakTime?: number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface TimeOffRequest {
  id: string;
  memberId: string;
  memberName: string;
  startDate: string;
  endDate: string;
  reason: string;
  type: 'Vacation' | 'Sick Leave' | 'Personal' | 'Emergency';
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  approvedBy?: string;
}

interface ShiftSwapRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetId: string;
  targetName: string;
  scheduleId: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  respondedAt?: string;
}

interface ScheduleFormData {
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  shiftType: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  breakTime: number;
  notes: string;
}

interface AttendanceLog {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  loginTime: string | null;
  logoutTime: string | null;
  scheduledStartTime: string;
  scheduledEndTime: string;
  breakStartTime: string | null;
  breakEndTime: string | null;
  totalBreakMinutes: number;
  totalWorkMinutes: number;
  latenessMinutes: number;
  earlyLeaveMinutes: number;
  status: 'Present' | 'Late' | 'Absent' | 'On Break' | 'No Logout';
  isBlocked: boolean;
  blockReason?: string;
  notes?: string;
}

interface BlockedUserInfo {
  memberId: string;
  memberName: string;
  blockReason: 'No Logout' | 'Insufficient Usage' | 'Repeated Lateness' | 'Manual Block';
  blockDate: string;
  blockedBy: string;
  noLogoutCount: number;
  avgDailyUsageMinutes: number;
  lateCount: number;
  canUnblock: boolean;
}

interface ChartData {
  performanceData: Array<{
    name: string;
    calls: number;
    collections: number;
    efficiency: number;
    successRate: number;
  }>;
  dailyActivityData: Array<{
    time: string;
    activeCalls: number;
    completedCalls: number;
    collections: number;
  }>;
  departmentData: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  weeklyTrendData: Array<{
    day: string;
    collections: number;
    calls: number;
    target: number;
    achieved: number;
  }>;
}

// ============= PROFESSIONAL MOCK DATA WITH REALISTIC BUSINESS CONTEXT =============
const MOCK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-001',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@company.com',
    phone: '+1 555 123-4567',
    department: 'Collections',
    position: 'Specialist',
    status: 'Active',
    shift: 'Morning',
    performance: 94,
    callsToday: 28,
    collectionToday: 12500,
    targetCollection: 10000,
    successRate: 92,
    lastActivityTime: '5 minutes ago',
    joinDate: '2022-03-15',
    totalCollections: 285000,
    averageCallDuration: 18,
    avatar: '/avatar-male.svg',
    gender: 'male'
  },
  {
    id: 'tm-002',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@company.com',
    phone: '+1 555 234-5678',
    department: 'Collections',
    position: 'Specialist',
    status: 'Active',
    shift: 'Morning',
    performance: 89,
    callsToday: 24,
    collectionToday: 9800,
    targetCollection: 10000,
    successRate: 87,
    lastActivityTime: '2 minutes ago',
    joinDate: '2022-06-20',
    totalCollections: 256000,
    averageCallDuration: 16,
    avatar: '/avatar-female.svg',
    gender: 'female'
  },
  {
    id: 'tm-003',
    firstName: 'Michael',
    lastName: 'Brown',
    email: 'michael.brown@company.com',
    phone: '+1 555 345-6789',
    department: 'Analytics',
    position: 'Team Lead',
    status: 'Active',
    shift: 'Morning',
    performance: 96,
    callsToday: 32,
    collectionToday: 15200,
    targetCollection: 10000,
    successRate: 94,
    lastActivityTime: '1 minute ago',
    joinDate: '2021-04-10',
    totalCollections: 412000,
    averageCallDuration: 20,
    avatar: '/avatar-male.svg',
    gender: 'male'
  },
  {
    id: 'tm-004',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@company.com',
    phone: '+1 555 456-7890',
    department: 'Collections',
    position: 'Specialist',
    status: 'On Break',
    shift: 'Evening',
    performance: 87,
    callsToday: 0,
    collectionToday: 0,
    targetCollection: 10000,
    successRate: 85,
    lastActivityTime: '45 minutes ago',
    joinDate: '2022-07-05',
    totalCollections: 198000,
    averageCallDuration: 15,
    avatar: '/avatar-female.svg',
    gender: 'female'
  },
  {
    id: 'tm-005',
    firstName: 'Robert',
    lastName: 'Wilson',
    email: 'robert.wilson@company.com',
    phone: '+1 555 567-8901',
    department: 'Support',
    position: 'Analyst',
    status: 'Vacant',
    shift: 'Afternoon',
    performance: 76,
    callsToday: 12,
    collectionToday: 4500,
    targetCollection: 10000,
    successRate: 72,
    lastActivityTime: '2 hours ago',
    joinDate: '2023-08-12',
    totalCollections: 85000,
    averageCallDuration: 12,
    avatar: '/avatar-support-agent.svg',
    gender: 'male'
  },
  {
    id: 'tm-006',
    firstName: 'David',
    lastName: 'Martinez',
    email: 'david.martinez@company.com',
    phone: '+1 555 678-9012',
    department: 'Analytics',
    position: 'Manager',
    status: 'Unavailable',
    shift: 'Morning',
    performance: 0,
    callsToday: 0,
    collectionToday: 0,
    targetCollection: 10000,
    successRate: 0,
    lastActivityTime: '3 hours ago',
    joinDate: '2023-09-01',
    totalCollections: 0,
    averageCallDuration: 0,
    avatar: '/avatar-male.svg',
    gender: 'male'
  }
];

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-001',
    type: 'success',
    title: 'Target Exceeded',
    message: 'John Smith exceeded their target collection by 125%',
    timestamp: '2024-01-15T14:30:00',
    read: false
  },
  {
    id: 'n-002',
    type: 'warning',
    title: 'Call Volume Decrease',
    message: 'Emily Davis needs to increase calls by 15% to meet targets',
    timestamp: '2024-01-15T14:15:00',
    read: false
  },
  {
    id: 'n-003',
    type: 'info',
    title: 'Shift Report Ready',
    message: 'Today\'s shift report is ready for download',
    timestamp: '2024-01-15T13:00:00',
    read: true
  },
  {
    id: 'n-004',
    type: 'alert',
    title: 'Inactivity Alert',
    message: 'David Martinez has been inactive for 3 hours',
    timestamp: '2024-01-15T12:45:00',
    read: false
  }
];

// ============= PROFESSIONAL COLORS & STYLING =============
const PROFESSIONAL_COLORS = {
  // Corporate Primary Colors
  primary: '#1a365d',        // Deep blue
  primaryLight: '#2d5a8c',   // Corporate blue
  primaryAlt: '#0d47a1',     // Dark blue

  // Secondary Colors
  secondary: '#546e7a',      // Slate blue
  secondaryLight: '#90a4ae', // Light slate

  // Status Colors
  success: '#2e7d32',        // Professional green
  warning: '#f57c00',        // Professional orange
  danger: '#c62828',         // Professional red
  info: '#1565c0',           // Professional blue

  // Accent Colors
  accent: '#00838f',         // Teal
  accentLight: '#4db6ac',    // Light teal

  // Operational Colors
  active: '#2e7d32',         // Green
  inactive: '#616161',       // Gray
  idle: '#9c27b0',           // Purple
  collecting: '#3f51b5',     // Indigo

  // Neutral
  light: '#f5f5f5',
  lighter: '#fafafa',
  dark: '#212121',
  border: '#e0e0e0',
  background: '#0f1e3c'      // Dark blue professional background
};

const STATUS_COLORS_PROFESSIONAL = {
  'Active': { bg: '#e8f5e9', text: '#1b5e20', border: '#81c784' },
  'On Break': { bg: '#fff3e0', text: '#e65100', border: '#ffb74d' },
  'Unavailable': { bg: '#f3e5f5', text: '#4a148c', border: '#ba68c8' },
  'Vacant': { bg: '#e3f2fd', text: '#0d47a1', border: '#64b5f6' },
  'Inactive': { bg: '#ffebee', text: '#b71c1c', border: '#ef5350' },
  
  //  FOR SCHEDULE
  'Scheduled': { bg: '#e0f7ff', text: '#0077b6', border: '#0077b6' },
  'Confirmed': { bg: '#d9fce3', text: '#0a8f47', border: '#0a8f47' },
  'Cancelled': { bg: '#ffe5e5', text: '#cc0000', border: '#cc0000' },
  'Completed': { bg: '#e8f5e9', text: '#1b5e20', border: '#81c784' },

};

const DEPARTMENT_COLORS = {
  'Collections': '#1565c0',
  'Analytics': '#00838f',
  'Support': '#558b2f',
  'Administration': '#5e35b1'
};

// ============= PROFESSIONAL ENGLISH TRANSLATIONS =============
const ENGLISH_TRANSLATIONS = {
  // Header & Navigation
  header: 'Team Management System',
  subtitle: 'Performance analytics and team monitoring',

  // Dashboard Sections
  overview: 'Overview',
  teamManagement: 'Team Management',
  realtime: 'Live Monitoring',
  analytics: 'Analytics & Reports',
  schedule: 'Schedule & Shifts',
  notifications: 'Notifications',
  settings: 'Settings',

  // Statistics & Metrics
  totalCollection: 'Total Collections',
  teamPerformance: 'Team Performance',
  totalCalls: 'Total Calls',
  onlineMembers: 'Online Members',
  avgPerformance: 'Avg Performance',
  successRate: 'Success Rate',

  // Team Members
  teamMembers: 'Team Members',
  memberName: 'Member Name',
  position: 'Position',
  department: 'Department',
  email: 'Email',
  phone: 'Phone',
  status: 'Status',
  shift: 'Shift',
  joinDate: 'Join Date',
  lastActivity: 'Last Activity',
  performance: 'Performance',
  callsToday: 'Calls Today',
  collectionToday: 'Collections Today',
  target: 'Target',
  totalCollections: 'Total Collections',
  avgCallDuration: 'Avg Call Duration',

  // Actions
  actions: 'Actions',
  addMember: 'Add Member',
  editMember: 'Edit',
  delete: 'Delete',
  deleteMember: 'Delete',
  viewDetails: 'View Details',
  search: 'Search',
  filter: 'Filter',
  refresh: 'Refresh',
  export: 'Export',
  import: 'Import',
  download: 'Download',

  // Filters & Sorting
  allDepartments: 'All Departments',
  allStatuses: 'All Statuses',
  allShifts: 'All Shifts',

  // Dialogs & Forms
  confirm: 'Confirm',
  cancel: 'Cancel',
  save: 'Save',
  close: 'Close',

  // Status Messages
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Info',
  loading: 'Loading...',

  // Charts & Reports
  dailyPerformance: 'Today\'s Performance',
  weeklyTrend: 'Weekly Collections',
  activeNow: 'Active Calls',

  // Time Periods
  today: 'Today',
  week: 'Week',
  month: 'Month',
  year: 'Year',
  custom: 'Custom',

  // Additional Professional Terms
  targetAchievementRate: 'Target Achievement Rate',
  departmentPerformance: 'Department Performance',
  departmentDetails: 'Department Details',
  teamPerformanceComparison: 'Team Performance Comparison',
  efficiency: 'Team Efficiency & Success Metrics',
  callsDistribution: 'Calls Distribution',
  collectionsByMember: 'Collections by Team Member',
  keyPerformanceIndicators: 'Key Performance Indicators (KPIs)',
  totalCumulativeCollections: 'Total Collections (Cumulative)',
  avgMemberCollections: 'Avg Member Collections',
  topPerformer: 'Top Performer',
  teamScheduleShifts: 'Team Schedule & Shifts',
  shiftCoverageAnalysis: 'Shift Coverage Analysis',
  morningShift: 'Morning Shift',
  afternoonShift: 'Afternoon Shift',
  eveningShift: 'Evening Shift',
  assigned: 'Assigned',
  active: 'Active',
  daysActive: 'Days Active',
  performanceLevel: 'Performance Level',
  excellent: 'Excellent',
  good: 'Good',
  average: 'Average',
  belowAverage: 'Below Average',
  memberDetails: 'Member Details',
  teamLeadership: 'Team Leadership',
  collectionAnalysis: 'Collection Analysis',
};

// ============= COMPONENT START =============
const TeamManagementPage: React.FC = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  // ============= STATE MANAGEMENT =============
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [scheduleEntries, setScheduleEntries] = useState<ScheduleEntry[]>([]);
  const [departments, setDepartments] = useState<Array<{ id: number; name: string; description?: string }>>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUserInfo[]>([]);
  const [chartData, setChartData] = useState<ChartData>({
    performanceData: [],
    dailyActivityData: [],
    departmentData: [],
    weeklyTrendData: []
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [dateRange, setDateRange] = useState<string>('7d');
  const [sortBy, setSortBy] = useState<string>('performance');

  const [isAddDialogOpen, setIsAddDialogOpen] = useState<boolean>(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  // Schedule & Shifts Management
  const [scheduleFilterDate, setScheduleFilterDate] = useState<string>('all');
  const [scheduleFilterShift, setScheduleFilterShift] = useState<string>('all');
  const [scheduleFilterDepartment, setScheduleFilterDepartment] = useState<string>('all');
  const [scheduleFilterAgent, setScheduleFilterAgent] = useState<string>('all');
  const [scheduleViewMode, setScheduleViewMode] = useState<'all' | 'by-department' | 'by-agent' | 'calendar'>('all');
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState<boolean>(false);
  const [isScheduleEditDialogOpen, setIsScheduleEditDialogOpen] = useState<boolean>(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleEntry | null>(null);
  const [isSwapRequestDialogOpen, setIsSwapRequestDialogOpen] = useState<boolean>(false);
  const [selectedScheduleForSwap, setSelectedScheduleForSwap] = useState<ScheduleEntry | null>(null);
  const [timeOffRequests, setTimeOffRequests] = useState<TimeOffRequest[]>([]);
  const [swapRequests, setSwapRequests] = useState<ShiftSwapRequest[]>([]);
  const [isTimeOffDialogOpen, setIsTimeOffDialogOpen] = useState<boolean>(false);
  const [scheduleFormData, setScheduleFormData] = useState<ScheduleFormData>({
    userId: '',
    date: '',
    startTime: '',
    endTime: '',
    shiftType: 'Morning',
    breakTime: 60,
    notes: ''
  });
  const [scheduleFormErrors, setScheduleFormErrors] = useState<Partial<Record<keyof ScheduleFormData, string>>>({});

  const [attendanceDateFilter, setAttendanceDateFilter] = useState<string>('today');
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState<string>('all');
  const [attendanceMemberFilter, setAttendanceMemberFilter] = useState<string>('all');
  const [attendanceDateRange, setAttendanceDateRange] = useState<DateRange | undefined>(undefined);
  const [isAttendanceDetailDialogOpen, setIsAttendanceDetailDialogOpen] = useState<boolean>(false);
  const [selectedAttendanceLog, setSelectedAttendanceLog] = useState<AttendanceLog | null>(null);
  const [isBlockedUsersDialogOpen, setIsBlockedUsersDialogOpen] = useState<boolean>(false);




    //         Actual Values

     const [clients, setClients] = useState<Client[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<string>("");
     const [accounts, setAccounts] = useState([] as any[]);
      const [users, setUsers] = useState<User[] | []>([]);
        const [roles, setRoles] = useState<Role[] | []>([]);
        
const [callRecordings, setCallRecordings] = useState<CallRecording[]>([]);
const [callsCount, setCallsCount] = useState<number>(0);

  // ============= PROFESSIONAL UTILITY FUNCTIONS =============
  const calculateDaysActive = useCallback((joinDate: string): number => {
    const join = new Date(joinDate);
    const today = new Date();
    const diff = today.getTime() - join.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }, []);

  const getPerformanceLevel = useCallback((performance: number): { level: string; color: string } => {
    if (performance >= 90) return { level: 'Excellent', color: PROFESSIONAL_COLORS.success };
    if (performance >= 75) return { level: 'Good', color: PROFESSIONAL_COLORS.info };
    if (performance >= 60) return { level: 'Average', color: PROFESSIONAL_COLORS.warning };
    return { level: 'Below Average', color: PROFESSIONAL_COLORS.danger };
  }, []);

  const calculateCollectionRate = useCallback((collections: number, calls: number): number => {
    return calls > 0 ? Math.round((collections / (calls * 1000)) * 100) : 0;
  }, []);

  const getTopPerformers = useCallback((count: number = 3): TeamMember[] => {
    return [...teamMembers].sort((a, b) => b.totalCollections - a.totalCollections).slice(0, count);
  }, [teamMembers]);

  const getDepartmentStats = useCallback((dept: string): { members: TeamMember[]; totalCollections: number; avgPerformance: number } => {
    const members = teamMembers.filter(m => m.department === dept);
    const totalCollections = members.reduce((sum, m) => sum + m.collectionToday, 0);
    const avgPerformance = members.length > 0 ? Math.round(members.reduce((sum, m) => sum + m.performance, 0) / members.length) : 0;
    return { members, totalCollections, avgPerformance };
  }, [teamMembers]);

  // ============= FORMATTING FUNCTIONS =============
  const formatCurrencyUZS = useCallback((value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'UZS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }, []);

  const formatDateUS = useCallback((dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }, []);

  const formatDateTimeUS = useCallback((dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }, []);

  const formatNumberWithCommas = useCallback((value: number): string => {
    return new Intl.NumberFormat('en-US').format(value);
  }, []);


const { user } = useAuth();
const { clients: allClients } = useApp();
const handleChangeTab = (value: string) => {
  setActiveTab(value);
  // if (value === 'attendance' && attendanceLogs.length === 0) {
  if (value === 'attendance') {
    fetchAttendances();
  }
}
useEffect(() => {
  fetchAttendances();
},[attendanceDateFilter,attendanceDateRange,attendanceMemberFilter])
const fetchAttendances = async () => {
  let startDate = new Date();
  let endDate = new Date();
  switch (attendanceDateFilter){
    case 'today':
      startDate.setDate(startDate.getDate());
      break;
    case 'yesterday':
      startDate.setDate(startDate.getDate() - 1);
      endDate.setDate(endDate.getDate() - 1);
      break;
    case 'week':
      startDate.setDate(startDate.getDate() - 7);
      break;
    default:
      if(attendanceDateRange?.from){
        startDate = new Date(attendanceDateRange?.from);
        startDate.setDate(startDate.getDate() + 1);
      }
      if(attendanceDateRange?.to){
        endDate = new Date(attendanceDateRange?.to);
        endDate.setDate(endDate.getDate() + 1);
      }
      break;
  }
  const payload: Record<any, any> = {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  }
  if(attendanceMemberFilter != 'all'){
    payload.userId = attendanceMemberFilter
  }
  const response: ApiResponse = await apiClient.get(`${API_ENDPOINTS.REPORTS_ATTENDANCE}`,payload);
  if(!response.success) {
      toast({
        'title' : 'Error',
        'description': 'Something Wrong!',
        'variant': 'destructive'
      });
      return;
  }
  setAttendanceLogs(response.data)
}
// Actual Data Operations

//            fetch Clients
useEffect(() => {
  const userAccessLevel = user?.accessLevel?.toLowerCase() || "";

  let visibleClients: Client[];
  if (userAccessLevel === "admin" || userAccessLevel === "directory") {
    visibleClients = allClients;
  } else {
    visibleClients = allClients.filter(
      (acc: Client) => String(acc.userId ?? "") === String(user?.id ?? ""),
    );
  }

  setClients(visibleClients);
}, [user, allClients]);

//                     fetch departments
  const fetchDepartments = async () => {
    try {
      const res: ApiResponse<Array<{ id: number; name: string; description?: string }>> = await apiClient.get(API_ENDPOINTS.DEPARTMENTS);
      console.log("Departments:", res.data);

      if (res.success && res.data) {
        setDepartments(res.data);
      }
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };
useEffect(() => {

  fetchDepartments();
}, []);

//                     fetch schedules
const fetchSchedules = useCallback(async () => {
  try {
    const res: ApiResponse<ScheduleEntry[]> = await apiClient.get(API_ENDPOINTS.SCHEDULE);

    console.log("Schedules:", res.data);

    if (res.success && res.data) {
      const userAccessLevel = user?.accessLevel?.toLowerCase() || "";

      let visibleSchedules: ScheduleEntry[];

      if (userAccessLevel === "admin" || userAccessLevel === "directory") {
        // Admin sees all schedules
        visibleSchedules = res.data;
      } else {
        // Agents only see their own schedules (convert both to string for comparison)
        visibleSchedules = res.data.filter(
          (acc: ScheduleEntry) => String(acc.userId) === String(user?.id)
        );
      }

      setScheduleEntries(visibleSchedules);
      console.log(scheduleEntries);
    }
  } catch (err) {
    console.error("Error fetching schedules:", err);
  }
}, [user]);

useEffect(() => {
  fetchSchedules();
}, [fetchSchedules]);

const [newSchedule, setNewSchedule] = useState({
memberIds: [] as string[],  // Changed to array for multiple selection
departmentId: 0,    
date: "",
startTime: "",
endTime: "",
shiftType: "" as 'Morning' | 'Afternoon' | 'Evening' | "Night",
});

const handleCreateSchedule = async () => {
  
  try {
    // Validate
    if (!newSchedule.memberIds || newSchedule.memberIds.length === 0 || !newSchedule.date || !newSchedule.startTime || !newSchedule.endTime || !newSchedule.shiftType) {
      return toast({ title: t("message.missing_data"), description: t("message.please_fill_all_required_fields_and_select_at_least_one_team") });
    }

    // Convert member IDs to numbers
    const userIds = newSchedule.memberIds.map(id => parseInt(id)).filter(id => !isNaN(id));
    
    if (userIds.length === 0) {
      return toast({ title: t("message.error"), description: t("message.invalid_member_selection") });
    }

    // Prepare backend payload (match backend DTO)
    const payload = {
      userIds: userIds, // Array of user IDs
      shiftType: newSchedule.shiftType, // Morning | Afternoon | Evening
      date: newSchedule.date,
      startTime: newSchedule.startTime,
      endTime: newSchedule.endTime,
      status: 'Scheduled',
      departmentId: newSchedule.departmentId || null,
      createdBy: user?.id ? parseInt(String(user.id)) : null, // ID of user creating the schedule
    };

    console.log("Sending to backend:", payload);

    // POST request
    const res = await apiClient.post(API_ENDPOINTS.SCHEDULE, payload);

    if (res.success && res.data) {
      const count = Array.isArray(res.data) ? res.data.length : 1;
      toast({ title: t("button.agent_tracker_success"), description: `Schedule created successfully for ${count} team member(s)` });
      setIsScheduleDialogOpen(false);
      // Reset form
      setNewSchedule({
        memberIds: [],
        departmentId: 0,
        date: "",
        startTime: "",
        endTime: "",
        shiftType: "" as 'Morning' | 'Afternoon' | 'Evening' | "Night",
      });
      // Refresh schedules
      fetchSchedules();
    }
  } catch (err) {
    console.error("Error creating schedule:", err);
    toast({ title: t("message.error"), description: t("message.failed_to_create_schedule") });
  }
};


  const [selectedClient,setselectedClient]=useState<Client[]>();

  //     fetch accounts
    useEffect(() => {
      const fetchAccounts = async () => {
        if (!selectedClientId) return;
        console.log("Selected Status Code ID:", selectedClientId);
  
        try {
          const res: any = await apiClient.get(
            `${API_ENDPOINTS.ACCOUNT}/all/account?statusId=${selectedClientId}`
          );
  
          console.log("API Response:", res);
  
          //  Safely handle various response shapes
          const accountsData: any[] = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.data)
              ? res.data.data
              : [];
  
          if (!Array.isArray(accountsData)) {
            console.error("Expected an array but got:", accountsData);
            return;
          } 
          console.log(accountsData);
  const filteredClients = clients.filter(
            (acc: Client) => acc.id.toString() === selectedClientId
          );
          setselectedClient(filteredClients);
          // console.log(clients);
          const filteredAccounts = accountsData.filter(
            (acc: any) => acc.client?.toString() === filteredClients[0]?.clientName
          );
  
          console.log("Filtered Accounts:", filteredAccounts);
          setAccounts(filteredAccounts);
        } catch (err) {
          console.error("Error fetching accounts:", err);
        }
      };
  
      fetchAccounts();
    }, [selectedClientId]);
    interface PaymentRecord extends PaymentHistoryData {
      account:any;
      debtorId?: string;
      reference?: string;
      notes?: string;
    }

const [payments, setPayments] = useState<PaymentRecord[]>([]);

// Fetch payments for accounts
useEffect(() => {
  
  const fetchPayments = async () => {
    
    if (!accounts || accounts.length === 0) return;

    try {
      setLoading(true);

      const response: ApiResponse = await apiClient.get(API_ENDPOINTS.PAYMENTS);

      if (!response.success) {
        toast({
          title: t("message.something_went_wrong"),
          description: response.message,
          variant: "destructive",
        });
        return;
      }

      const paymentsData: PaymentRecord[] = Array.isArray(response.data)
        ? response.data
        : [];

      // Collect payments per account
      const accountsPayments: PaymentRecord[] = accounts.reduce(
        (acc: PaymentRecord[], account) => {
          if (!account?.recordNo) return acc;

          const matchedPayments = paymentsData.filter(
            (payment) => payment.account?.id === account.recordNo
          );

          return acc.concat(matchedPayments);
        },
        []
      );

      setPayments(accountsPayments);
      console.log("Accounts Payments:", accountsPayments);

    } catch (err) {
      console.error("Error fetching payment history:", err);
      setError(t("message.failed_to_fetch_payment_history"));
    } finally {
      setLoading(false);
    }
  };

  fetchPayments();
}, [accounts]);
// Summary calculations
let totalAmount = 0;
let completedAmount = 0;
let totalDebtAmount = 0;
let remainingDebtAmount = 0;
let successRate = 0;
let uniqueCollectors: string[] = [];

// Monthly calculations
let monthlyTotalAmount = 0;
let monthlyCompletedAmount = 0;

if (payments.length > 0) {
  const now = new Date();
  const currentMonth = now.getMonth(); // 0-indexed
  const currentYear = now.getFullYear();

  // All-time totals
  totalAmount = payments.reduce((sum, p) => sum + Number(p.amount), 0);

  const completedPayments = payments.filter(
    (p) => p.status.toLowerCase() === "completed"
  );
  completedAmount = completedPayments.reduce((sum, p) => sum + Number(p.amount), 0);

  totalDebtAmount = payments.reduce(
    (sum, p) => sum + (Number(p.originalDebtAmount) || 0),
    0
  );

  remainingDebtAmount = payments.reduce(
    (sum, p) => sum + (Number(p.remainingDebtAmount) || 0),
    0
  );

  // successRate = totalDebtAmount > 0 ? (completedAmount / totalDebtAmount) * 100 : 0;
   successRate = callRecordings.filter(c => c.status === 'completed').length / callRecordings.length * 100;


  uniqueCollectors = Array.from(new Set(payments.map((p) => p.collectorName))).sort();

  // Monthly totals
  const monthlyPayments = payments.filter((p) => {
    const paymentDate = new Date(p.paymentDate);
    return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
  });

  monthlyTotalAmount = monthlyPayments.reduce((sum, p) => sum + Number(p.amount), 0);

  const monthlyCompleted = monthlyPayments.filter(
    (p) => p.status.toLowerCase() === "completed"
  );
  monthlyCompletedAmount = monthlyCompleted.reduce((sum, p) => sum + Number(p.amount), 0);
}

// console.log(callRecordings);
// console.log("successRate:", successRate);
// console.log("Monthly Completed Amount:", monthlyCompletedAmount);



const fetchCallData = async () => {
  
  if (!accounts || accounts.length === 0) return;

  try {
    setLoading(true);

    const response: ApiResponse = await apiClient.get(API_ENDPOINTS.CALL_RECORD);

    if (!response.success) {
      toast({
        title: t("message.something_went_wrong"),
        description: response.message,
        variant: "destructive",
      });
      return;
    }

    const allCalls: CallRecording[] = Array.isArray(response.data)
      ? response.data
      : [];
    
    // Filter calls only for current accounts
    const filteredCalls = allCalls.filter((call) =>
      accounts.some((acc) => acc.recordNo === call.account?.recordNo)
    );

    setCallRecordings(filteredCalls);

    // Count total calls for filtered accounts
    const totalCalls = filteredCalls.length;
    setCallsCount(totalCalls);

    console.log("Filtered Calls:", filteredCalls);
    console.log("Total Calls Count:", totalCalls);
  } catch (err) {
    console.error("Error fetching call recordings:", err);
    setError(t("message.failed_to_fetch_call_recordings_data"));
    toast({
      title: t("message.error"),
      description: t("message.failed_to_load_call_recordings_please_try_again"),
      variant: "destructive",
    });
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchCallData();
}, [accounts]);

// Prepare chart data for AreaChart
const getDailyActivityData = (calls: CallRecording[]) => {
  
  if (!calls || calls.length === 0) return [];

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();

  // Filter calls for today
  const todaysCalls = calls.filter(call => {
    const callDate = new Date(call.startTime);
    return (
      callDate.getFullYear() === todayYear &&
      callDate.getMonth() === todayMonth &&
      callDate.getDate() === todayDate
    );
  });

  const activityMap: Record<string, { activeCalls: number; completedCalls: number; collections: number }> = {};

  todaysCalls.forEach(call => {
    const hour = new Date(call.startTime).getHours();
    const key = `${hour}:00`;

    if (!activityMap[key]) activityMap[key] = { activeCalls: 0, completedCalls: 0, collections: 0 };

    // Count completed calls
    if (call.status.toLowerCase() === "completed") {
      activityMap[key].completedCalls += 1;
    } else {
      activityMap[key].activeCalls += 1;
    }

    // Optional: increment collections if you have call.collectionAmount
    // activityMap[key].collections += call.collectionAmount || 0; 
  });

  return Object.keys(activityMap)
    .sort((a, b) => Number(a.split(":")[0]) - Number(b.split(":")[0]))
    .map(time => ({
      time,
      ...activityMap[time],
    }));
};


// Update chart data whenever filtered calls change
useEffect(() => {
  const dailyData = getDailyActivityData(callRecordings);
  setChartData(prev => ({
    ...prev,
    dailyActivityData: dailyData,
  }));
}, [callRecordings]);

const fetchData = async () => {
  
    try {

      const userResponse: ApiResponse = await apiClient.get(
        API_ENDPOINTS.USERS,
      );
      setUsers(userResponse.data);

      const roleResponse: ApiResponse = await apiClient.get(API_ENDPOINTS.ROLE);
      setRoles(roleResponse.data);

    } catch (err) {
      console.log(err);
      setError(t("message.failed_to_fetch_users"));
    }
  };

// Helper function to generate a safe empty TeamMember
const createEmptyTeamMember = (): TeamMember => ({
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: 'Collections',
  position: 'Specialist',
  status: 'Inactive',
  shift: 'Morning',
  performance: 0,
  callsToday: 0,
  collectionToday: 0,
  targetCollection: 0,
  successRate: 0,
  lastActivityTime: '',
  joinDate: '',
  totalCollections: 0,
  averageCallDuration: 0,
});

// --- Fetch data on mount ---
useEffect(() => {
  fetchData(); // your function to fetch users

  // Initially show one empty record to avoid crash
  setTeamMembers([createEmptyTeamMember()]);
}, []);

// Update team members whenever users or selectedClient change 
useEffect(() => {
  if (users.length === 0) {
    setTeamMembers([createEmptyTeamMember()]);
    return;
  }

  let filteredUsers = users;

  // Filter by selected client if present
  if (selectedClient?.length) {
    const clientName = selectedClient[0]?.clientName || '';
    filteredUsers = users.filter(user => user.client?.includes(clientName));
  }

  const formatted = convertUsersToTeamMembers(filteredUsers);

  setTeamMembers(formatted.length > 0 ? formatted : [createEmptyTeamMember()]);
}, [users, selectedClient]);



const convertUsersToTeamMembers = (users: User[]): TeamMember[] => {
  
  return users.map((u) => {
    
    const [firstName, ...rest] = (u.name || "").split(" ");
    const lastName = rest.join(" ");

    let department: TeamMember["department"] = "Collections";

    if (u.role === "auditor") department = "Analytics";
    else if (u.role === "supervisor") department = "Support";
    else if (u.role === "director" || u.role === "manager") {
      department = "Administration";
    }

    // -----------------------------
    // 2 Map role_slug → position
    // -----------------------------
    let position: TeamMember["position"] = "Specialist";

    if (u.role === "team_leader") position = "Team Lead";
    else if (u.role === "manager") position = "Manager";
    else if (u.role === "auditor") position = "Analyst";

    // -----------------------------
    // 3 Map liveStatus → TeamMember.status
    // -----------------------------
    let status: TeamMember["status"] = "Unavailable";

    switch (u.liveStatus) {
      case "Available":
        status = "Active";
        break;
      case "Break":
        status = "On Break";
        break;
      case "Offline":
        status = "Inactive";
        break;
      case "On Call":
        status = "Active";
        break;
    }

    let shift: TeamMember["shift"] = "Afternoon";

    if (u.accessLevel === "Morning") shift = "Morning";
    else if (u.accessLevel === "Evening") shift = "Evening";

    return {
      id: u.id,
      firstName: firstName || "",
      lastName: lastName || "",
      email: u.login || "",
      phone: u.contact || "",
      department,
      position,
      status,
      shift,
      performance: u.targetAchievement || 0,
      callsToday: u.callsToday || 0,
      collectionToday: u.amountCollected || 0,
      targetCollection: 10000,
      successRate: u.callSuccessRate || 0,
      lastActivityTime: u.lastLogin || "",
      joinDate: u.dateOfBirth ? new Date(u.dateOfBirth).toISOString() : "",
      totalCollections: u.amountCollected || 0,
      averageCallDuration: u.avgCallDuration || 0,
      avatar: u.avatar || "/default-avatar.png",
      gender: u.gender === "Male" ? "male" : "female",
    };
  });
};

interface WeeklyTrend {
  day: string;
  collections: number;
  calls: number;
  target: number;
  achieved: number; // percentage achieved vs target
}


const getWeeklyTrendData = (
  payments: any[],
  weeklyTarget: number = 100000
): WeeklyTrend[] => {
  if (!payments || payments.length === 0) {
    // Return empty week with zeros if no data
    return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => ({
      day,
      collections: 0,
      calls: 0,
      target: weeklyTarget,
      achieved: 0
    }));
  }
  // Map weekday number to name
  const dayMap = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  // Initialize weekly summary
  const weekSummary: Record<string, { collections: number; calls: number }> = {
    Mon: { collections: 0, calls: 0 },
    Tue: { collections: 0, calls: 0 },
    Wed: { collections: 0, calls: 0 },
    Thu: { collections: 0, calls: 0 },
    Fri: { collections: 0, calls: 0 },
    Sat: { collections: 0, calls: 0 },
    Sun: { collections: 0, calls: 0 },
  };

  payments.forEach(payment => {
    const date = new Date(payment.paymentDate || payment.createdAt);
    const dayName = dayMap[date.getDay()];
    const amount = Number(payment.amount) || 0;

    weekSummary[dayName].collections += amount;
    weekSummary[dayName].calls += 1; // 1 call per payment
  });

  // Convert to array with achieved %
  return Object.keys(weekSummary).map(day => {
    const { collections, calls } = weekSummary[day];
    const achieved = weeklyTarget > 0 ? Math.round((collections / weeklyTarget) * 100) : 0;
    return { day, collections, calls, target: weeklyTarget, achieved };
  });
};



const [weeklyData, setWeeklyData] = useState<WeeklyTrend[]>([]);

useEffect(() => {
  if (payments && payments.length > 0) {
    const data = getWeeklyTrendData(payments, 100000);
    setWeeklyData(data);
    console.log("Weekly Trend Data:", data);
  } else {
    // Optional: initialize with empty week if no payments
    setWeeklyData(getWeeklyTrendData([], 100000));
  }
}, [payments]);


  // ============= EVENT HANDLERS =============
  const handleAddMember = useCallback(() => {
    setSelectedMember(null);
    setIsAddDialogOpen(true);
  }, []);

  const handleEditMember = useCallback((member: TeamMember) => {
    setSelectedMember(member);
    setIsEditDialogOpen(true);
  }, []);

  const handleDeleteMember = useCallback((member: TeamMember) => {
    setSelectedMember(member);
    setIsDeleteDialogOpen(true);
  }, []);

  const confirmDelete = useCallback(() => {
    if (selectedMember) {
      setTeamMembers(prev => prev.filter(m => m.id !== selectedMember.id));
      toast({
        title: ENGLISH_TRANSLATIONS.success,
        description: `${selectedMember.firstName} ${selectedMember.lastName} has been deleted`,
      });
      setIsDeleteDialogOpen(false);
      setSelectedMember(null);
    }
  }, [selectedMember, toast]);

  const handleExportData = useCallback(() => {
    
    toast({
      title: ENGLISH_TRANSLATIONS.success,
      description: t("message.data_is_being_exported_in_csv_format"),
    });
    // TODO: Implement actual export
  }, [toast]);

  const handleRefresh = useCallback(async () => {
    
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setLoading(false);
      toast({
        title: ENGLISH_TRANSLATIONS.success,
        description: t("message.data_refreshed"),
      });
    } catch (err) {
      setLoading(false);
      toast({
        title: ENGLISH_TRANSLATIONS.error,
        description: t("message.error_refreshing_data"),
      });
    }
  }, [toast]);

  const toggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
    toast({
      title: ENGLISH_TRANSLATIONS.info,
      description: `Auto-refresh ${!autoRefresh ? 'enabled' : 'disabled'}`,
    });
  }, [autoRefresh, toast]);

  // ============= SCHEDULE FILTERING LOGIC =============
  const filteredScheduleEntries = useMemo(() => {
    let filtered = [...scheduleEntries];

    // Filter by date
    if (scheduleFilterDate !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(schedule => {
        const scheduleDate = new Date(schedule.date);
        scheduleDate.setHours(0, 0, 0, 0);
        
        if (scheduleFilterDate === 'today') {
          return scheduleDate.getTime() === today.getTime();
        } else if (scheduleFilterDate === 'week') {
          const weekStart = new Date(today);
          weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6); // End of week (Saturday)
          return scheduleDate >= weekStart && scheduleDate <= weekEnd;
        } else if (scheduleFilterDate === 'month') {
          return scheduleDate.getMonth() === today.getMonth() && 
                 scheduleDate.getFullYear() === today.getFullYear();
        }
        return true;
      });
    }

    // Filter by shift type
    if (scheduleFilterShift !== 'all') {
      filtered = filtered.filter(schedule => schedule.shiftType === scheduleFilterShift);
    }

    // Filter by department (need to match with team member's department)
    if (scheduleFilterDepartment !== 'all') {
      filtered = filtered.filter(schedule => {
        const member = teamMembers.find(m => String(m.id) === String(schedule.userId));
        return member && member.department === scheduleFilterDepartment;
      });
    }

    // Filter by agent
    if (scheduleFilterAgent !== 'all') {
      filtered = filtered.filter(schedule => String(schedule.userId) === String(scheduleFilterAgent));
    }

    return filtered;
  }, [scheduleEntries, scheduleFilterDate, scheduleFilterShift, scheduleFilterDepartment, scheduleFilterAgent, teamMembers]);

  // ============= SCHEDULE & SHIFTS MANAGEMENT FUNCTIONS =============

  const validateScheduleForm = useCallback((data: ScheduleFormData): boolean => {
    const errors: Partial<Record<keyof ScheduleFormData, string>> = {};

    if (!data.userId) {
      errors.userId = 'Please select a team member';
    }

    if (!data.date) {
      errors.date = 'Please select a date';
    }

    if (!data.startTime) {
      errors.startTime = 'Please select start time';
    }

    if (!data.endTime) {
      errors.endTime = 'Please select end time';
    }

    if (data.startTime && data.endTime) {
      const start = new Date(`2024-01-01 ${data.startTime}`);
      const end = new Date(`2024-01-01 ${data.endTime}`);
      if (end <= start) {
        errors.endTime = 'End time must be after start time';
      }

      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      if (hours > 12) {
        errors.endTime = 'Shift cannot exceed 12 hours';
      }
    }

    if (data.breakTime < 0 || data.breakTime > 120) {
      errors.breakTime = 'Break time must be between 0 and 120 minutes';
    }

    setScheduleFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, []);

  const calculateShiftHours = useCallback((startTime: string, endTime: string, breakTime: number = 0): number => {
    const start = new Date(`2024-01-01 ${startTime}`);
    const end = new Date(`2024-01-01 ${endTime}`);
    const totalMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    const workMinutes = totalMinutes - breakTime;
    return workMinutes / 60;
  }, []);

  const calculateOvertimeHours = useCallback((schedules: ScheduleEntry[], memberId: string, weekStart: Date): number => {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const weekSchedules = schedules.filter(s => {
      const scheduleDate = new Date(s.date);
      return s.userId === memberId &&
             scheduleDate >= weekStart &&
             scheduleDate < weekEnd &&
             s.status !== 'Cancelled';
    });

    const totalHours = weekSchedules.reduce((sum, s) => {
      return sum + calculateShiftHours(s.startTime, s.endTime, s.breakTime || 0);
    }, 0);

    const regularHours = 40;
    return Math.max(0, totalHours - regularHours);
  }, [calculateShiftHours]);

  const checkScheduleConflict = useCallback((schedules: ScheduleEntry[], newSchedule: Partial<ScheduleEntry>): boolean => {
    return schedules.some(existing => {
      if (existing.userId !== newSchedule.userId || existing.date !== newSchedule.date) {
        return false;
      }

      if (existing.id === newSchedule.id) {
        return false;
      }

      const existingStart = new Date(`2024-01-01 ${existing.startTime}`);
      const existingEnd = new Date(`2024-01-01 ${existing.endTime}`);
      const newStart = new Date(`2024-01-01 ${newSchedule.startTime}`);
      const newEnd = new Date(`2024-01-01 ${newSchedule.endTime}`);

      return (newStart < existingEnd && newEnd > existingStart);
    });
  }, []);

  const handleAddSchedule = useCallback(() => {
    setSelectedSchedule(null);
    setScheduleFormData({
      userId: '',
      date: '',
      startTime: '',
      endTime: '',
      shiftType: 'Morning',
      breakTime: 60,
      notes: ''
    });
    setScheduleFormErrors({});
    setIsScheduleDialogOpen(true);
  }, []);

  const handleSaveSchedule = useCallback(() => {
    
    if (!validateScheduleForm(scheduleFormData)) {
      return;
    }

    const member = teamMembers.find(m => m.id === scheduleFormData.userId);
    if (!member) return;

    const newSchedule: Partial<ScheduleEntry> = {
      userId: scheduleFormData.userId,
      date: scheduleFormData.date,
      startTime: scheduleFormData.startTime,
      endTime: scheduleFormData.endTime,
      shiftType: scheduleFormData.shiftType
    };

    if (checkScheduleConflict(scheduleEntries, newSchedule)) {
      toast({
        title: t("message.conflict_detected"),
        description: t("message.this_schedule_conflicts_with_an_existing_shift_for_this_memb"),
        variant: 'destructive'
      });
      return;
    }

    const schedule: ScheduleEntry = {
      id: `sch-${Date.now()}`,
      userId: scheduleFormData.userId,
      memberName: `${member.firstName} ${member.lastName}`,
      date: scheduleFormData.date,
      startTime: scheduleFormData.startTime,
      endTime: scheduleFormData.endTime,
      status: 'Scheduled',
      shiftType: scheduleFormData.shiftType,
      department: member.department,
      breakTime: scheduleFormData.breakTime,
      notes: scheduleFormData.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setScheduleEntries(prev => [...prev, schedule]);
    setIsScheduleDialogOpen(false);
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.schedule_created_successfully"),
    });
  }, [scheduleFormData, teamMembers, scheduleEntries, validateScheduleForm, checkScheduleConflict, toast]);

  const handleEditSchedule = useCallback((schedule: ScheduleEntry) => {
    setSelectedSchedule(schedule);
    setScheduleFormData({
      userId: schedule.userId,
      date: schedule.date,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      shiftType: schedule.shiftType,
      breakTime: schedule.breakTime || 60,
      notes: schedule.notes || ''
    });
    setScheduleFormErrors({});
    setIsScheduleEditDialogOpen(true);
  }, []);

  const handleUpdateSchedule = useCallback(() => {
    
    if (!selectedSchedule || !validateScheduleForm(scheduleFormData)) {
      return;
    }

    const updatedSchedule: ScheduleEntry = {
      ...selectedSchedule,
      date: scheduleFormData.date,
      startTime: scheduleFormData.startTime,
      endTime: scheduleFormData.endTime,
      shiftType: scheduleFormData.shiftType,
      breakTime: scheduleFormData.breakTime,
      notes: scheduleFormData.notes,
      updatedAt: new Date().toISOString()
    };

    setScheduleEntries(prev => prev.map(s => s.id === selectedSchedule.id ? updatedSchedule : s));
    setIsScheduleEditDialogOpen(false);
    toast({
      title: t("button.agent_tracker_success"),
      description: t("button.schedule_updated_successfully"),
    });
  }, [selectedSchedule, scheduleFormData, validateScheduleForm, toast]);

  const handleDeleteSchedule = useCallback((scheduleId: string) => {
    
    setScheduleEntries(prev => prev.filter(s => s.id !== scheduleId));
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.schedule_entry_deleted_successfully"),
    });
  }, [toast]);

  const handleBulkConfirmSchedules = useCallback((scheduleIds: string[]) => {
    
    setScheduleEntries(prev => prev.map(s =>
      scheduleIds.includes(s.id) ? { ...s, status: 'Confirmed' as const, updatedAt: new Date().toISOString() } : s
    ));
    toast({
      title: t("button.agent_tracker_success"),
      description: `${scheduleIds.length} schedule(s) confirmed`,
    });
  }, [toast]);

  const handleRequestSwap = useCallback((schedule: ScheduleEntry) => {
    setSelectedScheduleForSwap(schedule);
    setIsSwapRequestDialogOpen(true);
  }, []);

  const handleApproveSwap = useCallback((swapId: string) => {
    
    setSwapRequests(prev => prev.map(s =>
      s.id === swapId ? { ...s, status: 'Approved' as const, respondedAt: new Date().toISOString() } : s
    ));
    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.swap_request_approved"),
    });
  }, [toast]);

  const handleRejectSwap = useCallback((swapId: string) => {
    
    setSwapRequests(prev => prev.map(s =>
      s.id === swapId ? { ...s, status: 'Rejected' as const, respondedAt: new Date().toISOString() } : s
    ));
    toast({
      title: t("message.swap_rejected"),
      description: t("message.swap_request_has_been_rejected"),
    });
  }, [toast]);

  const getShiftCoverage = useCallback((): { [key: string]: { assigned: number; active: number; coverage: number } } => {
    const coverage: { [key: string]: { assigned: number; active: number; coverage: number } } = {};
    ['Morning', 'Afternoon', 'Evening', 'Night'].forEach(shift => {
      const shiftMembers = teamMembers.filter(m => m.shift === shift);
      const activeMembers = shiftMembers.filter(m => m.status === 'Active');
      coverage[shift] = {
        assigned: shiftMembers.length,
        active: activeMembers.length,
        coverage: shiftMembers.length > 0 ? Math.round((activeMembers.length / shiftMembers.length) * 100) : 0
      };
    });
    return coverage;
  }, [teamMembers]);

  const getTotalScheduledHours = useCallback((): number => {
    return scheduleEntries.reduce((total, entry) => {
      return total + calculateShiftHours(entry.startTime, entry.endTime, entry.breakTime || 0);
    }, 0);
  }, [scheduleEntries, calculateShiftHours]);

  const getOverdueSchedules = useCallback((): ScheduleEntry[] => {
    const now = new Date();
    return scheduleEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate < now && entry.status === 'Scheduled';
    });
  }, [scheduleEntries]);

  const getScheduleConflicts = useCallback((): { member: string; conflicts: ScheduleEntry[] }[] => {
    const conflicts: { [key: string]: ScheduleEntry[] } = {};
    scheduleEntries.forEach((entry, index) => {
      const duplicates = scheduleEntries.filter((e, i) =>
          String(e.userId) === String(entry.userId) && e.date === entry.date && i !== index
      );
      if (duplicates.length > 0) {
        conflicts[String(entry.userId)] = [...(conflicts[String(entry.userId)] || []), entry];
      }
    });
    return Object.entries(conflicts).map(([memberId, schedules]) => ({
      member: teamMembers.find(m => String(m.id) === String(memberId))?.firstName || 'Unknown',
      conflicts: schedules
    }));
  }, [scheduleEntries, teamMembers]);

  const exportSchedulesToCSV = useCallback(() => {
    
    const headers = ['Member Name', 'Department', 'Date', 'Start Time', 'End Time', 'Shift Type', 'Status', 'Break Time', 'Notes'];
    const rows = scheduleEntries.map(s => [
      s.memberName,
      s.department,
      s.date,
      s.startTime,
      s.endTime,
      s.shiftType,
      s.status,
      s.breakTime?.toString() || '0',
      s.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schedules_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();

    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.schedules_exported_successfully"),
    });
  }, [scheduleEntries, toast]);

  // ============= ATTENDANCE & TIME TRACKING FUNCTIONS =============

  const handleViewAttendanceDetails = useCallback((log: AttendanceLog) => {
    setSelectedAttendanceLog(log);
    setIsAttendanceDetailDialogOpen(true);
  }, []);

  const handleBlockUser = useCallback((memberId: string, reason: string) => {
    
    const member = teamMembers.find(m => m.id === memberId);
    if (!member) return;

    const newBlockedUser: BlockedUserInfo = {
      memberId,
      memberName: `${member.firstName} ${member.lastName}`,
      blockReason: reason as 'No Logout' | 'Insufficient Usage' | 'Repeated Lateness' | 'Manual Block',
      blockDate: new Date().toISOString(),
      blockedBy: 'Admin',
      noLogoutCount: attendanceLogs.filter(l => l.memberId === memberId && l.status === 'No Logout').length,
      avgDailyUsageMinutes: Math.round(
        attendanceLogs
          .filter(l => l.memberId === memberId)
          .reduce((sum, l) => sum + l.totalWorkMinutes, 0) /
        Math.max(1, attendanceLogs.filter(l => l.memberId === memberId).length)
      ),
      lateCount: attendanceLogs.filter(l => l.memberId === memberId && l.status === 'Late').length,
      canUnblock: true
    };

    setBlockedUsers(prev => [...prev, newBlockedUser]);
    setAttendanceLogs(prev => prev.map(log =>
      log.memberId === memberId ? { ...log, isBlocked: true, blockReason: reason } : log
    ));

    toast({
      title: t("message.user_blocked"),
      description: `${member.firstName} ${member.lastName} has been blocked for: ${reason}`,
    });
  }, [teamMembers, attendanceLogs, toast]);

  const handleUnblockUser = useCallback((memberId: string) => {
    
    const blockedUser = blockedUsers.find(u => u.memberId === memberId);
    if (!blockedUser) return;

    setBlockedUsers(prev => prev.filter(u => u.memberId !== memberId));
    setAttendanceLogs(prev => prev.map(log =>
      log.memberId === memberId ? { ...log, isBlocked: false, blockReason: undefined } : log
    ));

    toast({
      title: t("message.user_unblocked"),
      description: `${blockedUser.memberName} has been unblocked and can now access the system`,
    });
  }, [blockedUsers, toast]);

  const getFilteredAttendanceLogs = useCallback((): AttendanceLog[] => {
    let filtered = [...attendanceLogs];

    // if (attendanceDateFilter === 'custom' && attendanceDateRange?.from) {
    //   const fromDate = format(attendanceDateRange.from, 'yyyy-MM-dd');
    //   const toDate = attendanceDateRange.to ? format(attendanceDateRange.to, 'yyyy-MM-dd') : fromDate;
    //
    //   filtered = filtered.filter(log => {
    //     const logDate = log.date;
    //     return logDate >= fromDate && logDate <= toDate;
    //   });
    // } else if (attendanceDateFilter === 'today') {
    //   const today = new Date().toISOString().split('T')[0];
    //   filtered = filtered.filter(log => log.date === today);
    // } else if (attendanceDateFilter === 'yesterday') {
    //   filtered = filtered.filter(log => log.date === '2024-01-14');
    // } else if (attendanceDateFilter === 'week') {
    //   const weekAgo = new Date();
    //   weekAgo.setDate(weekAgo.getDate() - 7);
    //   filtered = filtered.filter(log => new Date(log.date) >= weekAgo);
    // }

    if (attendanceStatusFilter !== 'all') {
      filtered = filtered.filter(log => log.status === attendanceStatusFilter);
    }

    if (attendanceMemberFilter !== 'all') {
      filtered = filtered.filter(log => log.memberId === attendanceMemberFilter);
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [attendanceLogs, attendanceDateFilter, attendanceStatusFilter, attendanceMemberFilter, attendanceDateRange]);

  const getAttendanceStats = useCallback(() => {
    const logs = getFilteredAttendanceLogs();
    const present = logs.filter(l => l.status === 'Present').length;
    const late = logs.filter(l => l.status === 'Late').length;
    const absent = logs.filter(l => l.status === 'Absent').length;
    const noLogout = logs.filter(l => l.status === 'No Logout').length;
    const blocked = logs.filter(l => l.isBlocked).length;
    const avgWorkHours = logs.length > 0
      ? logs.reduce((sum, l) => sum + l.totalWorkMinutes, 0) / logs.length / 60
      : 0;
    const avgBreakMinutes = logs.length > 0
      ? logs.reduce((sum, l) => sum + l.totalBreakMinutes, 0) / logs.length
      : 0;

    return { present, late, absent, noLogout, blocked, avgWorkHours, avgBreakMinutes, total: logs.length };
  }, [getFilteredAttendanceLogs]);

  const formatTime = useCallback((time: string | null): string => {
    if (!time) return 'N/A';
    return time.substring(0, 5);
  }, []);

  const formatMinutesToHours = useCallback((minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  }, []);

  const exportAttendanceToExcel = useCallback(() => {
    
    const headers = ['Member Name', 'Date', 'Login Time', 'Logout Time', 'Scheduled Start', 'Scheduled End', 'Break Time', 'Work Time', 'Lateness', 'Status', 'Blocked', 'Notes'];
    const rows = getFilteredAttendanceLogs().map(log => [
      log.memberName,
      log.date,
      log.loginTime || 'N/A',
      log.logoutTime || 'N/A',
      log.scheduledStartTime,
      log.scheduledEndTime,
      formatMinutesToHours(log.totalBreakMinutes),
      formatMinutesToHours(log.totalWorkMinutes),
      `${log.latenessMinutes} min`,
      log.status,
      log.isBlocked ? 'Yes' : 'No',
      log.notes || ''
    ]);

    const worksheetData = [headers, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    const columnWidths = [
      { wch: 20 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
      { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 },
      { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 30 }
    ];
    worksheet['!cols'] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');

    XLSX.writeFile(workbook, `attendance_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: t("button.agent_tracker_success"),
      description: t("message.attendance_data_exported_to_excel_successfully"),
    });
  }, [getFilteredAttendanceLogs, formatMinutesToHours, toast]);

  // ============= DATA FETCHING & INITIALIZATION =============
  useEffect(() => {
    
    const fetchData = async () => {
      
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));

        // setTeamMembers(MOCK_TEAM_MEMBERS);
        setNotifications(MOCK_NOTIFICATIONS);
        // setScheduleEntries(MOCK_SCHEDULES);
        // setTimeOffRequests(MOCK_TIME_OFF_REQUESTS);
        // setSwapRequests(MOCK_SWAP_REQUESTS);
        // setAttendanceLogs(MOCK_ATTENDANCE_LOGS);
        // setBlockedUsers(MOCK_BLOCKED_USERS);

        // Generate sophisticated chart data
        const performanceData = MOCK_TEAM_MEMBERS.map(member => ({
          name: member.firstName,
          calls: member.callsToday,
          collections: member.collectionToday / 1000000,
          efficiency: member.performance,
          successRate: member.successRate
        }));

        const dailyActivityData = [
          { time: '08:00', activeCalls: 3, completedCalls: 12, collections: 4000000 },
          { time: '10:00', activeCalls: 7, completedCalls: 28, collections: 8500000 },
          { time: '12:00', activeCalls: 12, completedCalls: 45, collections: 14200000 },
          { time: '14:00', activeCalls: 10, completedCalls: 62, collections: 19500000 },
          { time: '16:00', activeCalls: 6, completedCalls: 78, collections: 25800000 },
          { time: '18:00', activeCalls: 2, completedCalls: 92, collections: 32400000 },
        ];
 
        const weeklyTrendData = [
          { day: 'Mon', collections: 125000, calls: 285, target: 100000, achieved: 125 },
          { day: 'Tue', collections: 118000, calls: 276, target: 100000, achieved: 118 },
          { day: 'Wed', collections: 135000, calls: 312, target: 100000, achieved: 135 },
          { day: 'Thu', collections: 142000, calls: 328, target: 100000, achieved: 142 },
          { day: 'Fri', collections: 158000, calls: 365, target: 100000, achieved: 158 },
          { day: 'Sat', collections: 95000, calls: 215, target: 100000, achieved: 95 },
          { day: 'Sun', collections: 82000, calls: 185, target: 100000, achieved: 82 },
        ];

        const departmentData = [
          { name: 'Collections', value: 42500, color: DEPARTMENT_COLORS['Collections'] },
          { name: 'Analytics', value: 15200, color: DEPARTMENT_COLORS['Analytics'] },
          { name: 'Support', value: 4500, color: DEPARTMENT_COLORS['Support'] },
          { name: 'Administration', value: 0, color: DEPARTMENT_COLORS['Administration'] },
        ];

        setChartData({
          performanceData,
          dailyActivityData,
          departmentData,
          weeklyTrendData
        });

        setError(null);
      } catch (err) {
        setError(t("message.error_loading_data_1mij46"));
        console.error('Data fetch error:', err);
        toast({
          title: ENGLISH_TRANSLATIONS.error,
          description: t("message.error_loading_data_1mij46"),
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [toast]);

  // ============= FILTERING & SORTING LOGIC =============
  const filteredTeamMembers = useMemo(() => {
    return teamMembers.filter(member => {
      const matchesSearch =
        member.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDepartment = departmentFilter === 'all' || member.department === departmentFilter;
      const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
      const matchesShift = shiftFilter === 'all' || member.shift === shiftFilter;

      return matchesSearch && matchesDepartment && matchesStatus && matchesShift;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'performance':
          return b.performance - a.performance;
        case 'collections':
          return b.collectionToday - a.collectionToday;
        case 'calls':
          return b.callsToday - a.callsToday;
        case 'name':
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        default:
          return 0;
      }
    });
  }, [teamMembers, searchTerm, departmentFilter, statusFilter, shiftFilter, sortBy]);

  // ============= METRICS CALCULATIONS =============
  const metrics = useMemo(() => {
    const activeMembers = teamMembers.filter(m => m.status === 'Active');
    const totalCollections = teamMembers.reduce((sum, m) => sum + m.collectionToday, 0);
    const totalCalls = teamMembers.reduce((sum, m) => sum + m.callsToday, 0);
    const avgPerformance = activeMembers.length > 0
        ? Math.round(activeMembers.reduce((sum, m) => sum + m.performance, 0) / activeMembers.length)
        : 0;
    const avgSuccessRate = activeMembers.length > 0
        ? Math.round(activeMembers.reduce((sum, m) => sum + m.successRate, 0) / activeMembers.length)
        : 0;
    const unreadNotifications = notifications.filter(n => !n.read).length;

    // Additional metrics
    const totalTargetCollection = activeMembers.reduce((sum, m) => sum + m.targetCollection, 0);
    const targetAchievementRate = totalTargetCollection > 0
      ? Math.round((totalCollections / totalTargetCollection) * 100)
      : 0;
    const departmentMetrics: Record<string, { count: number; collections: number; calls: number }> = {};
    teamMembers.forEach(m => {
      if (!departmentMetrics[m.department]) {
        departmentMetrics[m.department] = { count: 0, collections: 0, calls: 0 };
      }
      departmentMetrics[m.department].count += 1;
      departmentMetrics[m.department].collections += m.collectionToday;
      departmentMetrics[m.department].calls += m.callsToday;
    });

    return {
      totalCollections,
      avgPerformance,
      totalCalls,
      onlineMembers: activeMembers.length,
      avgSuccessRate,
      unreadNotifications,
      targetAchievementRate,
      totalMembers: teamMembers.length,
      departmentMetrics
    };
  }, [teamMembers, notifications]);

  // ============= JSX RENDER =============
  if (loading) {
    return (
        <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: PROFESSIONAL_COLORS.background }}>
          <div className="text-center">
            <div className="inline-block">
              <div className="w-12 h-12 border-4 border-gray-300 border-t-4 rounded-full animate-spin"
                   style={{ borderTopColor: PROFESSIONAL_COLORS.primaryLight }}></div>
            </div>
            <p className="mt-4" style={{ color: '#ffffff' }}>{ENGLISH_TRANSLATIONS.loading}</p>
          </div>
        </div>
    );
  }

  return (
      <div className="min-h-screen p-6" style={{ backgroundColor: PROFESSIONAL_COLORS.background }}>
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2" style={{ color: '#0ABAB5' }}>
                {ENGLISH_TRANSLATIONS.header}
              </h1>
              <p style={{ color: '#b0c4de' }}>{ENGLISH_TRANSLATIONS.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
                                <Select
                                  value={selectedClientId}
                                  onValueChange={(value) => setSelectedClientId(value)}
                                >
                                  <SelectTrigger id="filter-client">
                                    <SelectValue placeholder={t("label.client")} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {clients.length > 0 ? (
                                      clients.map((client) => (
                                        <SelectItem key={client.id} value={String(client.id)}>
                                          {client.clientName}
                                        </SelectItem>
                                      ))
                                    ) : (
                                      <SelectItem value="none" disabled>
                                        {t("label.no_clients_found")}
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                          
                              
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[140px]" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                  <SelectValue placeholder={t("label.time_period")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">{ENGLISH_TRANSLATIONS.today}</SelectItem>
                  <SelectItem value="7d">{ENGLISH_TRANSLATIONS.week}</SelectItem>
                  <SelectItem value="30d">{ENGLISH_TRANSLATIONS.month}</SelectItem>
                  <SelectItem value="365d">{ENGLISH_TRANSLATIONS.year}</SelectItem>
                </SelectContent>
              </Select>
              <Button
                  onClick={handleRefresh}
                  className="gap-2"
                  style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
              >
                <RefreshCw className="h-4 w-4" />
                {ENGLISH_TRANSLATIONS.refresh}
              </Button>
              <Button
                  onClick={handleExportData}
                  className="gap-2"
                  style={{ backgroundColor: PROFESSIONAL_COLORS.accent }}
              >
                <Download className="h-4 w-4" />
                {ENGLISH_TRANSLATIONS.export}
              </Button>
              <Button
                  variant="outline"
                  className="gap-2 relative"
                  style={{ borderColor: PROFESSIONAL_COLORS.border }}
              >
                <Bell className="h-4 w-4" />
                {metrics.unreadNotifications > 0 && (
                    <span
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full text-white text-xs flex items-center justify-center font-bold"
                        style={{ backgroundColor: PROFESSIONAL_COLORS.danger }}
                    >
                  {metrics.unreadNotifications}
                </span>
                )}
              </Button>
            </div>
          </div>

          {/* KPI Cards - Professional Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            {/* Total Collections */}
            <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
              <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.success }}></div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{ENGLISH_TRANSLATIONS.totalCollection}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {formatCurrencyUZS(completedAmount)}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <ArrowUp className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.success }} />
                      <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.success }}>+14%</p>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.success}15` }}>
                    <DollarSign className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.success }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Team Performance */}
            <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
              <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.info }}></div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{ENGLISH_TRANSLATIONS.teamPerformance}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {(monthlyCompletedAmount/10000).toFixed(3)}%
                    </p>
                    <Progress value={metrics.avgPerformance} className="mt-2 h-2" />
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.info}15` }}>
                    <Award className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.info }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Total Calls */}
            <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
              <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.accent }}></div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{ENGLISH_TRANSLATIONS.totalCalls}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {callsCount}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingUp className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.success }} />
                      <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.success }}>+22</p>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.accent}15` }}>
                    <Phone className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.accent }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Online Members */}
            <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
              <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.collecting }}></div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{ENGLISH_TRANSLATIONS.onlineMembers}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {metrics.onlineMembers}/{teamMembers.length}
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      <Users className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.collecting }} />
                      <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.collecting }}>
                        {Math.round((metrics.onlineMembers / teamMembers.length) * 100)}%
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.collecting}15` }}>
                    <Users className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.collecting }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Success Rate */}
            <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
              <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.warning }}></div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-2">{ENGLISH_TRANSLATIONS.successRate}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {successRate.toFixed(2)}%
                    </p>
                    <Progress value={successRate} className="mt-2 h-2" />
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.warning}15` }}>
                    <Star className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.warning }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Weekly Trend */}
            <Card className="shadow-sm border-0">
              <CardHeader className="pb-2">
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {ENGLISH_TRANSLATIONS.weeklyTrend}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PROFESSIONAL_COLORS.border} />
                    <XAxis dataKey="day" stroke={PROFESSIONAL_COLORS.secondary} />
                    <YAxis stroke={PROFESSIONAL_COLORS.secondary} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#fff', border: `1px solid ${PROFESSIONAL_COLORS.border}` }}
                    />
                    <Legend />
                    <Bar dataKey="collections" fill={PROFESSIONAL_COLORS.success} radius={[8, 8, 0, 0]} />
                    <Line
                        type="monotone"
                        dataKey="target"
                        stroke={PROFESSIONAL_COLORS.warning}
                        strokeWidth={2}
                        dot={{ fill: PROFESSIONAL_COLORS.warning }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Daily Activity */}
            <Card className="shadow-sm border-0">
              <CardHeader className="pb-2">
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {ENGLISH_TRANSLATIONS.dailyPerformance}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
  <AreaChart data={chartData.dailyActivityData}>
    <CartesianGrid strokeDasharray="3 3" stroke={PROFESSIONAL_COLORS.border} />
    <XAxis dataKey="time" stroke={PROFESSIONAL_COLORS.secondary} />
    <YAxis stroke={PROFESSIONAL_COLORS.secondary} />
    <Tooltip
      contentStyle={{ backgroundColor: '#fff', border: `1px solid ${PROFESSIONAL_COLORS.border}` }}
    />
    <Area
      type="monotone"
      dataKey="completedCalls"
      fill={PROFESSIONAL_COLORS.collecting}
      stroke={PROFESSIONAL_COLORS.collecting}
      fillOpacity={0.3}
    />
  </AreaChart>
</ResponsiveContainer>

              </CardContent>
            </Card>
          </div>
        </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={handleChangeTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
          <TabsTrigger value="overview">{ENGLISH_TRANSLATIONS.overview}</TabsTrigger>
          <TabsTrigger value="team">{ENGLISH_TRANSLATIONS.teamManagement}</TabsTrigger>
          <TabsTrigger value="analytics">{ENGLISH_TRANSLATIONS.analytics}</TabsTrigger>
          <TabsTrigger value="schedule">{ENGLISH_TRANSLATIONS.schedule}</TabsTrigger>
          <TabsTrigger value="attendance">{t("label.attendance_and_time")}</TabsTrigger>
        </TabsList>

          {/* Team Management Tab */}
          <TabsContent value="team" className="space-y-6">
            <Card className="shadow-sm border-0">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                    {ENGLISH_TRANSLATIONS.teamMembers}
                  </CardTitle>
                  {/* <Button
                      onClick={handleAddMember}
                      className="gap-2"
                      style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
                  >
                    <Plus className="h-4 w-4" />
                    {ENGLISH_TRANSLATIONS.addMember}
                  </Button> */}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder={ENGLISH_TRANSLATIONS.search}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                        style={{ borderColor: PROFESSIONAL_COLORS.border }}
                    />
                  </div>

                  <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                      <SelectValue placeholder={ENGLISH_TRANSLATIONS.department} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{ENGLISH_TRANSLATIONS.allDepartments}</SelectItem>
                      <SelectItem value="Collections">{t("label.collections")}</SelectItem>
                      <SelectItem value="Analytics">{t("button.analytics")}</SelectItem>
                      <SelectItem value="Support">{t("label.support")}</SelectItem>
                      <SelectItem value="Administration">{t("label.administration")}</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                      <SelectValue placeholder={ENGLISH_TRANSLATIONS.status} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{ENGLISH_TRANSLATIONS.allStatuses}</SelectItem>
                      <SelectItem value="Active">{t("message.active")}</SelectItem>
                      <SelectItem value="On Break">{t("label.on_break")}</SelectItem>
                      <SelectItem value="Unavailable">{t("label.unavailable")}</SelectItem>
                      <SelectItem value="Vacant">{t("label.vacant")}</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                      <SelectValue placeholder={t("label.sort_by_5yc1rb")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="performance">{t("button.performance")}</SelectItem>
                      <SelectItem value="collections">{t("label.collections")}</SelectItem>
                      <SelectItem value="calls">{t("label.calls")}</SelectItem>
                      <SelectItem value="name">{t("label.name")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Team Members Table */}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                      <TableRow style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.memberName}
                        </TableHead>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.position}
                        </TableHead>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.department}
                        </TableHead>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.status}
                        </TableHead>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.performance}
                        </TableHead>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.collectionToday}
                        </TableHead>
                        <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                          {ENGLISH_TRANSLATIONS.actions}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTeamMembers?filteredTeamMembers.map((member) => {
                        const statusStyle = STATUS_COLORS_PROFESSIONAL[member.status];
                        return (
                            <TableRow key={member.id} style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-3">
                                  {member.avatar && (
                                      <img
                                          src={member.avatar}
                                          alt={`${member.firstName} ${member.lastName}`}
                                          className="h-10 w-10 rounded-full flex-shrink-0"
                                          style={{ objectFit: 'cover' }}
                                      />
                                  )}
                                  <span>{member.firstName} {member.lastName}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-sm">{member.position}</TableCell>
                              <TableCell className="text-sm">{member.department}</TableCell>
                              <TableCell>
                                <Badge
                                    className="font-semibold"
                                    style={{
                                      backgroundColor: statusStyle.bg,
                                      color: statusStyle.text,
                                      border: `1px solid ${statusStyle.border}`
                                    }}
                                >
                                  {member.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">{member.performance}%</span>
                                  <Progress value={member.performance} className="w-16 h-2" />
                                </div>
                              </TableCell>
                              <TableCell className="font-semibold">
                                {formatCurrencyUZS(member.collectionToday)}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => handleEditMember(member)}
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => handleDeleteMember(member)}
                                  >
                                    <Trash2 className="h-4 w-4 text-red-600" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                        );
                      }):""}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>



          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Target Achievement Section */}
            <Card className="shadow-sm border-0">
              <CardHeader>
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {t("label.target_achievement_rate")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-end justify-between mb-2">
                      <p className="text-sm font-medium text-gray-600">{t("label.achievement_rate")}</p>
                      <span className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.success }}>
                      {metrics.targetAchievementRate}%
                    </span>
                    </div>
                    <Progress value={metrics.targetAchievementRate} className="h-3" />
                  </div>
                  <div className="flex items-center justify-center p-4 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.collecting}15` }}>
                    <div className="text-center">
                      <p className="text-xs text-gray-600 mb-2">{t("label.total_collection")}</p>
                      <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.collecting }}>
                        {formatCurrencyUZS(totalAmount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center p-4 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.warning}15` }}>
                    <div className="text-center">
                      <p className="text-xs text-gray-600 mb-2">{t("label.total_calls")}</p>
                      <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.warning }}>
                        {callsCount}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Department Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-sm border-0">
                <CardHeader>
                  <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                    {t("label.department_performance")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                          data={chartData.departmentData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                      >
                        {chartData.departmentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrencyUZS(Number(value))} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-sm border-0">
                <CardHeader>
                  <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                    {t("label.department_details")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {Object.entries(metrics.departmentMetrics).map(([dept, data]: [string, any]) => (
                        <div key={dept} className="p-4 rounded-lg" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-sm">{dept}</p>
                              <p className="text-xs text-gray-600">{data.count} {t("label.members")}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-sm">{formatCurrencyUZS(data.collections)}</p>
                              <p className="text-xs text-gray-600">{data.calls} {t("label.calls")}</p>
                            </div>
                          </div>
                          <Progress value={(data.collections / metrics.totalCollections) * 100} className="h-2" />
                        </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Trends */}
            <Card className="shadow-sm border-0">
              <CardHeader>
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {t("label.team_performance_comparison")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={350}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PROFESSIONAL_COLORS.border} />
                    <XAxis type="number" dataKey="performance" name="Performance %" stroke={PROFESSIONAL_COLORS.secondary} />
                    <YAxis type="number" dataKey="successRate" name="Success Rate %" stroke={PROFESSIONAL_COLORS.secondary} />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        contentStyle={{ backgroundColor: '#fff', border: `1px solid ${PROFESSIONAL_COLORS.border}` }}
                    />
                    <Scatter name="Team Members" data={teamMembers} fill={PROFESSIONAL_COLORS.collecting} />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab - Enhanced */}
          <TabsContent value="analytics" className="space-y-6">
            {/* Efficiency & Success Rate */}
            <Card className="shadow-sm border-0">
              <CardHeader>
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {t("label.team_efficiency_and_success_metrics")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsBarChart data={chartData.performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PROFESSIONAL_COLORS.border} />
                    <XAxis dataKey="name" stroke={PROFESSIONAL_COLORS.secondary} />
                    <YAxis stroke={PROFESSIONAL_COLORS.secondary} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#fff', border: `1px solid ${PROFESSIONAL_COLORS.border}` }}
                    />
                    <Legend />
                    <Bar dataKey="efficiency" fill={PROFESSIONAL_COLORS.info} name="Efficiency %" />
                    <Bar dataKey="successRate" fill={PROFESSIONAL_COLORS.success} name="Success Rate %" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Calls & Collections Trend */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-sm border-0">
                <CardHeader>
                  <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                    {t("label.calls_distribution")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={chartData.performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={PROFESSIONAL_COLORS.border} />
                      <XAxis dataKey="name" stroke={PROFESSIONAL_COLORS.secondary} />
                      <YAxis stroke={PROFESSIONAL_COLORS.secondary} />
                      <Tooltip contentStyle={{ backgroundColor: '#fff', border: `1px solid ${PROFESSIONAL_COLORS.border}` }} />
                      <Bar dataKey="calls" fill={PROFESSIONAL_COLORS.accent} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-sm border-0">
                <CardHeader>
                  <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                    {t("label.collections_by_team_member")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={chartData.performanceData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke={PROFESSIONAL_COLORS.border} />
                      <XAxis type="number" stroke={PROFESSIONAL_COLORS.secondary} />
                      <YAxis dataKey="name" type="category" stroke={PROFESSIONAL_COLORS.secondary} />
                      <Tooltip contentStyle={{ backgroundColor: '#fff', border: `1px solid ${PROFESSIONAL_COLORS.border}` }} />
                      <Bar dataKey="collections" fill={PROFESSIONAL_COLORS.success} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Advanced Analytics Metrics */}
            <Card className="shadow-sm border-0">
              <CardHeader>
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {t("label.key_performance_indicators_kpis")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg border" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <p className="text-xs text-gray-600 mb-2">{t("label.avg_call_duration")}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {Math.round(teamMembers.reduce((sum, m) => sum + m.averageCallDuration, 0) / teamMembers.length)} {t("label.min_2bf6")}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <p className="text-xs text-gray-600 mb-2">{t("label.total_collections_cumulative")}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {formatCurrencyUZS(teamMembers.reduce((sum, m) => sum + m.totalCollections, 0))}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <p className="text-xs text-gray-600 mb-2">{t("label.avg_member_collections")}</p>
                    <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {formatCurrencyUZS(teamMembers.reduce((sum, m) => sum + m.totalCollections, 0) / teamMembers.length)}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <p className="text-xs text-gray-600 mb-2">{t("label.top_performer")}</p>
                    <p className="text-lg font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                      {teamMembers.reduce((max, m) => m.totalCollections > max.totalCollections ? m : max)?.firstName}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule & Shifts Tab */}
          <TabsContent value="schedule" className="space-y-6">
            {/* Schedule KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Shift Coverage KPI */}
              <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
                <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.success }}></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 mb-2">{t("label.shift_coverage")}</p>
                      <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                        {Math.round((teamMembers.filter(m => m.status === 'Active').length / teamMembers.length) * 100)}%
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Users className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.success }} />
                        <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.success }}>
                          {teamMembers.filter(m => m.status === 'Active').length} {t("message.active")}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.success}15` }}>
                      <Users className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.success }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Total Scheduled Hours */}
              <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
                <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.info }}></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 mb-2">{t("label.total_scheduled_hours")}</p>
                      <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                        {getTotalScheduledHours().toFixed(1)}{t("message.h")}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Clock className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.info }} />
                        <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.info }}>
                          {t("label.this_week_mwvrbq")}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.info}15` }}>
                      <Clock className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.info }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pending Confirmations */}
              <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
                <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.warning }}></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 mb-2">{t("label.pending_confirmations")}</p>
                      <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                        {scheduleEntries.filter(s => s.status === 'Scheduled').length}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <AlertTriangle className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.warning }} />
                        <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.warning }}>
                          {t("label.needs_action")}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.warning}15` }}>
                      <AlertTriangle className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.warning }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Schedule Conflicts */}
              <Card className="overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border-0">
                <div className="h-1" style={{ backgroundColor: PROFESSIONAL_COLORS.danger }}></div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 mb-2">{t("label.conflicts_detected")}</p>
                      <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>
                        {getScheduleConflicts().length}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Shield className="h-4 w-4" style={{ color: PROFESSIONAL_COLORS.danger }} />
                        <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.danger }}>
                          {t("label.review_required")}
                        </p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: `${PROFESSIONAL_COLORS.danger}15` }}>
                      <AlertTriangle className="h-6 w-6" style={{ color: PROFESSIONAL_COLORS.danger }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Schedule Management Card */}
            <Card className="shadow-sm border-0">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                    {t("label.schedule_management")}
                  </CardTitle>
                  <div className="flex gap-2 flex-wrap">
                      <Button
                          onClick={exportSchedulesToCSV}
                          variant="outline"
                          className="gap-2"
                          style={{ borderColor: PROFESSIONAL_COLORS.border }}
                      >
                          <Download className="h-4 w-4" />
                          {t("button.export_csv")}
                      </Button>
                      <Button
                          onClick={() => {
                            
                              const pendingIds = scheduleEntries.filter(s => s.status === 'Scheduled').map(s => s.id);
                              if (pendingIds.length > 0) {
                                  handleBulkConfirmSchedules(pendingIds);
                              } else {
                                  toast({ title: t("button.info"), description: t("button.no_pending_schedules_to_confirm") });
                              }
                          }}
                          variant="outline"
                          className="gap-2"
                          style={{ borderColor: PROFESSIONAL_COLORS.border }}
                      >
                          <CheckCircle className="h-4 w-4" />
                          {t("button.confirm_all")}
                      </Button>
                      <Button
                      onClick={handleAddSchedule}
                      className="gap-2"
                      style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
                  >
                    <Plus className="h-4 w-4" />
                    {t("button.add_schedule")}
                  </Button>
                  </div>

                </div>
              </CardHeader>
              <CardContent className="p-6">
                {/* View Mode Tabs */}
                <div className="flex gap-2 mb-6 border-b" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                  <Button
                      variant={scheduleViewMode === 'all' ? 'default' : 'ghost'}
                      onClick={() => setScheduleViewMode('all')}
                      className="rounded-b-none"
                      style={scheduleViewMode === 'all' ? { backgroundColor: PROFESSIONAL_COLORS.primary } : {}}
                  >
                    {t("button.all_schedules")}
                  </Button>
                  <Button
                      variant={scheduleViewMode === 'by-department' ? 'default' : 'ghost'}
                      onClick={() => { setScheduleViewMode('by-department'); setScheduleFilterDepartment('all'); }}
                      className="rounded-b-none"
                      style={scheduleViewMode === 'by-department' ? { backgroundColor: PROFESSIONAL_COLORS.primary } : {}}
                  >
                    {t("button.by_department")}
                  </Button>
                  <Button
                      variant={scheduleViewMode === 'by-agent' ? 'default' : 'ghost'}
                      onClick={() => { setScheduleViewMode('by-agent'); setScheduleFilterAgent('all'); }}
                      className="rounded-b-none"
                      style={scheduleViewMode === 'by-agent' ? { backgroundColor: PROFESSIONAL_COLORS.primary } : {}}
                  >
                    {t("button.by_agent")}
                  </Button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Select value={scheduleFilterDate} onValueChange={setScheduleFilterDate}>
                      <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }} className="pl-10">
                        <SelectValue placeholder={t("label.placeholder_filter_by_date")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("label.all_dates")}</SelectItem>
                        <SelectItem value="today">{t("label.today")}</SelectItem>
                        <SelectItem value="week">{t("label.this_week")}</SelectItem>
                        <SelectItem value="month">{t("label.this_month")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Select value={scheduleFilterShift} onValueChange={setScheduleFilterShift}>
                    <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                      <SelectValue placeholder={t("label.filter_by_shift")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("label.all_shifts")}</SelectItem>
                      <SelectItem value="Morning">{t("label.morning")}</SelectItem>
                      <SelectItem value="Afternoon">{t("label.afternoon")}</SelectItem>
                      <SelectItem value="Evening">{t("label.evening")}</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={scheduleFilterDepartment} onValueChange={setScheduleFilterDepartment}>
                    <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                      <SelectValue placeholder={t("label.filter_by_department")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("label.all_departments")}</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={scheduleFilterAgent} onValueChange={setScheduleFilterAgent}>
                    <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                      <SelectValue placeholder={t("label.filter_by_agent")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t("label.all_agents")}</SelectItem>
                      {teamMembers.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                      variant="outline"
                      onClick={() => {
                        setScheduleFilterDate('all');
                        setScheduleFilterShift('all');
                        setScheduleFilterDepartment('all');
                        setScheduleFilterAgent('all');
                      }}
                      style={{ borderColor: PROFESSIONAL_COLORS.border }}
                  >
                    {t("button.clear_filters")}
                  </Button>
                </div>

                {/* Conditional View - All Schedules */}
                {scheduleViewMode === 'all' && (
                    <div className="overflow-x-auto">
                    {scheduleEntries.length === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-600 mb-2">{t("label.no_schedules_found")}</p>
                      <p className="text-sm text-gray-500 mb-4">{t("label.create_your_first_schedule_to_get_started")}</p>
                      <Button onClick={handleAddSchedule} style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}>
                        <Plus className="h-4 w-4 mr-2" />
                        {t("button.add_schedule")}
                      </Button>
                    </div>
                  ) : (
                      <Table>
                        <TableHeader style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                        <TableRow style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.member_name")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.department")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("button.label_date")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.time_range")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.shift_type")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.break")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.hours")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.status")}</TableHead>
                          <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("button.actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                       <TableBody>
  {filteredScheduleEntries.length === 0 ? (
    <TableRow>
      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
        {t("label.no_schedules_found_matching_the_selected_filters")}
      </TableCell>
    </TableRow>
  ) : (
    filteredScheduleEntries.map((schedule, index) => {
      
      // Find the member for this schedule (convert both to string for comparison)
      const member = teamMembers.find(m => String(m.id) === String(schedule.userId));
      const hours = calculateShiftHours(schedule.startTime, schedule.endTime, schedule.breakTime || 0);
      // Skip if member not found
      if (!member) return null;

      return (
        <TableRow
          key={schedule.id || `schedule-${index}`}
          style={{ borderColor: PROFESSIONAL_COLORS.border }}
          className="hover:bg-gray-50"
        >
          {/* Member */}
          <TableCell className="font-medium">
            <div className="flex items-center gap-3">
              {member.avatar && (
                <img
                  src={member.avatar}
                  alt={`${member.firstName} ${member.lastName}`}
                  className="h-8 w-8 rounded-full flex-shrink-0"
                />
              )}
              <span>{member.firstName} {member.lastName}</span>
            </div>
          </TableCell>

          {/* Department */}
          <TableCell>
            <span className="text-sm text-gray-600">{member.department}</span>
          </TableCell>

          {/* Shift Type (from schedule) */}


          {/* Date */}
          <TableCell className="text-sm">
            {schedule.date}
          </TableCell>

          {/* Time */}
          <TableCell className="text-sm">
            {schedule.startTime} - {schedule.endTime}
          </TableCell>
        <TableCell>
            <Badge
              style={{
                backgroundColor: `${DEPARTMENT_COLORS[member.department]}20`,
                color: DEPARTMENT_COLORS[member.department],
              }}
            >
              {schedule.shiftType}
            </Badge>
          </TableCell>
            <TableCell className="text-sm text-gray-600">
              {schedule.breakTime || 0} {t("label.min_2bf6")}
            </TableCell>
            <TableCell className="text-sm font-semibold">
              {hours.toFixed(1)}{t("message.h")}
            </TableCell>
          {/* Status */}
          <TableCell>
            <Badge
              style={{
                backgroundColor:
                  STATUS_COLORS_PROFESSIONAL[schedule.status]?.bg || '#e0f7ff',
                color:
                  STATUS_COLORS_PROFESSIONAL[schedule.status]?.text || '#0077b6',
                border: `1px solid ${
                  STATUS_COLORS_PROFESSIONAL[schedule.status]?.border || '#0077b6'
                }`,
              }}
            >
              {schedule.status}
            </Badge>
          </TableCell>

          {/* Actions */}
          <TableCell>
            <div className="flex items-center gap-1">
              {/* Edit Schedule */}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleEditSchedule(schedule)}
                className="text-blue-600 hover:text-blue-800"
                title={t("button.edit_schedule")}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
                {schedule.status !== 'Confirmed' && schedule.status !== 'Completed' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleBulkConfirmSchedules([schedule.id])}
                    className="text-green-600 hover:text-green-800"
                    title={t("button.confirm_schedule")}
                  >
                    <CheckCircle className="h-4 w-4" />
                  </Button>
                )}
              {/* Request Swap */}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleRequestSwap(schedule)}
                className="text-purple-600 hover:text-purple-800"
                title={t("button.request_swap")}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>

              {/* Delete */}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDeleteSchedule(schedule.id)}
                className="text-red-600 hover:text-red-800"
                title={t("button.delete_schedule")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
      );
    }).filter(Boolean)
  )}
</TableBody>

                      </Table>
                      )}
                    </div>
                )}

                {/* Conditional View - By Department */}
                {scheduleViewMode === 'by-department' && (
                    <div className="space-y-6">
                      {departments.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          {t("label.loading_departments")}
                        </div>
                      ) : (
                        departments
                          .filter(dept => scheduleFilterDepartment === 'all' || dept.name === scheduleFilterDepartment)
                          .map((dept) => {
                            
                            const deptMembers = teamMembers.filter(m => m.department === dept.name);
                            // Get schedules for this department's members (convert both to string for comparison)
                            const deptSchedules = filteredScheduleEntries.filter(schedule => {
                              const member = teamMembers.find(m => String(m.id) === String(schedule.userId));
                              return member && member.department === dept.name;
                            });
                            const activeCount = deptMembers.filter(m => m.status === 'Active').length;
                            // Get department color (use a default if not found in DEPARTMENT_COLORS)
                            const deptColor = DEPARTMENT_COLORS[dept.name as keyof typeof DEPARTMENT_COLORS] || PROFESSIONAL_COLORS.primary;
                            
                            return (
                                <Card key={dept.id} className="shadow-sm border-0">
                                  <CardHeader className="pb-3">
                                    <div className="flex justify-between items-center">
                                      <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${deptColor}20` }}>
                                          <Users className="h-5 w-5" style={{ color: deptColor }} />
                                        </div>
                                        <div>
                                          <h3 className="text-lg font-bold">{dept.name}</h3>
                                          <p className="text-sm text-gray-600">{activeCount} {t("label.active_qbfja0")} {deptMembers.length} {t("label.total")}</p>
                                          {dept.description && (
                                            <p className="text-xs text-gray-500 mt-1">{dept.description}</p>
                                          )}
                                        </div>
                                      </div>
                                      <Badge style={{ backgroundColor: deptColor, color: 'white' }}>
                                        {activeCount}/{deptMembers.length} {t("label.online")}
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  <CardContent>
                                    <div className="overflow-x-auto">
                                      <Table>
                                        <TableHeader style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                          <TableRow style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                                            <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.agent_name")}</TableHead>
                                            <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.status")}</TableHead>
                                            <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.shift")}</TableHead>
                                            <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("button.performance")}</TableHead>
                                            <TableHead className="font-bold" style={{ color: PROFESSIONAL_COLORS.primary }}>{t("button.actions")}</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {deptMembers.map((member, idx) => (
                                              <TableRow key={member.id} style={{ borderColor: PROFESSIONAL_COLORS.border }} className="hover:bg-gray-50">
                                                <TableCell className="font-medium">
                                                  <div className="flex items-center gap-3">
                                                    {member.avatar && (
                                                        <img
                                                            src={member.avatar}
                                                            alt={`${member.firstName} ${member.lastName}`}
                                                            className="h-8 w-8 rounded-full flex-shrink-0"
                                                            style={{ objectFit: 'cover' }}
                                                        />
                                                    )}
                                                    <span>{member.firstName} {member.lastName}</span>
                                                  </div>
                                                </TableCell>
                                                <TableCell>
                                                  <Badge style={{
                                                    backgroundColor: STATUS_COLORS_PROFESSIONAL[member.status].bg,
                                                    color: STATUS_COLORS_PROFESSIONAL[member.status].text
                                                  }}>
                                                    {member.status}
                                                  </Badge>
                                                </TableCell>
                                                <TableCell>
                                                  <Badge style={{ backgroundColor: `${DEPARTMENT_COLORS[member.department]}20`, color: DEPARTMENT_COLORS[member.department] }}>
                                                    {member.shift}
                                                  </Badge>
                                                </TableCell>
                                                <TableCell>
                                                  <div className="flex items-center gap-2">
                                                    <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                      <div className="h-full" style={{ width: `${member.performance}%`, backgroundColor: member.performance >= 80 ? PROFESSIONAL_COLORS.success : member.performance >= 60 ? PROFESSIONAL_COLORS.warning : PROFESSIONAL_COLORS.danger }}></div>
                                                    </div>
                                                    <span className="text-sm font-bold">{member.performance}%</span>
                                                  </div>
                                                </TableCell>
                                                <TableCell>
                                                  <div className="flex items-center gap-1">
                                                    <Button size="sm" variant="ghost" className="text-blue-600" title={t("button.edit")}>
                                                      <Edit2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="sm" variant="ghost" className="text-purple-600" title={t("button.swap")}>
                                                      <RefreshCw className="h-4 w-4" />
                                                    </Button>
                                                  </div>
                                                </TableCell>
                                              </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </div>
                                  </CardContent>
                                </Card>
                            );
                          })
                      )}
                    </div>
                )}

                {/* Conditional View - By Agent */}
                {scheduleViewMode === 'by-agent' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {teamMembers.map((member, index) => (
                            <Card key={member.id} className="shadow-sm border-0 hover:shadow-lg transition-all duration-300">
                              <CardHeader className="pb-3">
                                <div className="flex justify-between items-start gap-3">
                                  <div className="flex gap-3 flex-1">
                                    {member.avatar && (
                                        <img
                                            src={member.avatar}
                                            alt={`${member.firstName} ${member.lastName}`}
                                            className="h-12 w-12 rounded-full flex-shrink-0"
                                            style={{ objectFit: 'cover' }}
                                        />
                                    )}
                                    <div className="flex-1">
                                      <h3 className="text-lg font-bold">{member.firstName} {member.lastName}</h3>
                                      <p className="text-sm text-gray-600">{member.position}</p>
                                    </div>
                                  </div>
                                  <Badge style={{
                                    backgroundColor: STATUS_COLORS_PROFESSIONAL[member.status].bg,
                                    color: STATUS_COLORS_PROFESSIONAL[member.status].text
                                  }}>
                                    {member.status}
                                  </Badge>
                                </div>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="p-2 rounded" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                    <p className="text-xs text-gray-600">{t("label.department")}</p>
                                    <p className="font-bold text-sm">{member.department}</p>
                                  </div>
                                  <div className="p-2 rounded" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                    <p className="text-xs text-gray-600">{t("label.shift")}</p>
                                    <p className="font-bold text-sm">{member.shift}</p>
                                  </div>
                                  <div className="p-2 rounded" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                    <p className="text-xs text-gray-600">{t("button.performance")}</p>
                                    <p className="font-bold text-sm" style={{ color: DEPARTMENT_COLORS[member.department] }}>{member.performance}%</p>
                                  </div>
                                  <div className="p-2 rounded" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                    <p className="text-xs text-gray-600">{t("label.calls_today")}</p>
                                    <p className="font-bold text-sm">{member.callsToday}</p>
                                  </div>
                                </div>
                                <div className="pt-2 border-t" style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                                  <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => handleEditSchedule({
                                          id: `schedule-${index}`,
                                          userId: member.id,
                                          memberName: `${member.firstName} ${member.lastName}`,
                                          date: '2024-01-15',
                                          startTime: '08:00',
                                          endTime: '17:00',
                                          status: 'Confirmed',
                                          shiftType: member.shift as 'Morning' | 'Afternoon' | 'Evening'
                                        })}
                                        style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
                                    >
                                      <Edit2 className="h-4 w-4 mr-1" />
                                      {t("button.edit")}
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => handleRequestSwap({
                                          id: `schedule-${index}`,
                                          userId: member.id,
                                          memberName: `${member.firstName} ${member.lastName}`,
                                          date: '2024-01-15',
                                          startTime: '08:00',
                                          endTime: '17:00',
                                          status: 'Confirmed',
                                          shiftType: member.shift as 'Morning' | 'Afternoon' | 'Evening'
                                        })}
                                        style={{ borderColor: PROFESSIONAL_COLORS.border }}
                                    >
                                      <RefreshCw className="h-4 w-4 mr-1" />
                                      {t("button.swap")}
                                    </Button>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                        ))}
                      </div>
                    </div>
                )}
              </CardContent>
            </Card>

            {/* Shift Coverage Analysis */}
            <Card className="shadow-sm border-0">
              <CardHeader>
                <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
                  {t("label.shift_coverage_analysis")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {['Morning', 'Afternoon', 'Evening'].map((shift) => {
                    
                    const shiftMembers = teamMembers.filter(m => m.shift === shift);
                    const activeMembers = shiftMembers.filter(m => m.status === 'Active');
                    const coverage = shiftMembers.length > 0 ? Math.round((activeMembers.length / shiftMembers.length) * 100) : 0;
                    const shiftColor = coverage >= 80 ? PROFESSIONAL_COLORS.success : coverage >= 60 ? PROFESSIONAL_COLORS.warning : PROFESSIONAL_COLORS.danger;

                    return (
                        <div key={shift} className="p-4 rounded-lg border-2 transition-all hover:shadow-md" style={{ borderColor: shiftColor }}>
                          <div className="flex items-center justify-between mb-4">
                            <p className="font-semibold text-lg">{shift} {t("label.shift")}</p>
                            <Badge style={{ backgroundColor: `${shiftColor}20`, color: shiftColor }}>
                              {coverage}%
                            </Badge>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-gray-600">{t("label.coverage_status")}</span>
                                <span className="font-bold">{activeMembers.length}/{shiftMembers.length}</span>
                              </div>
                              <Progress value={coverage} className="h-2" />
                            </div>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <div className="p-2 rounded" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                <p className="text-xs text-gray-600">{t("label.assigned")}</p>
                                <p className="text-lg font-bold">{shiftMembers.length}</p>
                              </div>
                              <div className="p-2 rounded" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                                <p className="text-xs text-gray-600">{t("message.active")}</p>
                                <p className="text-lg font-bold">{activeMembers.length}</p>
                              </div>
                            </div>
                            {coverage < 60 && (
                                <div className="mt-3 p-2 rounded" style={{ backgroundColor: `${PROFESSIONAL_COLORS.danger}15` }}>
                                  <p className="text-xs font-semibold" style={{ color: PROFESSIONAL_COLORS.danger }}>
                                    {t("label.low_coverage_consider_reassignments")}
                                  </p>
                                </div>
                            )}
                          </div>
                        </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* Attendance & Time Tracking Tab */}
        <TabsContent value="attendance" className="space-y-6">
          {/* Attendance Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {(() => {
              
              const stats = getAttendanceStats();
              return (
                <>
                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">{t("message.total_records")}</p>
                          <p className="text-2xl font-bold">{stats.total}</p>
                        </div>
                        <Clock className="h-8 w-8 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">{t("message.present")}</p>
                          <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.success }}>{stats.present}</p>
                        </div>
                        <CheckCircle className="h-8 w-8" style={{ color: PROFESSIONAL_COLORS.success }} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">{t("message.late")}</p>
                          <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.warning }}>{stats.late}</p>
                        </div>
                        <Clock className="h-8 w-8" style={{ color: PROFESSIONAL_COLORS.warning }} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">{t("message.absent")}</p>
                          <p className="text-2xl font-bold" style={{ color: PROFESSIONAL_COLORS.danger }}>{stats.absent}</p>
                        </div>
                        <XCircle className="h-8 w-8" style={{ color: PROFESSIONAL_COLORS.danger }} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">{t("message.no_logout")}</p>
                          <p className="text-2xl font-bold text-red-600">{stats.noLogout}</p>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-red-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">{t("message.blocked")}</p>
                          <p className="text-2xl font-bold text-red-700">{stats.blocked}</p>
                        </div>
                        <Shield className="h-8 w-8 text-red-700" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="shadow-md border-0">
                    <CardContent className="p-4">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">{t("message.avg_work_time")}</p>
                        <p className="text-xl font-bold">{stats.avgWorkHours.toFixed(1)}{t("message.h")}</p>
                        <p className="text-xs text-gray-500">{t("message.break_x1i5vf")} {stats.avgBreakMinutes.toFixed(0)}{t("message.m")}</p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              );
            })()}
          </div>

          {/* Filters and Actions */}
          <Card className="shadow-md border-0">
            <CardContent className="p-4">
              <div className="space-y-4">
                {/* First Row: Main Filters */}
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <Select value={attendanceDateFilter} onValueChange={(value) => {
                      setAttendanceDateFilter(value);
                      if (value !== 'custom') {
                        setAttendanceDateRange(undefined);
                      }
                    }}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="today">{t("label.today")}</SelectItem>
                        <SelectItem value="yesterday">{t("label.yesterday")}</SelectItem>
                        <SelectItem value="week">{t("label.last_7_days")}</SelectItem>
                        <SelectItem value="custom">{t("label.custom")}</SelectItem>
                        {/*<SelectItem value="all">All Time</SelectItem>*/}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1 min-w-[200px]">
                    <Select value={attendanceStatusFilter} onValueChange={setAttendanceStatusFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("label.all_status")}</SelectItem>
                        <SelectItem value="Present">{t("message.present")}</SelectItem>
                        <SelectItem value="Late">{t("message.late")}</SelectItem>
                        <SelectItem value="Absent">{t("message.absent")}</SelectItem>
                        <SelectItem value="No Logout">{t("message.no_logout")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex-1 min-w-[200px]">
                    <Select value={attendanceMemberFilter} onValueChange={setAttendanceMemberFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("label.all_members")}</SelectItem>
                        {teamMembers.map(member => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    onClick={exportAttendanceToExcel}
                    style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {t("button.export_excel")}
                  </Button>

                  <Button
                    onClick={() => setIsBlockedUsersDialogOpen(true)}
                    variant="outline"
                    className="border-red-600 text-red-600"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    {t("button.blocked_users")}{blockedUsers.length})
                  </Button>
                </div>

                {/* Second Row: Date Range Picker (shown only when Custom Range is selected) */}
                {attendanceDateFilter === 'custom' && (
                  <div className="flex items-center gap-4 p-4 rounded-lg" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                    <label className="text-sm font-semibold text-gray-700">{t("label.select_date_range_ybkgb")}</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={`w-[300px] justify-start text-left font-normal ${!attendanceDateRange && 'text-muted-foreground'}`}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {attendanceDateRange?.from ? (
                            attendanceDateRange.to ? (
                              <>
                                {format(attendanceDateRange.from, 'MMM dd, yyyy')} -{' '}
                                {format(attendanceDateRange.to, 'MMM dd, yyyy')}
                              </>
                            ) : (
                              format(attendanceDateRange.from, 'MMM dd, yyyy')
                            )
                          ) : (
                            <span>{t("button.pick_a_date_range")}</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="range"
                          selected={attendanceDateRange}
                          onSelect={setAttendanceDateRange}
                          numberOfMonths={2}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {attendanceDateRange && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setAttendanceDateRange(undefined)}
                        className="text-red-600"
                      >
                        <X className="h-4 w-4 mr-1" />
                        {t("button.clear")}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Attendance Logs Table */}
          <Card className="shadow-md border-0">
            <CardHeader>
              <CardTitle style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.attendance_logs")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("label.member")}</TableHead>
                      <TableHead>{t("button.label_date")}</TableHead>
                      <TableHead>{t("label.login_time")}</TableHead>
                      <TableHead>{t("label.logout_time")}</TableHead>
                      <TableHead>{t("label.scheduled")}</TableHead>
                      <TableHead>{t("label.break_time")}</TableHead>
                      <TableHead>{t("label.work_time")}</TableHead>
                      <TableHead>{t("label.lateness")}</TableHead>
                      <TableHead>{t("label.status")}</TableHead>
                      <TableHead>{t("button.actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getFilteredAttendanceLogs().map((log) => (
                      <TableRow key={log.id} className={log.isBlocked ? 'bg-red-50' : ''}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {log.memberName}
                            {log.isBlocked && (
                              <Shield className="h-4 w-4 text-red-600"/>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{log.date}</TableCell>
                        <TableCell>
                          <span className={log.latenessMinutes > 0 ? 'text-orange-600 font-semibold' : ''}>
                            {formatTime(log.loginTime)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={!log.logoutTime ? 'text-red-600 font-semibold' : ''}>
                            {formatTime(log.logoutTime)}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {formatTime(log.scheduledStartTime)} - {formatTime(log.scheduledEndTime)}
                        </TableCell>
                        <TableCell>{formatMinutesToHours(log.totalBreakMinutes)}</TableCell>
                        <TableCell>
                          <span className={log.totalWorkMinutes < 5 ? 'text-red-600 font-semibold' : ''}>
                            {formatMinutesToHours(log.totalWorkMinutes)}
                          </span>
                        </TableCell>
                        <TableCell>
                          {log.latenessMinutes > 0 ? (
                            <span className="text-orange-600 font-semibold">{log.latenessMinutes} {t("label.min_2bf6")}</span>
                          ) : (
                            <span className="text-green-600">{t("label.on_time")}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            style={{
                              backgroundColor:
                                log.status === 'Present' ? '#e8f5e9' :
                                log.status === 'Late' ? '#fff3e0' :
                                log.status === 'No Logout' ? '#ffebee' :
                                log.status === 'Absent' ? '#fce4ec' : '#f5f5f5',
                              color:
                                log.status === 'Present' ? '#1b5e20' :
                                log.status === 'Late' ? '#e65100' :
                                log.status === 'No Logout' ? '#b71c1c' :
                                log.status === 'Absent' ? '#880e4f' : '#616161'
                            }}
                          >
                            {log.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleViewAttendanceDetails(log)}
                              title={t("button.view_details")}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {!log.isBlocked && (log.status === 'No Logout' || log.totalWorkMinutes < 5 || log.latenessMinutes >= 15) && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600"
                                onClick={() => {
                                  const reason =
                                    log.status === 'No Logout' ? 'No Logout' :
                                    log.totalWorkMinutes < 5 ? 'Insufficient Usage' :
                                    'Repeated Lateness';
                                  handleBlockUser(log.memberId, reason);
                                }}
                                title={t("button.block_user")}
                              >
                                <Shield className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {getFilteredAttendanceLogs().length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    {t("label.no_attendance_records_found_for_the_selected_filters")}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        </Tabs>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{ENGLISH_TRANSLATIONS.editMember}</DialogTitle>
              <DialogDescription>
                {selectedMember && `${selectedMember.firstName} ${selectedMember.lastName}`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">{t("label.edit_form_member_edit_module")}</p>
              <Button
                  onClick={() => setIsEditDialogOpen(false)}
                  style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
              >
                {ENGLISH_TRANSLATIONS.close}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{ENGLISH_TRANSLATIONS.deleteMember}</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedMember &&
                    `Are you sure you want to delete ${selectedMember.firstName} ${selectedMember.lastName}?`
                }
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{ENGLISH_TRANSLATIONS.cancel}</AlertDialogCancel>
              <AlertDialogAction
                  onClick={confirmDelete}
                  style={{ backgroundColor: PROFESSIONAL_COLORS.danger }}
              >
                {ENGLISH_TRANSLATIONS.delete}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Add Schedule Dialog */}
        <Dialog open={isScheduleDialogOpen} onOpenChange={(open) => {
          setIsScheduleDialogOpen(open);
          if (!open) {
            // Reset form when dialog closes
            setNewSchedule({
              memberIds: [],
              departmentId: 0,
              date: "",
              startTime: "",
              endTime: "",
              shiftType: "" as 'Morning' | 'Afternoon' | 'Evening' | "Night",
            });
          }
        }}>
  <DialogContent className="max-w-md">
    <DialogHeader>
      <DialogTitle style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.add_new_schedule")}</DialogTitle>
      <DialogDescription>
        {t("label.create_a_new_shift_schedule_for_one_or_more_team_members")}
      </DialogDescription>
    </DialogHeader>
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.team_members")} <span className="text-red-500">*</span></label>
        <MultiSelect
          options={teamMembers.map(member => `${member.id}:${member.firstName} ${member.lastName} - ${member.department}`)}
          selected={newSchedule.memberIds}
          onChange={(selected) => {
            // Extract member IDs from the selected options (format: "id:name - dept")
            const memberIds = selected.map(option => option.split(':')[0]);
            setNewSchedule(prev => ({ ...prev, memberIds }));
          }}
          placeholder={t("label.select_team_member_s")}
          showSelectAll={true}
          searchPlaceholder="Search team members..."
        />
      </div>

  <div>
    <label className="text-sm font-medium text-gray-700 mb-2 block">{t("button.label_date")}</label>
    <Input
      type="date"
      value={newSchedule.date}
      onChange={(e) => setNewSchedule(prev => ({ ...prev, date: e.target.value }))}
      style={{ borderColor: PROFESSIONAL_COLORS.border }}
    />
  </div>

  <div className="grid grid-cols-2 gap-4">
    <div>
      <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.start_time")}</label>
      <Input
        type="time"
        value={newSchedule.startTime}
        onChange={(e) => setNewSchedule(prev => ({ ...prev, startTime: e.target.value }))}
        style={{ borderColor: PROFESSIONAL_COLORS.border }}
      />
    </div>
    <div>
      <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.end_time")}</label>
      <Input
        type="time"
        value={newSchedule.endTime}
        onChange={(e) => setNewSchedule(prev => ({ ...prev, endTime: e.target.value }))}
        style={{ borderColor: PROFESSIONAL_COLORS.border }}
      />
    </div>
  </div>

  <div>
    <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.shift_type")}</label>
    <Select
      value={newSchedule.shiftType}
      onValueChange={(val) => setNewSchedule(prev => ({ ...prev, shiftType: val as 'Morning' | 'Afternoon' | 'Evening' | 'Night' }))}
    >
      <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
        <SelectValue placeholder={t("label.select_shift")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Morning">{t("label.morning_6_00_am_2_00_pm")}</SelectItem>
        <SelectItem value="Afternoon">{t("label.afternoon_2_00_pm_10_00_pm")}</SelectItem>
        <SelectItem value="Evening">{t("label.evening_10_00_pm_6_00_am")}</SelectItem>
         <SelectItem value="Night">{t("label.night_10_00_pm_6_00_am")}</SelectItem>
      </SelectContent>
    </Select>
  </div>

  <div className="pt-4 flex gap-3">
    <Button
      variant="outline"
      onClick={() => setIsScheduleDialogOpen(false)}
      className="flex-1"
      style={{ borderColor: PROFESSIONAL_COLORS.border }}
    >
      {t("button.cancel")}
    </Button>
    <Button
      onClick={handleCreateSchedule}
      className="flex-1"
      style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
    >
      <Plus className="h-4 w-4 mr-2" />
      {t("button.create_schedule")}
    </Button>
  </div>
</div>


  </DialogContent>
</Dialog>

        {/* <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle style={{ color: PROFESSIONAL_COLORS.primary }}>Add New Schedule</DialogTitle>
              <DialogDescription>
                Create a new shift schedule for a team member
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Team Member</label>
                <Select>
                  <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamMembers.map(member => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.firstName} {member.lastName} - {member.department}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Date</label>
                <Input type="date" style={{ borderColor: PROFESSIONAL_COLORS.border }} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Start Time</label>
                  <Input type="time" style={{ borderColor: PROFESSIONAL_COLORS.border }} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">End Time</label>
                  <Input type="time" style={{ borderColor: PROFESSIONAL_COLORS.border }} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Shift Type</label>
                <Select>
                  <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <SelectValue placeholder="Select shift" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning">Morning (6:00 AM - 2:00 PM)</SelectItem>
                    <SelectItem value="Afternoon">Afternoon (2:00 PM - 10:00 PM)</SelectItem>
                    <SelectItem value="Evening">Evening (10:00 PM - 6:00 AM)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 flex gap-3">
                <Button
                    variant="outline"
                    onClick={() => setIsScheduleDialogOpen(false)}
                    className="flex-1"
                    style={{ borderColor: PROFESSIONAL_COLORS.border }}
                >
                  Cancel
                </Button>
               <Button
  onClick={handleCreateSchedule}
  className="flex-1"
  style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
>
  <Plus className="h-4 w-4 mr-2" />
  Create Schedule
</Button>

              </div>
            </div>
          </DialogContent>
        </Dialog> */}

        {/* Edit Schedule Dialog */}
        <Dialog open={isScheduleEditDialogOpen} onOpenChange={setIsScheduleEditDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle style={{ color: PROFESSIONAL_COLORS.primary }}>{t("button.edit_schedule")}</DialogTitle>
              <DialogDescription>
                {selectedSchedule && `Update schedule for ${selectedSchedule.memberName}`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">{t("button.label_date")}</label>
                <Input type="date" defaultValue={selectedSchedule?.date} style={{ borderColor: PROFESSIONAL_COLORS.border }} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.start_time")}</label>
                  <Input type="time" defaultValue={selectedSchedule?.startTime} style={{ borderColor: PROFESSIONAL_COLORS.border }} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.end_time")}</label>
                  <Input type="time" defaultValue={selectedSchedule?.endTime} style={{ borderColor: PROFESSIONAL_COLORS.border }} />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.status")}</label>
                <Select>
                  <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <SelectValue placeholder={t("label.select_status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Scheduled">{t("label.scheduled")}</SelectItem>
                    <SelectItem value="Confirmed">{t("label.confirmed")}</SelectItem>
                    <SelectItem value="Cancelled">{t("label.cancelled")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 flex gap-3">
                <Button
                    variant="outline"
                    onClick={() => setIsScheduleEditDialogOpen(false)}
                    className="flex-1"
                    style={{ borderColor: PROFESSIONAL_COLORS.border }}
                >
                  {t("button.cancel")}
                </Button>
                <Button
                    onClick={() => {
                      
                      toast({ title: t("button.agent_tracker_success"), description: t("button.schedule_updated_successfully") });
                      setIsScheduleEditDialogOpen(false);
                    }}
                    className="flex-1"
                    style={{ backgroundColor: PROFESSIONAL_COLORS.primary }}
                >
                  <Check className="h-4 w-4 mr-2" />
                  {t("button.update_schedule")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Shift Swap Request Dialog */}
        <Dialog open={isSwapRequestDialogOpen} onOpenChange={setIsSwapRequestDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle style={{ color: PROFESSIONAL_COLORS.primary }}>{t("label.request_shift_swap")}</DialogTitle>
              <DialogDescription>
                {selectedScheduleForSwap && `Request swap for ${selectedScheduleForSwap.memberName}'s shift`}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 rounded-lg" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                <p className="text-sm font-semibold mb-2">{t("label.current_shift_details")}</p>
                <div className="text-sm space-y-1">
                  <p><span className="text-gray-600">{t("label.date")}</span> <span className="font-medium">{selectedScheduleForSwap?.date}</span></p>
                  <p><span className="text-gray-600">{t("label.time")}</span> <span className="font-medium">{selectedScheduleForSwap?.startTime} - {selectedScheduleForSwap?.endTime}</span></p>
                  <p><span className="text-gray-600">{t("message.type")}</span> <span className="font-medium">{selectedScheduleForSwap?.shiftType}</span></p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.request_swap_with")}</label>
                <Select>
                  <SelectTrigger style={{ borderColor: PROFESSIONAL_COLORS.border }}>
                    <SelectValue placeholder={t("label.select_team_member")} />
                  </SelectTrigger>
                  <SelectContent>
                    {teamMembers.filter(m => m.id !== selectedScheduleForSwap?.userId).map(member => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.firstName} {member.lastName}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">{t("label.reason_for_swap")}</label>
                <Input
                    placeholder={t("label.enter_reason_for_swap_request")}
                    style={{ borderColor: PROFESSIONAL_COLORS.border }}
                    className="text-sm"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <Button
                    variant="outline"
                    onClick={() => setIsSwapRequestDialogOpen(false)}
                    className="flex-1"
                    style={{ borderColor: PROFESSIONAL_COLORS.border }}
                >
                  {t("button.cancel")}
                </Button>
                <Button
                    onClick={() => {
                      
                      toast({
                        title: t("button.agent_tracker_success"),
                        description: t("button.shift_swap_request_submitted_successfully")
                      });
                      setIsSwapRequestDialogOpen(false);
                    }}
                    className="flex-1"
                    style={{ backgroundColor: PROFESSIONAL_COLORS.info }}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t("button.submit_request")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        {/* Attendance Detail Dialog */}
      <Dialog open={isAttendanceDetailDialogOpen} onOpenChange={setIsAttendanceDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle style={{ color: PROFESSIONAL_COLORS.primary }}>
              {t("label.attendance_details")}
            </DialogTitle>
            <DialogDescription>
              {selectedAttendanceLog && `${selectedAttendanceLog.memberName} - ${selectedAttendanceLog.date}`}
            </DialogDescription>
          </DialogHeader>
          {selectedAttendanceLog && (
            <div className="space-y-4">
              {/* Status Banner */}
              {selectedAttendanceLog.isBlocked && (
                <div className="p-4 rounded-lg bg-red-50 border-2 border-red-600">
                  <div className="flex items-center gap-3">
                    <Shield className="h-6 w-6 text-red-600" />
                    <div>
                      <p className="font-bold text-red-900">{t("label.user_is_blocked")}</p>
                      <p className="text-sm text-red-700">
                        {t("label.reason_pmi1ey")} {selectedAttendanceLog.blockReason}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Time Details */}
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-gray-600 mb-1">{t("label.login_time")}</p>
                    <p className="text-2xl font-bold">
                      {formatTime(selectedAttendanceLog.loginTime)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t("label.scheduled_llsua5")} {formatTime(selectedAttendanceLog.scheduledStartTime)}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-gray-600 mb-1">{t("label.logout_time")}</p>
                    <p className={`text-2xl font-bold ${!selectedAttendanceLog.logoutTime ? 'text-red-600' : ''}`}>
                      {formatTime(selectedAttendanceLog.logoutTime)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t("label.scheduled_llsua5")} {formatTime(selectedAttendanceLog.scheduledEndTime)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Work and Break Time */}
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-gray-600 mb-1">{t("label.total_work_time")}</p>
                    <p className={`text-xl font-bold ${selectedAttendanceLog.totalWorkMinutes < 5 ? 'text-red-600' : ''}`}>
                      {formatMinutesToHours(selectedAttendanceLog.totalWorkMinutes)}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-gray-600 mb-1">{t("label.break_time")}</p>
                    <p className="text-xl font-bold">
                      {formatMinutesToHours(selectedAttendanceLog.totalBreakMinutes)}
                    </p>
                    {selectedAttendanceLog.breakStartTime && (
                      <p className="text-xs text-gray-500">
                        {formatTime(selectedAttendanceLog.breakStartTime)} - {formatTime(selectedAttendanceLog.breakEndTime)}
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <p className="text-xs text-gray-600 mb-1">{t("label.lateness")}</p>
                    <p className={`text-xl font-bold ${selectedAttendanceLog.latenessMinutes > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                      {selectedAttendanceLog.latenessMinutes > 0
                        ? `${selectedAttendanceLog.latenessMinutes} min`
                        : 'On Time'}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Status Badge */}
              <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: PROFESSIONAL_COLORS.light }}>
                <p className="font-semibold">{t("label.status")}</p>
                <Badge
                  className="text-lg px-4 py-2"
                  style={{
                    backgroundColor:
                      selectedAttendanceLog.status === 'Present' ? '#e8f5e9' :
                      selectedAttendanceLog.status === 'Late' ? '#fff3e0' :
                      selectedAttendanceLog.status === 'No Logout' ? '#ffebee' :
                      selectedAttendanceLog.status === 'Absent' ? '#fce4ec' : '#f5f5f5',
                    color:
                      selectedAttendanceLog.status === 'Present' ? '#1b5e20' :
                      selectedAttendanceLog.status === 'Late' ? '#e65100' :
                      selectedAttendanceLog.status === 'No Logout' ? '#b71c1c' :
                      selectedAttendanceLog.status === 'Absent' ? '#880e4f' : '#616161'
                  }}
                >
                  {selectedAttendanceLog.status}
                </Badge>
              </div>

              {/* Notes */}
              {selectedAttendanceLog.notes && (
                <div className="p-4 rounded-lg border">
                  <p className="text-xs text-gray-600 mb-2">{t("label.notes")}</p>
                  <p className="text-sm">{selectedAttendanceLog.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="pt-4 flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsAttendanceDetailDialogOpen(false)}
                  className="flex-1"
                >
                  {t("button.close")}
                </Button>
                {!selectedAttendanceLog.isBlocked && (
                  selectedAttendanceLog.status === 'No Logout' ||
                  selectedAttendanceLog.totalWorkMinutes < 5 ||
                  selectedAttendanceLog.latenessMinutes >= 15
                ) && (
                  <Button
                    onClick={() => {
                      const reason =
                        selectedAttendanceLog.status === 'No Logout' ? 'No Logout' :
                        selectedAttendanceLog.totalWorkMinutes < 5 ? 'Insufficient Usage' :
                        'Repeated Lateness';
                      handleBlockUser(selectedAttendanceLog.memberId, reason);
                      setIsAttendanceDetailDialogOpen(false);
                    }}
                    className="flex-1"
                    style={{ backgroundColor: PROFESSIONAL_COLORS.danger }}
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    {t("button.block_user")}
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Blocked Users Dialog */}
      <Dialog open={isBlockedUsersDialogOpen} onOpenChange={setIsBlockedUsersDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{t("button.blocked_users")}</DialogTitle>
            <DialogDescription>
              {t("label.view_team_members_who_have_been_flagged_and_unblock_them_whe")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {blockedUsers.length === 0 ? (
              <div className="rounded-lg border border-dashed border-red-300 bg-red-50 p-6 text-center">
                <p className="text-sm font-semibold text-red-600">{t("label.no_users_are_blocked_right_now")}</p>
                <p className="text-xs text-red-500 mt-1">
                  {t("label.blocked_users_will_appear_here_with_unblock_actions")}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {blockedUsers.map((user) => (
                  <Card key={user.memberId} className="border border-red-200 bg-white">
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{user.memberName}</p>
                          <p className="text-xs text-muted-foreground">
                            {t("label.blocked_on")} {user.blockDate ? format(new Date(user.blockDate), 'MMM dd, yyyy') : 'N/A'} {t("label.by_2fr")} {user.blockedBy}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 border border-red-100 hover:bg-red-50"
                          onClick={() => handleUnblockUser(user.memberId)}
                        >
                          {t("button.unblock")}
                        </Button>
                      </div>
                      <div className="grid gap-3 text-sm text-muted-foreground mt-4 sm:grid-cols-2">
                        <p>
                          <span className="font-semibold text-gray-700">{t("label.reason_pmi1ey")}</span> {user.blockReason || 'Not specified'}
                        </p>
                        <p>
                          <span className="font-semibold text-gray-700">{t("label.late_records")}</span> {user.lateCount || 0}
                        </p>
                        <p>
                          <span className="font-semibold text-gray-700">{t("label.no_logout_count")}</span> {user.noLogoutCount || 0}
                        </p>
                        <p>
                          <span className="font-semibold text-gray-700">{t("label.avg_daily_usage")}</span>{' '}
                          {user.avgDailyUsageMinutes ? `${user.avgDailyUsageMinutes} min` : 'N/A'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={() => setIsBlockedUsersDialogOpen(false)}>
              {t("button.close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeamManagementPage;

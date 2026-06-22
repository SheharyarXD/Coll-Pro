import {apiClient, mockApiResponse} from "../lib/api";
import {ApiResponse} from "../types/api";
import {API_ENDPOINTS} from "@/constants";
import * as XLSX from "xlsx";

// Report data interfaces
export interface CollectorPerformanceData {
  collectorName: string;
  assignedAccounts: number;
  recoveredAmount: string;
  recoveredPercentage: number;
  followUps: number;
  ptpSuccessRate: number;
  avgDaysToCollect: number;
  fieldVisitOutcomes: string;
  callsMade: number;
  successfulCalls: number;
  totalRecovered: number;
}

export interface DailyActivityData {
  date: string;
  collectorName: string;
  callsMade: number;
  smsSent: number;
  fieldVisits: number;
  notesAdded: number;
  newPTPs: number;
  successfulContacts: number;
  recoveredAmount: number;
  answeredCalls:number;
  ringingNoAnswer:number;
  ptpAmount:number;
}

export interface PromiseToPayData {
  id: string;
  collectorName: string;
  debtorName: string;
  status: "Collected" | "Pending" | "Missed" | "Broken";
  date: string;
  amount: string;
  promiseDate: string;
  actualPaymentDate?: string;
  notes?: string;
}

export interface PaymentHistoryData {
  id: string;
  debtorName: string;
  accountNumber: string;
  paymentDate: string;
  amount: number;
  paymentMethod: string;
  collectorName: string;
  status: "Completed" | "Pending" | "Failed" | "Refunded";
  transactionId?: string;
  originalDebtAmount?: number;
  remainingDebtAmount?: number;
  debtorPhone?: string;
  debtorEmail?: string;
}

export interface RecoverySummaryData {
  period: string;
  totalRecovered: number;
  targetAmount: number;
  recoveryRate: number;
  accountsRecovered: number;
  totalAccounts: number;
  averageRecoveryTime: number;
}

export interface RevenueAnalyticsData {
  period: string;
  revenue: number;
  costs: number;
  profit: number;
  profitMargin: number;
  trend: "up" | "down" | "stable";
}

export interface TeamPerformanceData {
  teamName: string;
  teamLeader: string;
  totalMembers: number;
  totalRecovered: number;
  averagePerformance: number;
  topPerformer: string;
  teamTarget: number;
  achievementRate: number;
}

export interface TeamMemberData {
  id: string;
  name: string;
  role: string;
  callsToday: number;
  callsTarget: number;
  successRate: number;
  avgCallDuration: number;
     answeredCalls: number;      
  ringingNoAnswer: number;     
  ptpAmount: number;
  collectionAmount: number;
  ptpRate: number;
  status: 'active' | 'break' | 'offline';
  efficiency: number;
}

export interface TeamMetricsData {
  totalMembers: number;
  activeMembers: number;
  totalCalls: number;
  totalCollections: number;
  avgSuccessRate: number;
  avgEfficiency: number;
  topPerformer: string;
  teamTarget: number;
  teamAchievement: number;
}

export interface CustomerBehaviorData {
  segment: string;
  totalCustomers: number;
  paymentRate: number;
  averagePaymentTime: number;
  preferredContactMethod: string;
  riskLevel: "Low" | "Medium" | "High";
}

export interface LegalReportData {
  caseId: string;
  debtorName: string;
  caseType: string;
  status: string;
  filingDate: string;
  courtDate?: string;
  amount: number;
  lawyer: string;
  outcome?: string;
}

export interface GradeReportData {
  collectorName: string;
  overallGrade: string;
  performanceScore: number;
  callQualityScore: number;
  recoveryScore: number;
  customerServiceScore: number;
  improvementAreas: string[];
  strengths: string[];
}

// Report filters interface
export interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  collectorId?: string;
  teamId?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

class ReportsService {
  // Collector Performance Report
  async getCollectorPerformance(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<CollectorPerformanceData[]>> {
    try {
      // In production, this would be a real API call
      // return await apiClient.get<CollectorPerformanceData[]>('/reports/collector-performance', filters);

      // Mock data for development
      const mockData: CollectorPerformanceData[] = [
        {
          collectorName: "Alice Johnson",
          assignedAccounts: 150,
          recoveredAmount: "$28,500",
          recoveredPercentage: 85.2,
          followUps: 200,
          ptpSuccessRate: 92,
          avgDaysToCollect: 25,
          fieldVisitOutcomes: "Success: 15, Failed: 3",
          callsMade: 145,
          successfulCalls: 123,
          totalRecovered: 28500,
        },
        {
          collectorName: "Bob Smith",
          assignedAccounts: 120,
          recoveredAmount: "$24,200",
          recoveredPercentage: 78.4,
          followUps: 180,
          ptpSuccessRate: 85,
          avgDaysToCollect: 30,
          fieldVisitOutcomes: "Success: 12, Failed: 2",
          callsMade: 132,
          successfulCalls: 108,
          totalRecovered: 24200,
        },
        {
          collectorName: "Carol Davis",
          assignedAccounts: 180,
          recoveredAmount: "$31,200",
          recoveredPercentage: 92.1,
          followUps: 250,
          ptpSuccessRate: 88,
          avgDaysToCollect: 22,
          fieldVisitOutcomes: "Success: 18, Failed: 1",
          callsMade: 158,
          successfulCalls: 142,
          totalRecovered: 31200,
        },
        {
          collectorName: "David Wilson",
          assignedAccounts: 140,
          recoveredAmount: "$19,800",
          recoveredPercentage: 71.3,
          followUps: 190,
          ptpSuccessRate: 75,
          avgDaysToCollect: 35,
          fieldVisitOutcomes: "Success: 8, Failed: 4",
          callsMade: 128,
          successfulCalls: 95,
          totalRecovered: 19800,
        },
        {
          collectorName: "Eva Brown",
          assignedAccounts: 160,
          recoveredAmount: "$26,700",
          recoveredPercentage: 88.9,
          followUps: 220,
          ptpSuccessRate: 90,
          avgDaysToCollect: 28,
          fieldVisitOutcomes: "Success: 14, Failed: 2",
          callsMade: 142,
          successfulCalls: 128,
          totalRecovered: 26700,
        },
      ];

      // return mockApiResponse(mockData, 800);
      return await apiClient.get(`${API_ENDPOINTS.REPORTS}/collector-performance`, filters);
    } catch (error) {
      console.error("Error fetching collector performance:", error);
      return {
        success: false,
        error: "Failed to fetch collector performance data",
        statusCode: 500,
      };
    }
  }

  // Daily Activity Report
  async getDailyActivity(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<DailyActivityData[]>> {
    try {
      const mockData: DailyActivityData[] = [
        // {
        //   date: "2024-01-15",
        //   collectorName: "Alice Johnson",
        //   callsMade: 52,
        //   smsSent: 35,
        //   fieldVisits: 4,
        //   notesAdded: 18,
        //   newPTPs: 6,
        //   successfulContacts: 38,
        //   recoveredAmount: 2850,
        // },
        // {
        //   date: "2024-01-15",
        //   collectorName: "Bob Smith",
        //   callsMade: 48,
        //   smsSent: 28,
        //   fieldVisits: 3,
        //   notesAdded: 15,
        //   newPTPs: 4,
        //   successfulContacts: 32,
        //   recoveredAmount: 2200,
        // },
        // {
        //   date: "2024-01-15",
        //   collectorName: "Carol Davis",
        //   callsMade: 55,
        //   smsSent: 42,
        //   fieldVisits: 5,
        //   notesAdded: 22,
        //   newPTPs: 8,
        //   successfulContacts: 45,
        //   recoveredAmount: 3400,
        // },
        // {
        //   date: "2024-01-14",
        //   collectorName: "Alice Johnson",
        //   callsMade: 49,
        //   smsSent: 32,
        //   fieldVisits: 3,
        //   notesAdded: 16,
        //   newPTPs: 5,
        //   successfulContacts: 35,
        //   recoveredAmount: 2650,
        // },
        // {
        //   date: "2024-01-14",
        //   collectorName: "David Wilson",
        //   callsMade: 43,
        //   smsSent: 25,
        //   fieldVisits: 2,
        //   notesAdded: 12,
        //   newPTPs: 3,
        //   successfulContacts: 28,
        //   recoveredAmount: 1800,
        // },
      ];

      return mockApiResponse(mockData, 600);
    } catch (error) {
      console.error("Error fetching daily activity:", error);
      return {
        success: false,
        error: "Failed to fetch daily activity data",
        statusCode: 500,
      };
    }
  }

  // Promise to Pay Report
  async getPromiseToPay(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<PromiseToPayData[]>> {
    try {
      const mockData: PromiseToPayData[] = [
        {
          id: "ptp-001",
          collectorName: "Alice Johnson",
          debtorName: "John Doe",
          status: "Collected",
          date: "2024-01-10",
          amount: "$750",
          promiseDate: "2024-01-15",
          actualPaymentDate: "2024-01-15",
          notes: "Payment received on time",
        },
        {
          id: "ptp-002",
          collectorName: "Bob Smith",
          debtorName: "Jane Smith",
          status: "Pending",
          date: "2024-01-12",
          amount: "$500",
          promiseDate: "2024-01-20",
          notes: "Debtor confirmed payment date",
        },
        {
          id: "ptp-003",
          collectorName: "Carol Davis",
          debtorName: "Mike Johnson",
          status: "Missed",
          date: "2024-01-08",
          amount: "$1,200",
          promiseDate: "2024-01-14",
          notes: "No payment received, follow-up required",
        },
        {
          id: "ptp-004",
          collectorName: "David Wilson",
          debtorName: "Sarah Brown",
          status: "Collected",
          date: "2024-01-11",
          amount: "$300",
          promiseDate: "2024-01-16",
          actualPaymentDate: "2024-01-16",
          notes: "Partial payment received",
        },
        {
          id: "ptp-005",
          collectorName: "Eva Brown",
          debtorName: "Tom Wilson",
          status: "Broken",
          date: "2024-01-09",
          amount: "$900",
          promiseDate: "2024-01-13",
          notes: "Debtor broke promise, escalated to legal",
        },
      ];

      return mockApiResponse(mockData, 700);
    } catch (error) {
      console.error("Error fetching promise to pay data:", error);
      return {
        success: false,
        error: "Failed to fetch promise to pay data",
        statusCode: 500,
      };
    }
  }

  // Payment History Report
  async getPaymentHistory(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<PaymentHistoryData[]>> {
    try {
      const mockData: PaymentHistoryData[] = [
        // Payments for ISMAILBAYLY RAXMATILLA ROZIMAYOVICH (Account: 138393)
        {
          id: "pay-001",
          debtorName: "ISMAILBAYLY RAXMATILLA ROZIMAYOVICH",
          accountNumber: "138393",
          paymentDate: "2024-01-15",
          amount: 500000,
          paymentMethod: "Bank Transfer",
          collectorName: "Collector A",
          status: "Completed",
          transactionId: "TXN-12345",
          originalDebtAmount: 3216200,
          remainingDebtAmount: 2716200,
          debtorPhone: "+1234567890",
          debtorEmail: "john.doe@email.com",
        },
        {
          id: "pay-002",
          debtorName: "ISMAILBAYLY RAXMATILLA ROZIMAYOVICH",
          accountNumber: "138393",
          paymentDate: "2024-01-10",
          amount: 300000,
          paymentMethod: "Cash",
          collectorName: "Collector A",
          status: "Completed",
          transactionId: "TXN-12346",
          originalDebtAmount: 3216200,
          remainingDebtAmount: 3016200,
          debtorPhone: "+1234567890",
          debtorEmail: "john.doe@email.com",
        },
        {
          id: "pay-003",
          debtorName: "ISMAILBAYLY RAXMATILLA ROZIMAYOVICH",
          accountNumber: "138393",
          paymentDate: "2024-01-05",
          amount: 200000,
          paymentMethod: "Credit Card",
          collectorName: "Collector A",
          status: "Completed",
          transactionId: "TXN-12347",
          originalDebtAmount: 3216200,
          remainingDebtAmount: 3216200,
          debtorPhone: "+1234567890",
          debtorEmail: "john.doe@email.com",
        },
        // Payments for PATTOJJONOVA ODINAXON MUZAFFAR QIZI (Account: 138393 - same account different debtor)
        {
          id: "pay-004",
          debtorName: "PATTOJJONOVA ODINAXON MUZAFFAR QIZI",
          accountNumber: "138393",
          paymentDate: "2024-01-12",
          amount: 1000000,
          paymentMethod: "Online",
          collectorName: "Collector B",
          status: "Completed",
          transactionId: "TXN-12348",
          originalDebtAmount: 20588000,
          remainingDebtAmount: 19588000,
          debtorPhone: "+1234567891",
          debtorEmail: "jane.smith@email.com",
        },
        {
          id: "pay-005",
          debtorName: "PATTOJJONOVA ODINAXON MUZAFFAR QIZI",
          accountNumber: "138393",
          paymentDate: "2024-01-08",
          amount: 500000,
          paymentMethod: "Bank Transfer",
          collectorName: "Collector B",
          status: "Pending",
          transactionId: "TXN-12349",
          originalDebtAmount: 20588000,
          remainingDebtAmount: 20088000,
          debtorPhone: "+1234567891",
          debtorEmail: "jane.smith@email.com",
        },
        // Payments for AKBAROV AZIZBEK AKRAM O'G'LI (Account: 143241)
        {
          id: "pay-006",
          debtorName: "AKBAROV AZIZBEK AKRAM O'G'LI",
          accountNumber: "143241",
          paymentDate: "2024-01-14",
          amount: 50000,
          paymentMethod: "Cash",
          collectorName: "Collector A",
          status: "Completed",
          transactionId: "TXN-12350",
          originalDebtAmount: 296194,
          remainingDebtAmount: 246194,
          debtorPhone: "+1234567892",
          debtorEmail: "peter.jones@email.com",
        },
        {
          id: "pay-007",
          debtorName: "AKBAROV AZIZBEK AKRAM O'G'LI",
          accountNumber: "143241",
          paymentDate: "2024-01-09",
          amount: 30000,
          paymentMethod: "Check",
          collectorName: "Collector A",
          status: "Completed",
          transactionId: "TXN-12351",
          originalDebtAmount: 296194,
          remainingDebtAmount: 276194,
          debtorPhone: "+1234567892",
          debtorEmail: "peter.jones@email.com",
        },
        // Additional generic payments for testing
        {
          id: "pay-008",
          debtorName: "John Doe",
          accountNumber: "ACC-001",
          paymentDate: "2024-01-13",
          amount: 1200,
          paymentMethod: "Cash",
          collectorName: "Carol Davis",
          status: "Pending",
          transactionId: "TXN-12352",
          originalDebtAmount: 5000,
          remainingDebtAmount: 3800,
          debtorPhone: "+1-555-0103",
          debtorEmail: "mike.johnson@email.com",
        },
        {
          id: "pay-004",
          debtorName: "Sarah Brown",
          accountNumber: "ACC-004",
          paymentDate: "2024-01-12",
          amount: 300,
          paymentMethod: "Check",
          collectorName: "David Wilson",
          status: "Completed",
          transactionId: "TXN-12348",
          originalDebtAmount: 1200,
          remainingDebtAmount: 900,
          debtorPhone: "+1-555-0104",
          debtorEmail: "sarah.brown@email.com",
        },
        {
          id: "pay-005",
          debtorName: "Tom Wilson",
          accountNumber: "ACC-005",
          paymentDate: "2024-01-11",
          amount: 900,
          paymentMethod: "Online",
          collectorName: "Eva Brown",
          status: "Failed",
          transactionId: "TXN-12349",
          originalDebtAmount: 4500,
          remainingDebtAmount: 4500,
          debtorPhone: "+1-555-0105",
          debtorEmail: "tom.wilson@email.com",
        },
        {
          id: "pay-006",
          debtorName: "Lisa Davis",
          accountNumber: "ACC-006",
          paymentDate: "2024-01-10",
          amount: 1500,
          paymentMethod: "Credit Card",
          collectorName: "Alice Johnson",
          status: "Completed",
          transactionId: "TXN-12350",
          originalDebtAmount: 6000,
          remainingDebtAmount: 4500,
          debtorPhone: "+1-555-0106",
          debtorEmail: "lisa.davis@email.com",
        },
        {
          id: "pay-007",
          debtorName: "Robert Miller",
          accountNumber: "ACC-007",
          paymentDate: "2024-01-09",
          amount: 2200,
          paymentMethod: "Bank Transfer",
          collectorName: "Bob Smith",
          status: "Completed",
          transactionId: "TXN-12351",
          originalDebtAmount: 8000,
          remainingDebtAmount: 5800,
          debtorPhone: "+1-555-0107",
          debtorEmail: "robert.miller@email.com",
        },
        {
          id: "pay-008",
          debtorName: "Emily Johnson",
          accountNumber: "ACC-008",
          paymentDate: "2024-01-08",
          amount: 650,
          paymentMethod: "Cash",
          collectorName: "Carol Davis",
          status: "Refunded",
          transactionId: "TXN-12352",
          originalDebtAmount: 2600,
          remainingDebtAmount: 2600,
          debtorPhone: "+1-555-0108",
          debtorEmail: "emily.johnson@email.com",
        },
        {
          id: "pay-009",
          debtorName: "Michael Brown",
          accountNumber: "ACC-009",
          paymentDate: "2024-01-07",
          amount: 1800,
          paymentMethod: "Online",
          collectorName: "David Wilson",
          status: "Pending",
          transactionId: "TXN-12353",
          originalDebtAmount: 7200,
          remainingDebtAmount: 5400,
          debtorPhone: "+1-555-0109",
          debtorEmail: "michael.brown@email.com",
        },
        {
          id: "pay-010",
          debtorName: "Jennifer Wilson",
          accountNumber: "ACC-010",
          paymentDate: "2024-01-06",
          amount: 450,
          paymentMethod: "Check",
          collectorName: "Eva Brown",
          status: "Completed",
          transactionId: "TXN-12354",
          originalDebtAmount: 1800,
          remainingDebtAmount: 1350,
          debtorPhone: "+1-555-0110",
          debtorEmail: "jennifer.wilson@email.com",
        },
      ];

      return mockApiResponse(mockData, 500);
    } catch (error) {
      console.error("Error fetching payment history:", error);
      return {
        success: false,
        error: "Failed to fetch payment history data",
        statusCode: 500,
      };
    }
  }

  // Recovery Summary Report
  async getRecoverySummary(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<RecoverySummaryData[]>> {
    try {
      const mockData: RecoverySummaryData[] = [
        {
          period: "January 2024",
          totalRecovered: 125430,
          targetAmount: 150000,
          recoveryRate: 83.6,
          accountsRecovered: 245,
          totalAccounts: 320,
          averageRecoveryTime: 28,
        },
        {
          period: "December 2023",
          totalRecovered: 118200,
          targetAmount: 140000,
          recoveryRate: 84.4,
          accountsRecovered: 230,
          totalAccounts: 295,
          averageRecoveryTime: 26,
        },
        {
          period: "November 2023",
          totalRecovered: 132500,
          targetAmount: 145000,
          recoveryRate: 91.4,
          accountsRecovered: 268,
          totalAccounts: 310,
          averageRecoveryTime: 24,
        },
      ];

      return mockApiResponse(mockData, 600);
    } catch (error) {
      console.error("Error fetching recovery summary:", error);
      return {
        success: false,
        error: "Failed to fetch recovery summary data",
        statusCode: 500,
      };
    }
  }

  // Revenue Analytics Report
  async getRevenueAnalytics(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<RevenueAnalyticsData[]>> {
    try {
      const mockData: RevenueAnalyticsData[] = [
        {
          period: "Q1 2024",
          revenue: 375000,
          costs: 125000,
          profit: 250000,
          profitMargin: 66.7,
          trend: "up",
        },
        {
          period: "Q4 2023",
          revenue: 350000,
          costs: 120000,
          profit: 230000,
          profitMargin: 65.7,
          trend: "stable",
        },
        {
          period: "Q3 2023",
          revenue: 325000,
          costs: 115000,
          profit: 210000,
          profitMargin: 64.6,
          trend: "up",
        },
      ];

      return mockApiResponse(mockData, 800);
    } catch (error) {
      console.error("Error fetching revenue analytics:", error);
      return {
        success: false,
        error: "Failed to fetch revenue analytics data",
        statusCode: 500,
      };
    }
  }

  // Team Performance Report - Get individual team members and metrics
  // Uses the same data source as TeamManagement (users endpoint)
  async getTeamPerformanceMembers(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<{ members: TeamMemberData[]; metrics: TeamMetricsData }>> {
    try {
      // Fetch all users (same as TeamManagement)
      const usersResponse = await apiClient.get(API_ENDPOINTS.USERS);
      
      if (!usersResponse.success || !usersResponse.data) {
        console.error("Users API error:", usersResponse.error);
        throw new Error(usersResponse.error || "Failed to fetch users");
      }

      let allUsers: any[] = [];
      if (Array.isArray(usersResponse.data)) {
        allUsers = usersResponse.data;
      } else if (usersResponse.data && typeof usersResponse.data === 'object') {
        const data = usersResponse.data as any;
        if (Array.isArray(data.data)) {
          allUsers = data.data;
        } else if (Array.isArray(data.items)) {
          allUsers = data.items;
        } else if (Array.isArray(data.users)) {
          allUsers = data.users;
        }
      }

      console.log("All users fetched:", allUsers.length);

      // Filter to collectors/team members (similar to TeamManagement logic)
      // You can adjust this filter based on your needs
      const teamUsers = allUsers.filter((user: any) => {
        const roleName = (user.role?.name || user.role || user.role_slug || '').toLowerCase();
        const roleLevel = user.role?.level || user.roleLevel;
        
        // Include collectors and team leaders (adjust as needed)
        return roleName.includes('collector') || 
               roleName.includes('team_leader') || 
               roleName.includes('team leader') ||
               roleLevel === 3 || 
               roleLevel === 4;
      });

      console.log("Filtered team users:", teamUsers.length);

      if (teamUsers.length === 0) {
        console.warn("No team members found");
        return {
          success: true,
          data: {
            members: [],
            metrics: {
              totalMembers: 0,
              activeMembers: 0,
              totalCalls: 0,
              totalCollections: 0,
              avgSuccessRate: 0,
              avgEfficiency: 0,
              topPerformer: '',
              teamTarget: 0,
              teamAchievement: 0,
            },
          },
          statusCode: 200,
        };
      }

      // Optionally fetch daily activity data for enhanced metrics
      const activityDate = filters.dateFrom || new Date().toISOString().split('T')[0];
      let dailyActivities: DailyActivityData[] = [];
      
      try {
        const dailyActivityResponse = await apiClient.get<DailyActivityData[]>(
          API_ENDPOINTS.REPORTS + '/daily-activity',
          { date: activityDate }
        );

        if (dailyActivityResponse.success && dailyActivityResponse.data) {
          dailyActivities = dailyActivityResponse.data as DailyActivityData[];
          console.log("Daily activities fetched:", dailyActivities);
        }
      } catch (dailyActivityError) {
        console.warn("Error fetching daily activity, continuing without it:", dailyActivityError);
      }

      // Create a map of daily activities by user name
      const dailyActivityMap = new Map<string, DailyActivityData>();
      dailyActivities.forEach(activity => {
        dailyActivityMap.set(activity.collectorName, activity);
      });
const members: TeamMemberData[] = teamUsers
  .map((user: any, index: number) => {
    const userName = user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim();
    const dailyActivity = dailyActivityMap.get(userName);

    const callsToday = dailyActivity?.callsMade || user.callsToday || user.callsMade || 0;
    const callsTarget = Math.max(40, Math.round(callsToday * 1.1));
    const successRate = user.callSuccessRate || user.targetAchievement || 0;
    const collectionAmount = user.amountCollected || 0;
    const ptpRate = user.ptpRate || 0;
    const efficiency = Math.min(100, Math.round(
      (successRate * 0.6) + (Math.min(callsToday / callsTarget, 1) * 40)
    ));
    const answeredCalls = dailyActivity?.answeredCalls || user.answeredCalls || Math.round(callsToday * (successRate / 100));
    const ringingNoAnswer = Math.max(callsToday - answeredCalls, dailyActivity?.ringingNoAnswer || user.ringingNoAnswer || 0);
    const ptpAmount = dailyActivity?.ptpAmount || user.ptpAmount || Math.round(collectionAmount * (ptpRate / 100));

    let status: 'active' | 'break' | 'offline' = 'offline';
    const liveStatus = user.liveStatus || '';
    if (liveStatus === 'Available' || liveStatus === 'On Call' || callsToday > 0) status = 'active';
    else if (liveStatus === 'Break') status = 'break';

    // Apply filters directly
    if (filters.collectorId && filters.collectorId !== 'all' && user.id !== filters.collectorId) return null;
    if (filters.status && filters.status !== 'all' && status !== filters.status) return null;

    let role = 'Collector';
    const roleName = (user.role?.name || user.role || user.role_slug || '').toLowerCase();
    if (roleName.includes('team_leader') || roleName.includes('team leader')) role = 'Team Leader';
    else if (successRate >= 90) role = 'Senior Collector';
    else if (roleName.includes('manager')) role = 'Manager';

    return {
      id: user.id || `tm-${String(index + 1).padStart(3, '0')}`,
      name: userName,
      role,
      callsToday,
      callsTarget,
      successRate: Math.round(successRate),
      avgCallDuration: user.avgCallDuration || 3.5,
      collectionAmount: Math.round(collectionAmount),
      ptpRate: Math.round(ptpRate),
      status,
      answeredCalls,
      ringingNoAnswer,
      ptpAmount,
      efficiency,
    };
  })
  .filter((m): m is TeamMemberData => m !== null); // ✅ TypeScript type guard


      // Calculate team metrics
      const totalMembers = members.length;
      const activeMembers = members.filter(m => m.status === 'active').length;
      const totalCalls = members.reduce((sum, m) => sum + m.callsToday, 0);
      const totalCollections = members.reduce((sum, m) => sum + m.collectionAmount, 0);
      const avgSuccessRate = totalMembers > 0 
        ? Math.round(members.reduce((sum, m) => sum + m.successRate, 0) / totalMembers)
        : 0;
      const avgEfficiency = totalMembers > 0
        ? Math.round(members.reduce((sum, m) => sum + m.efficiency, 0) / totalMembers * 10) / 10
        : 0;
      const topPerformer = members.length > 0
        ? members.reduce((top, current) => current.efficiency > top.efficiency ? current : top).name
        : '';
      const teamTarget = members.reduce((sum, m) => sum + m.callsTarget, 0);
      const teamAchievement = teamTarget > 0
        ? Math.round((totalCalls / teamTarget) * 100)
        : 0;

      const metrics: TeamMetricsData = {
        totalMembers,
        activeMembers,
        totalCalls,
        totalCollections,
        avgSuccessRate,
        avgEfficiency,
        topPerformer,
        teamTarget,
        teamAchievement,
      };

      return {
        success: true,
        data: { members, metrics },
        statusCode: 200,
      };
    } catch (error) {
      console.error("Error fetching team performance:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch team performance data",
        statusCode: 500,
      };
    }
  }

  // Team Performance Report (legacy - for teams overview)
  async getTeamPerformance(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<TeamPerformanceData[]>> {
    try {
      // Try to call backend API first
      const response = await apiClient.get<TeamPerformanceData[]>(
        API_ENDPOINTS.REPORTS_TEAM_PERFORMANCE,
        filters
      );

      if (response.success && response.data) {
        return response;
      }

      // Fallback to mock data if API doesn't exist yet
      const mockData: TeamPerformanceData[] = [
        {
          teamName: "Alpha Team",
          teamLeader: "Alice Johnson",
          totalMembers: 5,
          totalRecovered: 145000,
          averagePerformance: 87.2,
          topPerformer: "Carol Davis",
          teamTarget: 160000,
          achievementRate: 90.6,
        },
        {
          teamName: "Beta Team",
          teamLeader: "Bob Smith",
          totalMembers: 4,
          totalRecovered: 118000,
          averagePerformance: 82.5,
          topPerformer: "Eva Brown",
          teamTarget: 140000,
          achievementRate: 84.3,
        },
        {
          teamName: "Gamma Team",
          teamLeader: "David Wilson",
          totalMembers: 6,
          totalRecovered: 165000,
          averagePerformance: 89.1,
          topPerformer: "Mike Thompson",
          teamTarget: 180000,
          achievementRate: 91.7,
        },
      ];

      return mockApiResponse(mockData, 700);
    } catch (error) {
      console.error("Error fetching team performance:", error);
      return {
        success: false,
        error: "Failed to fetch team performance data",
        statusCode: 500,
      };
    }
  }

  // Customer Behavior Report
  async getCustomerBehavior(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<CustomerBehaviorData[]>> {
    try {
      const mockData: CustomerBehaviorData[] = [
        {
          segment: "High Value Customers",
          totalCustomers: 150,
          paymentRate: 92.5,
          averagePaymentTime: 15,
          preferredContactMethod: "Phone",
          riskLevel: "Low",
        },
        {
          segment: "Medium Value Customers",
          totalCustomers: 320,
          paymentRate: 78.2,
          averagePaymentTime: 25,
          preferredContactMethod: "SMS",
          riskLevel: "Medium",
        },
        {
          segment: "Low Value Customers",
          totalCustomers: 180,
          paymentRate: 65.8,
          averagePaymentTime: 35,
          preferredContactMethod: "Email",
          riskLevel: "High",
        },
      ];

      return mockApiResponse(mockData, 600);
    } catch (error) {
      console.error("Error fetching customer behavior:", error);
      return {
        success: false,
        error: "Failed to fetch customer behavior data",
        statusCode: 500,
      };
    }
  }

  // Legal Report
  async getLegalReport(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<LegalReportData[]>> {
    try {
      const mockData: LegalReportData[] = [
        {
          caseId: "LEG-001",
          debtorName: "John Doe",
          caseType: "Civil Suit",
          status: "Active",
          filingDate: "2024-01-10",
          courtDate: "2024-02-15",
          amount: 15000,
          lawyer: "Smith & Associates",
          outcome: "Pending",
        },
        {
          caseId: "LEG-002",
          debtorName: "Jane Smith",
          caseType: "Garnishment",
          status: "Completed",
          filingDate: "2023-12-05",
          courtDate: "2024-01-08",
          amount: 8500,
          lawyer: "Johnson Legal",
          outcome: "Successful",
        },
        {
          caseId: "LEG-003",
          debtorName: "Mike Johnson",
          caseType: "Asset Seizure",
          status: "In Progress",
          filingDate: "2024-01-12",
          amount: 22000,
          lawyer: "Brown & Partners",
          outcome: "Pending",
        },
      ];

      return mockApiResponse(mockData, 900);
    } catch (error) {
      console.error("Error fetching legal report:", error);
      return {
        success: false,
        error: "Failed to fetch legal report data",
        statusCode: 500,
      };
    }
  }

  // Grade Report
  async getGradeReport(
    filters: ReportFilters = {},
  ): Promise<ApiResponse<GradeReportData[]>> {
    try {
      const mockData: GradeReportData[] = [
        {
          collectorName: "Alice Johnson",
          overallGrade: "A+",
          performanceScore: 95,
          callQualityScore: 92,
          recoveryScore: 98,
          customerServiceScore: 94,
          improvementAreas: ["Documentation"],
          strengths: ["Recovery Rate", "Customer Relations", "Call Quality"],
        },
        {
          collectorName: "Bob Smith",
          overallGrade: "B+",
          performanceScore: 85,
          callQualityScore: 88,
          recoveryScore: 82,
          customerServiceScore: 87,
          improvementAreas: ["Recovery Techniques", "Follow-up Consistency"],
          strengths: ["Communication", "Professionalism"],
        },
        {
          collectorName: "Carol Davis",
          overallGrade: "A",
          performanceScore: 92,
          callQualityScore: 90,
          recoveryScore: 95,
          customerServiceScore: 91,
          improvementAreas: ["Time Management"],
          strengths: ["Recovery Rate", "Problem Solving", "Persistence"],
        },
      ];

      return mockApiResponse(mockData, 750);
    } catch (error) {
      console.error("Error fetching grade report:", error);
      return {
        success: false,
        error: "Failed to fetch grade report data",
        statusCode: 500,
      };
    }
  }

  // Export report data
  async exportReport(
    reportType: string,
    format: "csv" | "excel" | "pdf",
    filters: ReportFilters = {},
    data: CollectorPerformanceData[] | null
  ): Promise<ApiResponse<{ downloadUrl: string }>> {
    try {
        if (!data || data.length === 0) {
          const mockResponse = {
            downloadUrl: `/api/reports/export/${reportType}.${format}?timestamp=${Date.now()}`,
          };

          return mockApiResponse(mockResponse, 2000);
        }

        // Create sheet
        const sheet = XLSX.utils.json_to_sheet(data);

        // Create workbook
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, sheet, "Call Logs");

        // Export
        XLSX.writeFile(wb, `${reportType}`);
      // In production, this would generate and return a download URL
      const mockResponse = {
        downloadUrl: `/api/reports/export/${reportType}.${format}?timestamp=${Date.now()}`,
      };

      return mockApiResponse(mockResponse, 2000);
    } catch (error) {
      console.error("Error exporting report:", error);
      return {
        success: false,
        error: "Failed to export report",
        statusCode: 500,
      };
    }
  }
}

export const reportsService = new ReportsService();
export default reportsService;

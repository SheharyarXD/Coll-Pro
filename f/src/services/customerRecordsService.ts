import { apiClient } from "../lib/api";
import { ApiResponse, PaginatedResponse } from "../types/api";
import { API_ENDPOINTS } from "@/constants";

// Customer record interface matching the component
export interface CustomerRecord {
  client: any;
  customerId: any;
  clientId: any;
  recordNumber: string;
  contractNumber: string;
  sourceOfDebt: string;
  fullName: string;
  pinfl: string;
  contractDate: string;
  status: string;
  user: string;
  accessLevel: string;
  lastContactDay: string;
  phone: string;
  contactType: string;
  contactResult: string;
  reasonForOverdue: string;
  ptpAmount: number;
  dateOfRemind: string;
  dateOfPTP: string;
  conformationDate: string;
  conformationAmount: number;
  comments: string;
  archived: boolean;
  totalDuration: number;
  callDuration: number;
}

// Account response from API
interface AccountResponse {
  customerId: string;
  clientId: any;
  moduleId: number | null;
  recordNo: number;
  contractNo: string | null;
  cardNo: string | null;
  pinfl: string | null;
  name: string | null;
  client: string;
  batchNo: number;
  newIC: string | null;
  oldIC: string | null;
  debtAmount: number | null;
  overdueDebt: number | null;
  fees: number | null;
  daysLate: string | null;
  priority: string | null;
  paymentDueDate: Date | string | null;
  lastContactDate: Date | string | null;
  nextFollowUpDate: Date | string | null;
  contactPreference: string | null;
  address: string | null;
  phoneNumber: string | null;
  email: string | null;
  assignedCollector: string;
  assignedAgents: unknown[];
  paymentHistory: number | null;
  statusColor: string;
  riskScore: number;
  phoneAvailable: boolean;
  emailAvailable: boolean;
  smsAvailable: boolean;
  predictiveScore: number;
  status: number | string | null;
  totalAmount: number | null;
  lastPaidDate: Date | string | null;
  dateOfContract: Date | string | null;
  dateOfUpload: Date | string | null;
  dateOfPayment: Date | string | null;
  monthlyDebt: number | null;
  daysOfLateDebt: string | null;
  product: unknown;
  dateOfBirth: Date | string | null;
  age: number | null; 
  callDuration: number | null;
  lastRemark: string | null;
}

// API response structure
interface AccountsApiResponse {
  data: AccountResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Filter parameters
export interface CustomerRecordsFilters {
  search?: string;
  status?: string;
  source?: string;
  archived?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Status mapping
const statusMap: Record<number | string, string> = {
  1: 'Active',
  2: 'Pending',
  3: 'Overdue',
  4: 'Resolved',
  5: 'In Progress',
  'Active': 'Active',
  'Pending': 'Pending',
  'Overdue': 'Overdue',
  'Resolved': 'Resolved',
  'In Progress': 'In Progress',
};

const formatDate = (date: Date | string | null): string => {
  if (!date) return '';
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10); // YYYY-MM-DD
};


// Map AccountResponse to CustomerRecord
const mapAccountToCustomerRecord = (account: AccountResponse, statuses: Record<any, any>): CustomerRecord => {
  // Normalize status
  const rawStatus = account.status ?? 1;
  const statusString =
      statuses[rawStatus] || 'New';

  // Assigned user logic
  const assignedUser =
    account.assignedCollector ||
    (Array.isArray(account.assignedAgents) && account.assignedAgents.length > 0
      ? String(account.assignedAgents[0])
      : 'Unassigned');

  return {
    recordNumber: `${String(account.recordNo ?? 0)}`,

    contractNumber: account.contractNo || '',
    sourceOfDebt: account.client || 'Unknown',

    fullName: account.name || '',
    pinfl: account.pinfl || '',

    contractDate: formatDate(account.dateOfContract),

    //  Status fixed
    status: statusString,

    //  Proper assigned user
    user: assignedUser,
    accessLevel: 'Collector',

    //  Fixed Last Contact Day
    lastContactDay: formatDate(account.lastContactDate),

    phone: account.phoneNumber || '',

    contactType:
      account.contactPreference === 'email'
        ? 'Email'
        : account.contactPreference === 'sms'
        ? 'SMS'
        : 'Phone Call',

    contactResult: account.lastContactDate ? 'Contacted' : 'No Answer',

    reasonForOverdue: account.daysLate
      ? `Overdue ${account.daysLate} days`
      : 'N/A',

    ptpAmount: account.paymentHistory ?? 0,

    dateOfRemind: formatDate(account.nextFollowUpDate),
    dateOfPTP: formatDate(account.paymentDueDate),

    //  Fixed Conformation Date
    conformationDate: formatDate(account.lastPaidDate),
    conformationAmount: account.paymentHistory ?? 0,

    //  Remarks added
    comments: account.lastRemark || '',

    //  Archived logic improved
    archived: statusString === 'Resolved',

    totalDuration: 0, // Can be enhanced later with call logs

    //  Call duration added
    callDuration: account.callDuration?account.callDuration:0,
    clientId: account.clientId ?? '',
    client: account.client ?? '',
    customerId: account.customerId ?? '',
  };
};

// const mapAccountToCustomerRecord = (account: AccountResponse): CustomerRecord => {
//   // Format date helper
//   const formatDate = (date: Date | string | null): string => {
//     if (!date) return '';
//     if (typeof date === 'string') {
//       return date.split('T')[0]; // Extract date part from ISO string
//     }
//     return date.toISOString().split('T')[0];
//   };

//   // Get status string
//   const statusValue = account.status ?? 'Active';
//   const statusKey = (statusValue === null || statusValue === undefined) ? 'Active' : statusValue;
//   const statusString = statusMap[statusKey as keyof typeof statusMap] || 'Active';

//   // Format record number
//   const recordNumber = `REC-${String(account.recordNo ?? 0).padStart(6, '0')}`;

//   return {
//     recordNumber,
//     contractNumber: account.contractNo || '',
//     sourceOfDebt: account.client || 'Unknown',
//     fullName: account.name || '',
//     pinfl: account.pinfl || '',
//     contractDate: formatDate(account.dateOfContract),
//     status: statusString,
//     user: account.assignedCollector || 'Unassigned',
//     accessLevel: 'Collector', // Default value, can be enhanced if available
//     lastContactDay: formatDate(account.lastContactDate),
//     phone: account.phoneNumber || '',
//     contactType: account.contactPreference === 'phone' ? 'Phone Call' : 
//                  account.contactPreference === 'email' ? 'Email' : 
//                  account.contactPreference === 'sms' ? 'SMS' : 'Phone Call',
//     contactResult: account.lastContactDate ? 'Contacted' : 'No Answer',
//     reasonForOverdue: account.daysLate ? `Overdue ${account.daysLate} days` : 'N/A',
//     ptpAmount: account.paymentHistory || 0,
//     dateOfRemind: formatDate(account.nextFollowUpDate),
//     dateOfPTP: formatDate(account.paymentDueDate),
//     conformationDate: formatDate(account.lastPaidDate),
//     conformationAmount: account.paymentHistory || 0,
//     comments: account.address || '',
//     archived: account.status === 4 || statusString === 'Resolved', // Consider resolved as archived
//     totalDuration: 0, // This would need to come from call records  
//     callDuration: account.callDuration || 0,
//   };
// };

class CustomerRecordsService {
  /**
   * Fetch customer records with filters and pagination
   */
  async getCustomerRecords(
    filters: CustomerRecordsFilters = {}
  ): Promise<ApiResponse<AccountsApiResponse>> {
    try {
      // Build query parameters
      const params: Record<string, any> = {
        page: filters.page || 1,
        limit: filters.limit || 25,
      };

      // Add search filter
      if (filters.search) {
        params.search = filters.search;
      }

      // Add status filter
      if (filters.status && filters.status !== 'all') {
        // Map status string to number if needed
        params.status = filters.status;
      }

      // Add source filter (client)
      if (filters.source && filters.source !== 'all') {
        params.client = filters.source;
      }

      // Add date range filter
      if (filters.dateFrom || filters.dateTo) {
        params.dateFilterType = 'contractDate';
        if (filters.dateFrom) {
          params.from = filters.dateFrom;
        }
        if (filters.dateTo) {
          params.to = filters.dateTo;
        }
      }

      // Add archived filter (if status is resolved, consider it archived)
      if (filters.archived && filters.archived !== 'all') {
        if (filters.archived === 'archived') {
          params.status = '4'; // Resolved status
        } else if (filters.archived === 'active') {
          // Exclude resolved status
          params.status = '1,2,3,5'; // Active, Pending, Overdue, In Progress
        }
      }

      // Make API call - use the same pattern as other components
      const response = await apiClient.get<AccountsApiResponse>(
        `${API_ENDPOINTS.REPORTS}/customer-records`,
        params
      );
      console.log(response);
      // Log response for debugging
      if (!response.success) {
        console.error('API Error:', response.error, response.statusCode);
      } else {
        console.log('API Response:', response.data);
      }

      return response;
    } catch (error) {
      console.error("Error fetching customer records:", error);
      return {
        success: false,
        error: "Failed to fetch customer records",
        statusCode: 500,
      };
    }
  }

  /**
   * Get all customer records (for export)
   */
  async getAllCustomerRecords(
    filters: CustomerRecordsFilters = {}, statuses: Record<any, any>
  ): Promise<ApiResponse<CustomerRecord[]>> {
    try {
      // Fetch with a large limit to get all records
      const allFilters = {
        ...filters,
        limit: 1000, // Large limit to get all records
        page: 1,
      };
      let bulkData: any[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const response = await this.getCustomerRecords(allFilters);
        if (response.success && response.data) {
          bulkData = [...bulkData, ...response.data.data];
          if(page == 1){
            totalPages = response.data.totalPages;
          }
          allFilters.page = ++page;

        }
      }while (page <= totalPages)

      const customerRecords = bulkData.map((account) => mapAccountToCustomerRecord(account,statuses));
      return {
        success: true,
        data: customerRecords,
        statusCode: 200,
      };
    } catch (error) {
      console.error("Error fetching all customer records:", error);
      return {
        success: false,
        error: "Failed to fetch customer records",
        statusCode: 500,
      };
    }
  }

  /**
   * Map API response to CustomerRecord array
   */
  mapAccountsToCustomerRecords(accounts: AccountResponse[], statuses: Record<any, any>): CustomerRecord[] {
    return accounts.map((account) => mapAccountToCustomerRecord(account, statuses));
  }
}

// Export a singleton instance
export const customerRecordsService = new CustomerRecordsService();
export default customerRecordsService;


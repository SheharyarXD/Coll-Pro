import { apiClient, mockApiResponse } from "../lib/api";
import { ApiResponse } from "../types/api";
import { DebtorSearchResult } from "../Interfaces/DebtorInterface";

export interface DebtorSearchParams {
  accountNumber?: string;
  recordNo?: string;
  name?: string;
  phoneNumber?: string;
  icNumber?: string;
  cardNumber?: string;
}

export interface DebtorSearchResponse {
  debtors: DebtorSearchResult[];
  totalCount: number;
  page: number;
  pageSize: number;
}

// Mock debtor data for development
const mockDebtors: DebtorSearchResult[] = [
  {
    recordNo: "REC-001",
    account: "ACC-2024-001",
    cardNo: "CARD-001",
    name: "John Smith",
    client: "ABC Bank",
    batchNo: "BATCH-001",
    newIC: "123456789012",
    oldIC: "123456-78-9012",
    statusColor: "red",
    debtAmount: 2500.0,
    fees: 250,
    overdueDebt: 2500.0,
    daysLate: 45,
    paymentDueDate: "2023-12-15",
    priority: "high",
    lastContactDate: "2024-01-10",
    nextFollowUpDate: "2024-01-20",
    contactPreference: "phone",
    address: "123 Main St, City, State 12345",
    phoneNumber: "+1-555-0123",
    email: "john.smith@email.com",
    assignedCollector: "Alice Johnson",
    paymentHistory: 3,
    riskScore: 85,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 75,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-002",
    account: "ACC-2024-002",
    cardNo: "CARD-002",
    name: "Sarah Johnson",
    client: "XYZ Credit Union",
    batchNo: "BATCH-002",
    newIC: "123456789013",
    oldIC: "123456-78-9013",
    statusColor: "yellow",
    debtAmount: 1800.0,
    fees: 180,
    overdueDebt: 1800.0,
    daysLate: 30,
    paymentDueDate: "2023-12-30",
    priority: "medium",
    lastContactDate: "2024-01-12",
    nextFollowUpDate: "2024-01-22",
    contactPreference: "phone",
    address: "456 Oak Ave, City, State 12346",
    phoneNumber: "+1-555-0124",
    email: "sarah.johnson@email.com",
    assignedCollector: "Bob Smith",
    paymentHistory: 2,
    riskScore: 65,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 60,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-003",
    account: "ACC-2024-003",
    cardNo: "CARD-003",
    name: "Michael Brown",
    client: "DEF Finance",
    batchNo: "BATCH-003",
    newIC: "123456789014",
    oldIC: "123456-78-9014",
    statusColor: "red",
    debtAmount: 3200.0,
    fees: 320,
    overdueDebt: 3200.0,
    daysLate: 60,
    paymentDueDate: "2023-11-30",
    priority: "high",
    lastContactDate: "2024-01-08",
    nextFollowUpDate: "2024-01-18",
    contactPreference: "phone",
    address: "789 Pine St, City, State 12347",
    phoneNumber: "+1-555-0125",
    email: "michael.brown@email.com",
    assignedCollector: "Carol Davis",
    paymentHistory: 1,
    riskScore: 90,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 80,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-004",
    account: "ACC-2024-004",
    cardNo: "CARD-004",
    name: "Emily Davis",
    client: "GHI Bank",
    batchNo: "BATCH-004",
    newIC: "123456789015",
    oldIC: "123456-78-9015",
    statusColor: "blue",
    debtAmount: 1200.0,
    fees: 120,
    overdueDebt: 1200.0,
    daysLate: 15,
    paymentDueDate: "2024-01-05",
    priority: "low",
    lastContactDate: "2024-01-14",
    nextFollowUpDate: "2024-01-24",
    contactPreference: "email",
    address: "321 Elm St, City, State 12348",
    phoneNumber: "+1-555-0126",
    email: "emily.davis@email.com",
    assignedCollector: "David Wilson",
    paymentHistory: 4,
    riskScore: 45,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 40,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-005",
    account: "ACC-2024-005",
    cardNo: "CARD-005",
    name: "Lisa Wilson",
    client: "JKL Credit",
    batchNo: "BATCH-005",
    newIC: "123456789016",
    oldIC: "123456-78-9016",
    statusColor: "yellow",
    debtAmount: 1200.0,
    fees: 120.0,
    overdueDebt: 1200.0,
    daysLate: 25,
    paymentDueDate: "2023-12-25",
    priority: "medium",
    lastContactDate: "2024-01-11",
    nextFollowUpDate: "2024-01-21",
    contactPreference: "phone",
    address: "654 Maple Ave, City, State 12349",
    phoneNumber: "+1-555-0127",
    email: "lisa.wilson@email.com",
    assignedCollector: "Alice Johnson",
    paymentHistory: 2,
    riskScore: 55,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 50,
    contractNo: "",
    pinfl: "",
  },
  // Additional mock data for similar debtors testing
  {
    recordNo: "REC-006",
    account: "ACC-2024-006",
    cardNo: "CARD-006",
    name: "John Smith Jr",
    client: "ABC Bank",
    batchNo: "BATCH-006",
    newIC: "123456789017",
    oldIC: "123456-78-9017",
    statusColor: "red",
    debtAmount: 3500.0,
    fees: 350.0,
    overdueDebt: 3500.0,
    daysLate: 55,
    paymentDueDate: "2023-12-05",
    priority: "high",
    lastContactDate: "2024-01-09",
    nextFollowUpDate: "2024-01-19",
    contactPreference: "phone",
    address: "789 Oak St, City, State 12350",
    phoneNumber: "+1-555-0128",
    email: "john.smith.jr@email.com",
    assignedCollector: "Bob Smith",
    paymentHistory: 1,
    riskScore: 88,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 82,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-007",
    account: "ACC-2024-007",
    cardNo: "CARD-007",
    name: "Jonathan Smith",
    client: "DEF Finance",
    batchNo: "BATCH-007",
    newIC: "123456789012", // Same as John Smith (REC-001)
    oldIC: "123456-78-9012",
    statusColor: "yellow",
    debtAmount: 1800.0,
    fees: 180.0,
    overdueDebt: 1800.0,
    daysLate: 35,
    paymentDueDate: "2023-12-20",
    priority: "medium",
    lastContactDate: "2024-01-13",
    nextFollowUpDate: "2024-01-23",
    contactPreference: "email",
    address: "456 Pine Ave, City, State 12351",
    phoneNumber: "+1-555-0129",
    email: "jonathan.smith@email.com",
    assignedCollector: "Carol Davis",
    paymentHistory: 2,
    riskScore: 70,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 65,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-008",
    account: "ACC-2024-008",
    cardNo: "CARD-008",
    name: "Sarah Jane Johnson",
    client: "XYZ Credit Union",
    batchNo: "BATCH-008",
    newIC: "123456789018",
    oldIC: "123456-78-9018",
    statusColor: "blue",
    debtAmount: 950.0,
    fees: 95.0,
    overdueDebt: 950.0,
    daysLate: 10,
    paymentDueDate: "2024-01-10",
    priority: "low",
    lastContactDate: "2024-01-15",
    nextFollowUpDate: "2024-01-25",
    contactPreference: "sms",
    address: "321 Cedar St, City, State 12352",
    phoneNumber: "+1-555-0130",
    email: "sarah.jane.johnson@email.com",
    assignedCollector: "David Wilson",
    paymentHistory: 3,
    riskScore: 40,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 35,
    contractNo: "",
    pinfl: "",
  },
  {
    recordNo: "REC-009",
    account: "ACC-2024-009",
    cardNo: "CARD-009",
    name: "Michael J Brown",
    client: "GHI Bank",
    batchNo: "BATCH-009",
    newIC: "123456789019",
    oldIC: "123456-78-9014", // Same as Michael Brown (REC-003)
    statusColor: "red",
    debtAmount: 2800.0,
    fees: 280,
    overdueDebt: 2800.0,
    daysLate: 65,
    paymentDueDate: "2023-11-25",
    priority: "high",
    lastContactDate: "2024-01-07",
    nextFollowUpDate: "2024-01-17",
    contactPreference: "phone",
    address: "987 Birch Rd, City, State 12353",
    phoneNumber: "+1-555-0131",
    email: "michael.j.brown@email.com",
    assignedCollector: "Alice Johnson",
    paymentHistory: 1,
    riskScore: 92,
    phoneAvailable: true,
    emailAvailable: true,
    smsAvailable: true,
    predictiveScore: 85,
    contractNo: "",
    pinfl: "",
  },
];

class DebtorService {
  /**
   * Search for debtors based on various criteria
   */
  async searchDebtors(
    params: DebtorSearchParams,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<ApiResponse<DebtorSearchResponse>> {
    try {
      // In a real implementation, this would make an API call
      // For now, we'll simulate with mock data

      let filteredDebtors = mockDebtors;

      // Apply filters
      if (params.accountNumber) {
        filteredDebtors = filteredDebtors.filter((debtor) =>
          debtor?.account
            ? debtor.account
                .toLowerCase()
                .includes(params.accountNumber!.toLowerCase())
            : false,
        );
      }

      if (params.recordNo) {
        filteredDebtors = filteredDebtors.filter((debtor) =>
          debtor.recordNo
            .toLowerCase()
            .includes(params.recordNo!.toLowerCase()),
        );
      }

      if (params.name) {
        filteredDebtors = filteredDebtors.filter((debtor) =>
          debtor.name.toLowerCase().includes(params.name!.toLowerCase()),
        );
      }

      if (params.phoneNumber) {
        filteredDebtors = filteredDebtors.filter((debtor) =>
          debtor.phoneNumber.includes(params.phoneNumber!),
        );
      }

      if (params.icNumber) {
        filteredDebtors = filteredDebtors.filter(
          (debtor) =>
            debtor.newIC.includes(params.icNumber!) ||
            debtor.oldIC.includes(params.icNumber!),
        );
      }

      if (params.cardNumber) {
        filteredDebtors = filteredDebtors.filter((debtor) =>
          debtor.cardNo
            .toLowerCase()
            .includes(params.cardNumber!.toLowerCase()),
        );
      }

      // Simulate pagination
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedDebtors = filteredDebtors.slice(startIndex, endIndex);

      return mockApiResponse<DebtorSearchResponse>(
        {
          debtors: paginatedDebtors,
          totalCount: filteredDebtors.length,
          page,
          pageSize,
        },
        500,
      );
    } catch (error) {
      console.error("Error searching debtors:", error);
      return {
        success: false,
        error: "Failed to search debtors",
        data: undefined,
      };
    }
  }

  /**
   * Get debtor by account number
   */
  async getDebtorByAccount(
    accountNumber: string,
  ): Promise<ApiResponse<DebtorSearchResult>> {
    try {
      const debtor = mockDebtors.find((d) => d.account === accountNumber);

      if (debtor) {
        return mockApiResponse<DebtorSearchResult>(debtor, 300);
      } else {
        return {
          success: false,
          error: "Debtor not found",
          data: undefined,
        };
      }
    } catch (error) {
      console.error("Error getting debtor by account:", error);
      return {
        success: false,
        error: "Failed to get debtor information",
        data: undefined,
      };
    }
  }

  /**
   * Get debtor by record number
   */
  async getDebtorByRecordNo(
    recordNo: string,
  ): Promise<ApiResponse<DebtorSearchResult>> {
    try {
      const debtor = mockDebtors.find((d) => d.recordNo === recordNo);

      if (debtor) {
        return mockApiResponse<DebtorSearchResult>(debtor, 300);
      } else {
        return {
          success: false,
          error: "Debtor not found",
          data: undefined,
        };
      }
    } catch (error) {
      console.error("Error getting debtor by record number:", error);
      return {
        success: false,
        error: "Failed to get debtor information",
        data: undefined,
      };
    }
  }

  /**
   * Get debtor by phone number
   */
  async getDebtorByPhone(
    phoneNumber: string,
  ): Promise<ApiResponse<DebtorSearchResult>> {
    try {
      const debtor = mockDebtors.find((d) => d.phoneNumber === phoneNumber);

      if (debtor) {
        return mockApiResponse<DebtorSearchResult>(debtor, 300);
      } else {
        return {
          success: false,
          error: "Debtor not found",
          data: undefined,
        };
      }
    } catch (error) {
      console.error("Error getting debtor by phone:", error);
      return {
        success: false,
        error: "Failed to get debtor information",
        data: undefined,
      };
    }
  }

  /**
   * Get all debtors (for campaign loading)
   */
  async getAllDebtors(): Promise<ApiResponse<DebtorSearchResult[]>> {
    try {
      return mockApiResponse<DebtorSearchResult[]>(mockDebtors, 800);
    } catch (error) {
      console.error("Error getting all debtors:", error);
      return {
        success: false,
        error: "Failed to get debtors",
        data: undefined,
      };
    }
  }

  /**
   * Update debtor information
   */
  async updateDebtor(
    debtor: DebtorSearchResult,
  ): Promise<ApiResponse<DebtorSearchResult>> {
    try {
      // In a real implementation, this would make an API call to update the debtor
      // For now, we'll simulate success

      return mockApiResponse<DebtorSearchResult>(debtor, 500);
    } catch (error) {
      console.error("Error updating debtor:", error);
      return {
        success: false,
        error: "Failed to update debtor information",
        data: undefined,
      };
    }
  }

  /**
   * Get debtors by priority for campaign targeting
   */
  async getDebtorsByPriority(
    priority: "high" | "medium" | "low",
  ): Promise<ApiResponse<DebtorSearchResult[]>> {
    try {
      const filteredDebtors = mockDebtors.filter(
        (debtor) => debtor.priority === priority,
      );

      return mockApiResponse<DebtorSearchResult[]>(filteredDebtors, 400);
    } catch (error) {
      console.error("Error getting debtors by priority:", error);
      return {
        success: false,
        error: "Failed to get debtors by priority",
        data: undefined,
      };
    }
  }

  /**
   * Get debtors assigned to a specific collector
   */
  async getDebtorsByCollector(
    collectorName: string,
  ): Promise<ApiResponse<DebtorSearchResult[]>> {
    try {
      const filteredDebtors = mockDebtors.filter((debtor) =>
        debtor.assignedCollector
          .toLowerCase()
          .includes(collectorName.toLowerCase()),
      );

      return mockApiResponse<DebtorSearchResult[]>(filteredDebtors, 400);
    } catch (error) {
      console.error("Error getting debtors by collector:", error);
      return {
        success: false,
        error: "Failed to get debtors by collector",
        data: undefined,
      };
    }
  }

  /**
   * Find similar debtors based on name and IC number
   */
  async findSimilarDebtors(
    targetDebtor: DebtorSearchResult,
  ): Promise<ApiResponse<DebtorSearchResult[]>> {
    try {
      const similarDebtors: DebtorSearchResult[] = [];

      // Helper function to calculate name similarity
      const calculateNameSimilarity = (
        name1: string,
        name2: string,
      ): number => {
        const words1 = name1.toLowerCase().split(" ");
        const words2 = name2.toLowerCase().split(" ");

        let matchingWords = 0;
        words1.forEach((word1) => {
          if (
            words2.some(
              (word2) => word2.includes(word1) || word1.includes(word2),
            )
          ) {
            matchingWords++;
          }
        });

        return matchingWords / Math.max(words1.length, words2.length);
      };

      // Helper function to calculate IC similarity
      const calculateICSimilarity = (ic1: string, ic2: string): number => {
        // Check if ICs are exactly the same
        if (ic1 === ic2) return 1.0;

        // Check if new IC and old IC match
        if (ic1.replace(/[-]/g, "") === ic2.replace(/[-]/g, "")) return 0.9;

        // Check for partial matches (first 6 digits for birth date)
        const ic1Clean = ic1.replace(/[-]/g, "");
        const ic2Clean = ic2.replace(/[-]/g, "");

        if (ic1Clean.length >= 6 && ic2Clean.length >= 6) {
          const birthDate1 = ic1Clean.substring(0, 6);
          const birthDate2 = ic2Clean.substring(0, 6);

          if (birthDate1 === birthDate2) return 0.7;
        }

        return 0;
      };

      // Search through all debtors for similar ones
      mockDebtors.forEach((debtor) => {
        // Skip the target debtor itself
        if (debtor.recordNo === targetDebtor.recordNo) return;

        const nameSimilarity = calculateNameSimilarity(
          targetDebtor.name,
          debtor.name,
        );
        const newICSimilarity = calculateICSimilarity(
          targetDebtor.newIC,
          debtor.newIC,
        );
        const oldICSimilarity = calculateICSimilarity(
          targetDebtor.oldIC,
          debtor.oldIC,
        );
        const crossICSimilarity = Math.max(
          calculateICSimilarity(targetDebtor.newIC, debtor.oldIC),
          calculateICSimilarity(targetDebtor.oldIC, debtor.newIC),
        );

        const maxICSimilarity = Math.max(
          newICSimilarity,
          oldICSimilarity,
          crossICSimilarity,
        );

        // Consider it similar if:
        // 1. Name similarity > 0.5 AND IC similarity > 0.6
        // 2. OR Name similarity > 0.8 (very similar names)
        // 3. OR IC similarity > 0.8 (very similar ICs)
        if (
          (nameSimilarity > 0.5 && maxICSimilarity > 0.6) ||
          nameSimilarity > 0.8 ||
          maxICSimilarity > 0.8
        ) {
          // Add similarity score for sorting
          const similarDebtor = {
            ...debtor,
            similarityScore: nameSimilarity * 0.6 + maxICSimilarity * 0.4,
          };

          similarDebtors.push(similarDebtor);
        }
      });

      // Sort by similarity score (highest first)
      similarDebtors.sort(
        (a: any, b: any) => b.similarityScore - a.similarityScore,
      );

      return mockApiResponse<DebtorSearchResult[]>(similarDebtors, 600);
    } catch (error) {
      console.error("Error finding similar debtors:", error);
      return {
        success: false,
        error: "Failed to find similar debtors",
        data: undefined,
      };
    }
  }
}

// Export a singleton instance
export const debtorService = new DebtorService();
export default debtorService;

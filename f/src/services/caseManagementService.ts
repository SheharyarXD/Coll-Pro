// Mock Case Management Service
// This would typically connect to your backend API

import { DebtorCase } from "../types/legal-document";

class CaseManagementService {
  private cases: Map<string, DebtorCase> = new Map();

  async getCase(caseId: string): Promise<DebtorCase | null> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Return mock data or from local storage
    const mockCase: DebtorCase = {
      id: caseId,
      caseNumber: `CASE-${caseId}`,
      debtorName: "Mock Debtor",
      debtorId: `DBT-${caseId}`,
      debtorAddress: "123 Mock Street, Mock City, MC 12345",
      debtorType: "individual",
      originalAmount: 10000,
      currentBalance: 5000,
      totalAmount: 5500,
      contractNumber: `CONTRACT-${caseId}`,
      contractDate: new Date(
        Date.now() - 365 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      defaultDate: new Date(
        Date.now() - 90 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      daysPastDue: 90,
      legalStage: "demand_letter",
      status: "active",
      priority: "medium",
      assignedLawyer: "Legal Team",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nextActionDate: new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      legalCosts: 500,
      recoveredAmount: 0,
      collectionCosts: 100,
      documents: [],
      documentCount: 0,
      complianceFlags: [],
    };

    return this.cases.get(caseId) || mockCase;
  }

  async updateCase(
    caseId: string,
    updates: Partial<DebtorCase>,
  ): Promise<DebtorCase> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    const existingCase = await this.getCase(caseId);
    if (!existingCase) {
      throw new Error(`Case ${caseId} not found`);
    }

    const updatedCase = { ...existingCase, ...updates };
    this.cases.set(caseId, updatedCase);

    return updatedCase;
  }

  async getCases(filters?: any): Promise<{ cases: DebtorCase[] }> {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 100));

    // If no cases exist, return mock data
    if (this.cases.size === 0) {
      const baseMockCase: DebtorCase = {
        id: "",
        caseNumber: "",
        debtorName: "",
        debtorId: "",
        debtorAddress: "123 Mock Street, Mock City, MC 12345",
        debtorType: "individual",
        originalAmount: 10000,
        currentBalance: 5000,
        totalAmount: 5500,
        contractNumber: "",
        contractDate: new Date(
          Date.now() - 365 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        defaultDate: new Date(
          Date.now() - 90 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        daysPastDue: 90,
        legalStage: "demand_letter",
        status: "active",
        priority: "medium",
        assignedLawyer: "Legal Team",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        nextActionDate: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        legalCosts: 500,
        recoveredAmount: 0,
        collectionCosts: 100,
        documents: [],
        documentCount: 0,
        complianceFlags: [],
      };

      const mockCases: DebtorCase[] = [
        {
          ...baseMockCase,
          id: "case-001",
          caseNumber: "CASE-001",
          debtorName: "John Smith",
          debtorId: "DBT-001",
          status: "active",
          priority: "high",
          currentBalance: 15000,
          contractNumber: "CONTRACT-001",
          assignedLawyer: "Sarah Johnson",
        },
        {
          ...baseMockCase,
          id: "case-002",
          caseNumber: "CASE-002",
          debtorName: "ABC Corporation",
          debtorId: "DBT-002",
          debtorType: "business",
          status: "pending",
          priority: "medium",
          currentBalance: 25000,
          contractNumber: "CONTRACT-002",
          assignedLawyer: "Michael Brown",
        },
        {
          ...baseMockCase,
          id: "case-003",
          caseNumber: "CASE-003",
          debtorName: "Jane Doe",
          debtorId: "DBT-003",
          status: "closed",
          priority: "low",
          currentBalance: 0,
          contractNumber: "CONTRACT-003",
          assignedLawyer: "Legal Team",
        },
      ];
      return { cases: mockCases };
    }

    const cases = Array.from(this.cases.values());
    return { cases };
  }
}

export const caseManagementService = new CaseManagementService();

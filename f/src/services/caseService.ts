import { API_ENDPOINTS } from "../constants";
import apiClient from "../lib/api";
import { HardCollectionCase } from "../types/hardCollection";

export interface CaseQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  statusId?: number;
  priority?: string;
  collectionStage?: string;
  agentId?: number;
  region?: string;
  district?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface CaseResponse {
  items: HardCollectionCase[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BulkCaseFilter {
  search?: string;
  statusId?: number;
  priority?: string;
  collectionStage?: string;
  agentId?: number;
  region?: string;
  district?: string;
  excludeIds?: Array<string | number>;
  limit?: number;
}

export interface LightCaseItem {
  id: number;
  debtorName?: string;
  accountNumber?: string;
  debtorPhone?: string;
  priority?: string;
  collectionStage?: string;
}

export const caseService = {
  async getCases(params: CaseQueryParams): Promise<CaseResponse> {
    const res = await apiClient.get(API_ENDPOINTS.CASES, params);
    if (!res.success) throw new Error(res.error || "Failed to fetch cases");
    return res.data as CaseResponse;
  },

  async getCase(id: string): Promise<HardCollectionCase> {
    const res = await apiClient.get(`${API_ENDPOINTS.CASES}/${id}`);
    if (!res.success) throw new Error(res.error || "Failed to fetch case");
    return res.data as HardCollectionCase;
  },

  async createCase(
    data: Partial<HardCollectionCase>,
  ): Promise<HardCollectionCase> {
    const res = await apiClient.post(API_ENDPOINTS.CASES, data);
    if (!res.success) throw new Error(res.error || "Failed to create case");
    return res.data as HardCollectionCase;
  },

  async updateCase(
    id: string,
    data: Partial<HardCollectionCase>,
  ): Promise<HardCollectionCase> {
    const res = await apiClient.patch(`${API_ENDPOINTS.CASES}/${id}`, data);
    if (!res.success) throw new Error(res.error || "Failed to update case");
    return res.data as HardCollectionCase;
  },

  async deleteCase(id: string): Promise<void> {
    const res = await apiClient.delete(`${API_ENDPOINTS.CASES}/${id}`);
    if (!res.success) throw new Error(res.error || "Failed to delete case");
  },

  async escalateFromPromise(promiseData: {
    accountId: number;
    agentId: number;
    amount: number;
    notes?: string;
    lastPaymentDate?: Date;
  }): Promise<HardCollectionCase> {
    const res = await apiClient.post(
      `${API_ENDPOINTS.CASES}/escalate-promise`,
      promiseData,
    );
    if (!res.success) throw new Error(res.error || "Failed to escalate");
    return res.data as HardCollectionCase;
  },

  async listLightByFilter(filter: BulkCaseFilter): Promise<{ total: number; items: LightCaseItem[] }> {
    const res = await apiClient.post(API_ENDPOINTS.CASES_BULK_LIST, filter);
    if (!res.success) throw new Error(res.error || "Failed to fetch case ids by filter");
    return res.data as { total: number; items: LightCaseItem[] };
  },
};

export default caseService;

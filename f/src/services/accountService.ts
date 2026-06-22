import { API_ENDPOINTS } from "../constants";
import apiClient from "../lib/api";

export interface AccountSearchResult {
  id: string;
  debtorName: string;
  accountNumber?: string;
  phone?: string;
  region?: string;
  currentBalance?: number;
  priority?: string;
  moduleId?: number | null;
  recordNo?: number;
  contractNo?: string | null;
  raw?: any;
  uid: string;
}

export interface AccountSearchParams {
  query?: string;
  limit?: number;
}

const normalizeItem = (item: any, index: number): AccountSearchResult => {
  const recordKey =
    item.recordNo ??
    item.raw?.recordNo ??
    item.contractNumber ??
    item.raw?.contractNo ??
    item.accountId ??
    item.id;
  const baseId = String(recordKey ?? `account-${index}`);
  return {
    id: baseId,
    uid: `${baseId}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    debtorName:
      item.fullName ||
      item.name ||
      item.debtorName ||
      item.accountName ||
      item.clientName ||
      "",
    accountNumber:
      item.accountNumber ||
      item.account_number ||
      item.accountId ||
      item.id ||
      "",
    phone: item.phone || item.debtorPhone || item.mobile || item.contactNumber,
    region: item.region || item.branch || item.location,
    currentBalance:
      item.currentBalance ||
      item.balance ||
      item.amount ||
      item.originalAmount ||
      0,
    priority: item.priority || "medium",
    raw: item,
    moduleId: item.moduleId ?? item.raw?.moduleId ?? null,
    recordNo: item.recordNo ?? item.raw?.recordNo,
    contractNo:
      item.contractNumber ??
      item.accountNumber ??
      item.raw?.contractNo ??
      item.raw?.contractNumber ??
      null,
  };
};

const deduplicate = (items: AccountSearchResult[]) => {
  const seen = new Set<string | number>();
  return items.filter((item) => {
    const key = item.recordNo ?? item.contractNo ?? item.id;
    if (!key) {
      return true;
    }
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

export const accountService = {
  async search(params: AccountSearchParams): Promise<AccountSearchResult[]> {
    const queryPayload: Record<string, any> = {
      limit: params.limit ?? 10,
    };

    if (params.query) {
      queryPayload.search = params.query.trim();
    }

    const response = await apiClient.get(API_ENDPOINTS.ACCOUNT_SEARCH, queryPayload);

    if (!response.success) {
      throw new Error(response.error || "Failed to search accounts");
    }

    const rawData: any = response?.data;
    let items: any[] = [];

    if (Array.isArray(rawData)) {
      items = rawData;
    } else if (Array.isArray(rawData?.data)) {
      items = rawData.data;
    } else if (Array.isArray(rawData?.items)) {
      items = rawData.items;
    }

    const normalizedItems = items
      .map((item, index) => normalizeItem(item, index))
      .filter((item) => item.moduleId == null);
    return deduplicate(normalizedItems);
  },
};

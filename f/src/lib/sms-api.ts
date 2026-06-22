import api from "./api";
import {API_ENDPOINTS} from "@/constants"; // your existing axios or fetch instance

export interface SmsConnection {
  id?: number;
  name: string;
  provider: string;
  endpoint: string;
  apiKey: string;
  apiSecret?: string;
  webhookUrl?: string;
  isActive?: boolean;
  created_at?: string;
  updated_at?: string;
}

export const smsApi = {
  //  Create new SMS connection (typed and safe)
  create: async (data: SmsConnection): Promise<SmsConnection> => {
    const res = await api.post(API_ENDPOINTS.SMS_CONNECTION, data);
    return res.data as any; // <-- explicitly cast to any to silence 'unknown' type error
  },

  //  Fetch all connections
  list: async (): Promise<SmsConnection[]> => {
    const res = await api.get(API_ENDPOINTS.SMS_CONNECTION);
    return res.data as any; // <-- safe cast
  },

  // Test connection by ID
  test: async (id: number): Promise<any> => {
    const res = await api.get(`${API_ENDPOINTS.SMS_CONNECTION}/${id}/test`);
    return res.data as any;
  },

  //  Delete connection by ID
  remove: async (id: number): Promise<any> => {
    const res = await api.delete(`${API_ENDPOINTS.SMS_CONNECTION}/${id}`);
    return res.data as any;
  },

  //  Optional: update SMS sending limit
  updateSmsLimit: async (id: number, limit: number): Promise<any> => {
    const res = await api.patch(`${API_ENDPOINTS.SMS_CONNECTION}/${id}/limit`, { limit });
    return res.data as any;
  },

  // Optional: get sender IDs
  getSenderIds: async (): Promise<any[]> => {
    const res = await api.get(`${API_ENDPOINTS.SMS_CONNECTION}/sender-ids`);
    return res.data as any;
  },
  // ✅ Fetch logs (all or by connection)
  getLogs: async (connectionId?: number) => {
    const url = connectionId
      ? `${API_ENDPOINTS.SMS_CONNECTION}/logs?connectionId=${connectionId}`
      : `${API_ENDPOINTS.SMS_CONNECTION}/logs`;
    const res = await api.get(url);
    return res.data;
  },
};

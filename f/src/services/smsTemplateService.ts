import { apiClient } from "../lib/api";
import { ApiResponse } from "../types/api";
import { SmsTemplate } from "../types/sms-template";
import {API_ENDPOINTS} from "@/constants";

export const smsTemplateService = {
  getAll: async (): Promise<ApiResponse<SmsTemplate[]>> =>
    apiClient.get<SmsTemplate[]>(API_ENDPOINTS.SMS_TEMPLATE),

  getById: async (id: number): Promise<ApiResponse<SmsTemplate>> =>
    apiClient.get<SmsTemplate>(`${API_ENDPOINTS.SMS_TEMPLATE}/${id}`),

  create: async (data: Partial<SmsTemplate>): Promise<ApiResponse<SmsTemplate>> =>
    apiClient.post<SmsTemplate>(`${API_ENDPOINTS.SMS_TEMPLATE}`, data),

  update: async (id: number, data: Partial<SmsTemplate>): Promise<ApiResponse<SmsTemplate>> =>
    apiClient.put<SmsTemplate>(`${API_ENDPOINTS.SMS_TEMPLATE}/${id}`, data),

  remove: async (id: number): Promise<ApiResponse<void>> =>
    apiClient.delete<void>(`${API_ENDPOINTS.SMS_TEMPLATE}/${id}`),

  preview: async (
    id: number,
    sampleData: Record<string, any>
  ): Promise<ApiResponse<{ preview: string }>> =>
    apiClient.post<{ preview: string }>(`${API_ENDPOINTS.SMS_TEMPLATE}/${id}/preview`, sampleData),
};
// src/services/casePaymentService.ts

import apiClient from "@/lib/api";
import { API_ENDPOINTS } from "@/constants";

export interface CasePayment {
  id: number;
  amount: number;
  paymentMethod: "cash" | "bank_transfer" | "check" | "online";
  paymentDate: string;
  status: "pending" | "approved" | "rejected";
  transactionId?: string;
  rejectionReason?: string;
}

export interface CreatePaymentPayload {
  amount: number;
  paymentMethod: "cash" | "bank_transfer" | "check" | "online";
  paymentDate: string; // YYYY-MM-DD
  transactionId?: string;
}

export const casePaymentService = {
  /** Get payments by case */
  async getByCase(caseId: number): Promise<CasePayment[]> {
    const res = await apiClient.get(
      API_ENDPOINTS.CASE_PAYMENTS(caseId)
    );
    return (res as any).data;
  },

  /** Add new payment */
  async create(
    caseId: number,
    payload: CreatePaymentPayload
  ): Promise<CasePayment> {
    const res = await apiClient.post(
      API_ENDPOINTS.CASE_PAYMENTS(caseId),
      payload
    );
    return (res as any).data;
  },

  /** Approve payment */
  async approve(paymentId: number): Promise<CasePayment> {
    const res = await apiClient.patch(
      API_ENDPOINTS.APPROVE_PAYMENT(paymentId)
    );
    return (res as any).data;
  },

  /** Reject payment */
  async reject(
    paymentId: number,
    rejectionReason: string
  ): Promise<CasePayment> {
    const res = await apiClient.patch(
      API_ENDPOINTS.REJECT_PAYMENT(paymentId),
      { rejectionReason }
    );
    return (res as any).data;
  },
};

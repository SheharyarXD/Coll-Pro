import React, { createContext, useContext, useEffect, useState } from "react";
import { ApiResponse } from "@/types/api.ts";
import apiClient from "@/lib/api.ts";
import { API_ENDPOINTS } from "@/constants";
import { format } from "date-fns";
import { User } from "@/types/user.ts";
import {useAuth} from "@/contexts/AuthContext.tsx";

export interface SelectedCustomerType {
  fullName: string;
  phone1: string;
  id: string;
  email: string;
}
export interface PromiseRecord {
  id: string;
  customerName: string;
  phoneNumber: string;
  amount: number;
  promiseDate: string;
  paymentMethod: string;
  assignedStaff: string;
  followUpDates: string[];
  escalationLevel: number;
  status: "pending" | "fulfilled" | "broken" | "escalated";
  createdDate: string;
  lastContact: string;
  remark: string;
  nextFollowUp: string;
  callDuration?: number;
  debtorId?: string;
  customer: SelectedCustomerType;
  agent: User;
}

interface PromiseToPayContextType {
  promises: PromiseRecord[];
  addPromise: (
    promise: Omit<PromiseRecord, "id" | "createdDate" | "lastContact">,
  ) => void;
  updatePromise: (id: string, updates: Partial<PromiseRecord>) => void;
  getPromisesByStaff: (staffId: string) => PromiseRecord[];
  getOverduePromises: () => PromiseRecord[];
  getTodaysFollowUps: () => PromiseRecord[];
  getPromiseStats: () => {
    total: number;
    pending: number;
    overdue: number;
    fulfilled: number;
    totalAmount: number;
  };
}

const PromiseToPayContext = createContext<PromiseToPayContextType | undefined>(
  undefined,
);

export const usePromiseToPay = () => {
  const context = useContext(PromiseToPayContext);
  if (!context) {
    throw new Error(
      "usePromiseToPay must be used within a PromiseToPayProvider",
    );
  }
  return context;
};

export const PromiseToPayProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
    const {isAuthenticated} = useAuth();
  const [promises, setPromises] = useState<PromiseRecord[]>([]);

  const fetchPaymentPromises = async () => {
    try {
      const response: ApiResponse = await apiClient.get(
        API_ENDPOINTS.PROMISE_PAYMENTS,
      );
      if (response.success) {
        setPromises(
          response.data.map((item: any) => ({
            id: item.id,
            customerName: item.account ? item.account.fullName : "Unknown",
            customer: item.account,
            phoneNumber: item.phoneNumber,
            amount: item.amount,
            promiseDate: item.promiseDate,
            paymentMethod: item.paymentMethod
              ? item.paymentMethod.name
              : "Unknown",
            assignedStaff: item.agent ? item.agent.name : "Unassigned",
            followUpDates: [],
            escalationLevel: undefined,
            status: item.status,
            createdDate: item.createdAt,
            lastContact: "",
            remark: item.remark,
            nextFollowUp: "",
            callDuration: undefined,
            debtorId: item.account ? item.account.id : undefined,
            agent: item.agent,
          })),
        );
      }
    } catch (error) {
      console.error("Error loading promises", error);
    }
  };

  useEffect(() => {
      if(isAuthenticated){
          fetchPaymentPromises();
      }
  }, [isAuthenticated]);

  // Save promises to localStorage whenever they change
  // useEffect(() => {
  //   localStorage.setItem('promisesToPay', JSON.stringify(promises));
  // }, [promises]);

  const addPromise = (
    promiseData: Omit<PromiseRecord, "id" | "createdDate" | "lastContact">,
  ) => {
    const newPromise: PromiseRecord = {
      ...promiseData,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdDate: new Date().toISOString().split("T")[0],
      lastContact: new Date().toISOString().split("T")[0],
    };

    setPromises((prev) => [...prev, newPromise]);
  };

  const updatePromise = async (id: string, updates: Partial<PromiseRecord>) => {
    // updates.lastContact = new Date().toISOString().split('T')[0];
    try {
      const response: ApiResponse = await apiClient.patch(
        API_ENDPOINTS.PROMISE_PAYMENTS + `/${id}`,
        updates,
      );
      if (response.success) {
        setPromises((prev) =>
          prev.map((promise) =>
            promise.id === id ? { ...promise, ...updates } : promise,
          ),
        );
      }
    } catch (error) {
      console.error("Error loading promises", error);
    }
  };

 const getPromisesByStaff = (staffId: string) => {
  return promises.filter(
    (promise) => String(promise.agent?.id) === String(staffId)
  );
};



  const getOverduePromises = () => {
    const today = new Date();
    return promises.filter(
      (promise) =>
        promise.status === "pending" && new Date(promise.promiseDate) < today,
    );
  };

  const getTodaysFollowUps = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    return promises.filter((promise) => {
      return promise.promiseDate === today && promise.status === "pending";
    });
  };

  const getPromiseStats = () => {
    const total = promises.length;
    const pending = promises.filter((p) => p.status === "pending").length;
    const overdue = getOverduePromises().length;
    const fulfilled = promises.filter((p) => p.status === "fulfilled").length;
    const totalAmount = promises.reduce((sum, p) => sum + Number(p.amount), 0);

    return { total, pending, overdue, fulfilled, totalAmount };
  };

  return (
    <PromiseToPayContext.Provider
      value={{
        promises,
        addPromise,
        updatePromise,
        getPromisesByStaff,
        getOverduePromises,
        getTodaysFollowUps,
        getPromiseStats,
      }}
    >
      {children}
    </PromiseToPayContext.Provider>
  );
};

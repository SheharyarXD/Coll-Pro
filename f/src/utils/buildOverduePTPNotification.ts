// utils/buildOverduePTPNotification.ts
import { format } from "date-fns";
import { PromiseRecord } from "@/contexts/PromiseToPayContext";

export const buildOverduePTPNotification = ({
  promise,
  userId,
}: {
  promise: PromiseRecord;
  userId: number;
}) => {
  const promiseDate = format(new Date(promise.promiseDate), "dd MMM yyyy");

  return {
    userIds: [userId],
    type: "inbound" as const,       
    sender: "system",
    title: `PTP Overdue - ${promise.customerName}`,
    category: "Promise To Pay",
    priority: "urgent" as const,     
    caller:"",
    content: `
PTP Date: ${promiseDate}
Amount: ${promise.amount} UZS

Debtor:
Name: ${promise.customerName}
Phone: ${promise.phoneNumber}
Account ID: ${promise.customer?.id}

Assigned Agent: ${promise.assignedStaff}

Follow-up:
${promise.remark || "No remarks added"}

View Details:
https://dev.collpro.uz/staff-workload
    `.trim(),
  };
};

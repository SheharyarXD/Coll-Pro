interface Product {
  id: number;
  productName: string;
  productModel: string;
  totalDebt: number;
}
export interface DebtorSearchResult {
  moduleId?: number | null;
  account?: string;
  recordNo: string;
  contractNo: string;
  customerId?: string;
  cardNo: string;
  pinfl: string;
  name: string;
  client: string;
  batchNo: string;
  newIC: string;
  oldIC: string;
  statusColor: "red" | "yellow" | "blue" | "white";
  debtAmount: number;
  fees: number;
  overdueDebt: number;
  daysLate: number;
  priority?: "HIGH" | "MEDIUM" | "LOW" | "high" | "medium" | "low";
  paymentDueDate: string;
  lastContactDate: string;
  nextFollowUpDate: string;
  contactPreference: "phone" | "email" | "sms" | "letter";
  address: string;
  phoneNumber: string;
  email: string;
  assignedCollector: string;
  paymentHistory: number;
  riskScore: number;
  phoneAvailable: boolean;
  emailAvailable: boolean;
  smsAvailable: boolean;
  predictiveScore: number;
  product?: Product[];
  totalAmount?: number;
  lastPaidDate?: string;
  dateOfContract?: string;
  dateOfUpload?: string;
  dateOfPayment?: string;
  monthlyDebt?: number;
  daysOfLateDebt?: number;
  dateOfBirth?:number;
  status?: string;
  avatarUrl?: string;
  location?: string;
  age?: number;
}

export const defaultDebtor: DebtorSearchResult = {
  recordNo: "",
  contractNo: "",
  customerId: "",
  cardNo: "",
  name: "",
  client: "",
  batchNo: "",
  pinfl: "",
  newIC: "",
  oldIC: "",
  statusColor: "white", // defaulting to "white"
  debtAmount: 0,
  overdueDebt: 0,
  fees: 0,
  daysLate: 0,
  priority: "LOW",
  paymentDueDate: "", // format: YYYY-MM-DD or ISO 8601 if needed
  lastContactDate: "",
  nextFollowUpDate: "",
  contactPreference: "phone", // default preference
  address: "",
  phoneNumber: "",
  email: "",
  assignedCollector: "",
  paymentHistory: 0,
  riskScore: 0,
  phoneAvailable: true,
  emailAvailable: true,
  smsAvailable: true,
  predictiveScore: 0,

  // Optional fields
  product: [],
  totalAmount: 0,
  lastPaidDate: "",
  dateOfContract: "",
  dateOfUpload: "",
  dateOfPayment: "",
  monthlyDebt: 0,
  daysOfLateDebt: 0,
};

import { Account } from '../account/entities/account.entity';

export interface AccountResponse {
  moduleId: number | null;
  recordNo: number;
  contractNo: string | null;
  customerId: string | null;
  cardNo: string | null;
  pinfl: string | null;
  name: string | null;
  client: string;
  clientId: number;
  batchNo: number | null;
  newIC: string | null;
  oldIC: string | null;
  debtAmount: number | null;
  overdueDebt: number | null;
  fees: number | null;
  daysLate: string | null;
  priority: string | null;
  paymentDueDate: Date | string | null;
  lastContactDate: Date | string | null;
  lastPaymentDate: Date | string | null;
  nextFollowUpDate: Date | string | null;
  contactPreference: string | null;
  address: string | null;
  phoneNumber: string | null;
  email: string | null;
  assignedCollector: string;
  assignedAgents: unknown[];
  paymentHistory: number | null;
  statusColor: string;
  riskScore: number;
  phoneAvailable: boolean;
  emailAvailable: boolean;
  smsAvailable: boolean;
  predictiveScore: number;
  status: number | string | null;
  totalAmount: number | null;
  lastPaidDate: Date | string | null;
  dateOfContract: Date | string | null;
  dateOfUpload: Date | string | null;
  dateOfPayment: Date | string | null;
  monthlyDebt: number | null;
  daysOfLateDebt: string | null;
  product: unknown;
  dateOfBirth: Date | string | null;
  age: number | null;
  callDuration: string | null;
  lastRemark: string | null;
}

export class AccountResource {
  static statusColor = ['red', 'yellow', 'blue', 'white'];
  static priority = ['high', 'medium', 'low'];
  static contactPreference = ['phone', 'email', 'sms', 'letter'];

  static random(min: number = 0, max: number = 4): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static toResponse(
    item: any,
    raw: Record<string, any> | null = null,
  ): AccountResponse {
    const response: AccountResponse = {
      moduleId: item?.crmModule?.id ?? null,
      recordNo: item.id,
      contractNo: item.contractNumber ?? null,
      cardNo: item.passportInfo ?? null,
      pinfl: item.pinfl ?? null,
      name: item.fullName ?? null,
      client: item?.client?.name ?? '',
      clientId: item?.clientId,
      batchNo: item.batchId,
      newIC: item.newIC ?? null,
      oldIC: item.oldIC ?? null,
      debtAmount: item.totalDebt ?? null,
      fees: item.fees ?? null,
      overdueDebt: item.overdueDebt ?? null,
      daysLate: item.daysOverdue ?? null,
      priority: item.priority ?? null,
      paymentDueDate: item.nextPaymentDate ?? null,
      lastContactDate: item.lastContactDate ?? null,
      lastPaymentDate: item.lastPaymentDate ?? null,
      nextFollowUpDate: item.nextPaymentDate ?? null,
      contactPreference: item.contactPreference ?? null,
      address: item.address ?? null,
      phoneNumber: item.phone1 ?? item.phone2 ?? null,
      email: item.email ?? null,
      assignedCollector: item?.agent?.name ?? '',
      assignedAgents: [],
      paymentHistory: item.lastPaymentAmount ?? null,
      statusColor: this.statusColor[this.random(0, 3)],
      riskScore: this.random(0, 10),
      phoneAvailable: !!(item.phone1 && item.phone1 !== ''),
      emailAvailable: !!(item.email && item.email !== ''),
      smsAvailable: !!(item.phone1 && item.phone1 !== ''),
      predictiveScore: this.random(0, 100),
      status: item.status ?? null,
      totalAmount: item.totalAmount ?? null,
      lastPaidDate: item.lastPaymentDate ?? null,
      dateOfContract: item.contractDate ?? null,
      dateOfUpload: item.createdAt ?? null,
      dateOfPayment: item.nextPaymentDate ?? null,
      monthlyDebt: null,
      daysOfLateDebt: item.daysOverdue ?? null,
      product: item.products ?? null,
      dateOfBirth: item.dateOfBirth ?? null,
      age: item.age ?? null,
      callDuration: item.callDuration ?? 0,
      lastRemark: item.lastRemark ?? 0,
      customerId: item.customerId,
    };
    if (raw) {
      response.callDuration = raw.callDuration ?? null;
    }
    return response;
  }

  static toCollection(
    items: any[],
    rawData: Record<string, any> = [],
  ): AccountResponse[] {
    return items.map((item, idx) => {
      const row = rawData[idx] || null;
      return this.toResponse(item, row);
    });
  }
}

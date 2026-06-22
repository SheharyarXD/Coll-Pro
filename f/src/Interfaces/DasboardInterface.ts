export interface SummaryStats {
  totalAccounts: number;
  totalDebtOutstanding: number;
  paymentsCollectedToday: number;
  newAccountsLast7Days: number;
  newAccountsToday: number;
  averageDailyCollections: number;
  noAnswers: number;
  todayCalls: number;
  onlineStaff: number;
  connectedCalls: number;
  totalPINFL: number;
  successRate: number;
  failedCalls: number;
  smsSent: number;
  ptp: number;
  ptpAmount: number;
  collectionsThisWeek: number;
  collectionsThisMonth: number;
  averagePaymentAmount: number;
  responseRate: number;
  recoveryRate: number;
  uniquePhoneNumbers: number;
}
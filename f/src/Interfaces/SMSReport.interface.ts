export interface SmsMessage {
  [x: string]: any;
  smsid: string;
  text: string;
  status: number;
  sdate: string;
  partmax?: number;
  partnum?: number;
  userId?: number;
  username?: string;
}

export  interface SmsReportData {
  count?: number;
  messages?: SmsMessage[];
}

export interface ReportSummary {
  totalSent: number;
  delivered: number;
  failed: number;
  successRate: string;
}
export interface ResponseData {
  data: {
    data: {
      data: {
        messages: any[];
      };
    };
  };
}
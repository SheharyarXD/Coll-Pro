export interface SMSRecord {
  id: string;
  phoneNumbers: string[];
  message: string;
  template: string;
  sentAt: string;
  sentBy: string;
  status: 'sent' | 'failed' | 'pending';
  characterCount: number;
}
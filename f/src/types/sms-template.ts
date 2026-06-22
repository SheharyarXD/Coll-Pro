export interface SmsTemplate {
  id: number;
  name: string;
  content: string;
  clientId?: number;
  groupId?: number;
  requiresPtp?: boolean;
  createdAt?: string;
  updatedAt?: string;
  typeOfUserId: number,
}

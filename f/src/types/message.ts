export interface IMessage {
  caller: string;
  id: string;
  type: "inbound" | "outbound";
  date: string;
  sender: string;
  recipient?: string | null; // Optional for inbound messages, can be null
  title: string;
  content: string;
  status: "read" | "unread";
  priority: "low" | "medium" | "high" | "urgent";
  category: string;
  archived: boolean;
  attachments?: IAttachment[];
  parentMessageId?: string | null; // For replies
  isTemplate?: boolean;
}

export interface IAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}

export interface IMessageTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  caller: string;
}

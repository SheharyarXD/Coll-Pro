export interface IMessage {
  id: string;
  type: 'inbound' | 'outbound';
  date: string;
  sender: string;
  recipient: string | null;
  title: string;
  content: string;
  status: 'read' | 'unread';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  archived: boolean;
  cleared: boolean;
  attachments?: {
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
  }[];
}
export interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Props {
  userId: string;
}
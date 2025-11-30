export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image';
  metadata?: {
    uri?: string;
    width?: number;
    height?: number;
    size?: number;
  };
  isDeleted?: boolean;
  isEdited?: boolean;
}

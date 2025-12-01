import { MessageStatus, MessageType } from '../constants/AppConstants';

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  status: MessageStatus;
  type: MessageType;
  metadata?: {
    uri?: string;
    width?: number;
    height?: number;
    size?: number;
  };
  isDeleted?: boolean;
  isEdited?: boolean;
}

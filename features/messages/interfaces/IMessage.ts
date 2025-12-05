export interface IMessage {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: number;
  isDeleted: number;
  isEdited: number;
}

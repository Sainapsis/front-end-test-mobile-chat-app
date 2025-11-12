import type { Chat } from "./chat";
import type { Message } from "./message";

export interface SendMessageDto {
  text: string;
  senderId: string;
  timestamp?: number;
}

export interface ChatsRepository {
  getChatsByUser(userId: string): Promise<Chat[]>;
  createChat(participantIds: string[]): Promise<Chat>;
  sendMessage(chatId: string, dto: SendMessageDto): Promise<Message>;
  markMessagesAsRead(chatId: string, userId: string): Promise<void>;
  deleteMessage(messageId: string, userId: string): Promise<void>;
  editMessage(
    messageId: string,
    userId: string,
    newText: string
  ): Promise<void>;
}

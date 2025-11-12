import type { ChatsRepository } from "@/src/core/chats/domain/chats-repository";
import { loadChatsForUser } from "@/src/core/chats/application/load-chats-use-case";
import { createChat as createChatUseCase } from "@/src/core/chats/application/create-chat-use-case";
import { sendMessage as sendMessageUseCase } from "@/src/core/chats/application/send-message-use-case";
import { markMessagesAsRead as markMessagesAsReadUseCase } from "@/src/core/chats/application/mark-messages-as-read-use-case";
import { createDbChatsRepository } from "@/src/core/chats/infrastructure/chats-repository";
import { db } from "@/src/config/database/db";
import { deleteMessageUseCase } from "@/src/core/chats/application/delete-message-use-case";
import { editMessageUseCase } from "@/src/core/chats/application/edit-message-use-case";

const repository = createDbChatsRepository(db);

export const chatsImplementation: ChatsRepository = {
  getChatsByUser: async (userId: string) => {
    return loadChatsForUser(repository, userId);
  },
  createChat: async (participantIds: string[]) => {
    return createChatUseCase(repository, participantIds);
  },
  sendMessage: async (chatId, dto) => {
    return sendMessageUseCase(repository, chatId, dto);
  },
  markMessagesAsRead: async (chatId: string, userId: string) => {
    return markMessagesAsReadUseCase(repository, chatId, userId);
  },
  deleteMessage: async (messageId: string, userId: string) => {
    console.log("first", messageId);
    return deleteMessageUseCase(repository, messageId, userId);
  },
  editMessage: async (messageId: string, userId: string, newText: string) => {
    return editMessageUseCase(repository, messageId, userId, newText);
  },
};

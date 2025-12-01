import { db } from '../database/db';
import { chats, chatParticipants, messages } from '../database/schema';
import { eq, desc, lt, and, ne, inArray } from 'drizzle-orm';
import { Message } from '../models/Message';
import { Chat } from '../models/Chat';
import { MessageStatus, MessageType } from '../constants/AppConstants';

export const ChatService = {
  async getUserChats(currentUserId: string): Promise<Chat[]> {
    try {
      // 1. Get all chat IDs for the current user
      const userChats = await db.query.chatParticipants.findMany({
        where: eq(chatParticipants.userId, currentUserId),
        with: {
          chat: {
            with: {
              participants: true,
              messages: {
                orderBy: desc(messages.timestamp),
                limit: 20,
              }
            }
          }
        }
      });

      if (userChats.length === 0) {
        return [];
      }

      // 2. Transform the result to Chat model
      const loadedChats = userChats.map((entry) => {
        const chatData = entry.chat;
        if (!chatData) return null;

        const participantIds = chatData.participants.map((p) => p.userId);

        const chatMessages = chatData.messages.map((m) => ({
          id: m.id,
          senderId: m.senderId,
          text: m.text,
          timestamp: m.timestamp,
          status: (m.status as MessageStatus) || MessageStatus.SENT,
          type: (m.type as MessageType) || MessageType.TEXT,
          metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
          isDeleted: m.isDeleted || false,
          isEdited: m.isEdited || false,
        }));

        const lastMessage = chatMessages.find((m) => !m.isDeleted);

        const chat: Chat = {
          id: chatData.id,
          participants: participantIds,
          messages: chatMessages,
          lastMessage,
        };

        return chat;
      });

      return loadedChats.filter((chat): chat is Chat => chat !== null);
    } catch (error) {
      console.error('Error loading chats:', error);
      throw error;
    }
  },

  async getMessages(chatId: string, limit: number = 20, beforeTimestamp?: number): Promise<Message[]> {
    try {
      const whereClause = beforeTimestamp
        ? and(eq(messages.chatId, chatId), lt(messages.timestamp, beforeTimestamp))
        : eq(messages.chatId, chatId);

      const messagesData = await db
        .select()
        .from(messages)
        .where(whereClause)
        .orderBy(desc(messages.timestamp))
        .limit(limit);

      return messagesData.map(m => ({
        id: m.id,
        senderId: m.senderId,
        text: m.text,
        timestamp: m.timestamp,
        status: (m.status as MessageStatus) || MessageStatus.SENT,
        type: (m.type as MessageType) || MessageType.TEXT,
        metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
        isDeleted: m.isDeleted || false,
        isEdited: m.isEdited || false,
      }));
    } catch (error) {
      console.error('Error loading messages:', error);
      throw error;
    }
  },

  async markMessagesAsRead(chatId: string, userId: string): Promise<void> {
    try {
      await db
        .update(messages)
        .set({ status: MessageStatus.READ })
        .where(
          and(
            eq(messages.chatId, chatId),
            ne(messages.senderId, userId),
            ne(messages.status, MessageStatus.READ)
          )
        );
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  },

  async getExistingChatByParticipants(participantIds: string[]): Promise<Chat | null> {
    try {
      if (participantIds.length === 0) return null;

      const firstUserId = participantIds[0];
      const userChats = await db
        .select({ chatId: chatParticipants.chatId })
        .from(chatParticipants)
        .where(eq(chatParticipants.userId, firstUserId));

      const candidateChatIds = userChats.map(c => c.chatId);

      if (candidateChatIds.length === 0) return null;

      // Optimize: Fetch all participants for candidate chats in one query
      const allParticipants = await db
        .select()
        .from(chatParticipants)
        .where(inArray(chatParticipants.chatId, candidateChatIds));

      // Group participants by chat
      const chatParticipantsMap = new Map<string, string[]>();
      allParticipants.forEach(p => {
        if (!chatParticipantsMap.has(p.chatId)) {
          chatParticipantsMap.set(p.chatId, []);
        }
        chatParticipantsMap.get(p.chatId)?.push(p.userId);
      });

      // Find matching chat
      let matchingChatId: string | null = null;

      for (const [chatId, currentParticipantIds] of chatParticipantsMap.entries()) {
        if (currentParticipantIds.length === participantIds.length &&
          participantIds.every(id => currentParticipantIds.includes(id))) {
          matchingChatId = chatId;
          break;
        }
      }

      if (matchingChatId) {
        const messagesData = await db
          .select()
          .from(messages)
          .where(eq(messages.chatId, matchingChatId))
          .orderBy(desc(messages.timestamp))
          .limit(20);

        const chatMessages = messagesData.map(m => ({
          id: m.id,
          senderId: m.senderId,
          text: m.text,
          timestamp: m.timestamp,
          status: (m.status as MessageStatus) || MessageStatus.SENT,
          type: (m.type as MessageType) || MessageType.TEXT,
          metadata: m.metadata ? JSON.parse(m.metadata) : undefined,
          isDeleted: m.isDeleted || false,
          isEdited: m.isEdited || false,
        }));

        return {
          id: matchingChatId,
          participants: chatParticipantsMap.get(matchingChatId) || [],
          messages: chatMessages,
          lastMessage: chatMessages.find(m => !m.isDeleted)
        };
      }

      return null;
    } catch (error) {
      console.error('Error checking existing chat:', error);
      throw error;
    }
  },

  async createChat(currentUserId: string, participantIds: string[]): Promise<Chat | null> {
    if (!currentUserId || !participantIds.includes(currentUserId)) {
      return null;
    }

    try {
      const existingChat = await this.getExistingChatByParticipants(participantIds);
      if (existingChat) {
        return existingChat;
      }

      const chatId = `chat${Date.now()}`;

      await db.insert(chats).values({
        id: chatId,
      });

      for (const userId of participantIds) {
        await db.insert(chatParticipants).values({
          id: `cp-${chatId}-${userId}`,
          chatId: chatId,
          userId: userId,
        });
      }

      const newChat: Chat = {
        id: chatId,
        participants: participantIds,
        messages: [],
      };

      return newChat;
    } catch (error) {
      console.error('Error creating chat:', error);
      throw error;
    }
  },

  async sendMessage(
    chatId: string,
    text: string,
    senderId: string,
    type: MessageType = MessageType.TEXT,
    metadata?: Message['metadata']
  ): Promise<Message | null> {
    if (type === MessageType.TEXT && !text.trim()) return null;

    try {
      const messageId = `msg${Date.now()}`;
      const timestamp = Date.now();

      await db.insert(messages).values({
        id: messageId,
        chatId: chatId,
        senderId: senderId,
        text: text,
        timestamp: timestamp,
        status: MessageStatus.SENT,
        type: type,
        metadata: metadata ? JSON.stringify(metadata) : null,
      });

      const newMessage: Message = {
        id: messageId,
        senderId,
        text,
        timestamp,
        status: MessageStatus.SENT,
        type,
        metadata,
      };

      return newMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  async deleteMessage(messageId: string): Promise<void> {
    try {
      await db
        .update(messages)
        .set({ isDeleted: true })
        .where(eq(messages.id, messageId));
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  },

  async editMessage(messageId: string, newText: string): Promise<void> {
    try {
      await db
        .update(messages)
        .set({ text: newText, isEdited: true })
        .where(eq(messages.id, messageId));
    } catch (error) {
      console.error('Error editing message:', error);
      throw error;
    }
  },

  async deleteChat(chatId: string): Promise<void> {
    try {
      await db.delete(messages).where(eq(messages.chatId, chatId));

      await db.delete(chatParticipants).where(eq(chatParticipants.chatId, chatId));

      await db.delete(chats).where(eq(chats.id, chatId));
    } catch (error) {
      console.error('Error deleting chat:', error);
      throw error;
    }
  },
};

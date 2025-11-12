import {
  chats,
  chatParticipants,
  messages,
  messageStatus,
} from "@/src/config/database/schema";
import { eq, inArray, and } from "drizzle-orm";
import type {
  ChatsRepository,
  SendMessageDto,
} from "../domain/chats-repository";
import type { Chat } from "../domain/chat";
import type { Message, MessageStatus } from "../domain/message";
import type { DrizzleDB } from "@/src/config/database/db";

export class DrizzleChatsRepository implements ChatsRepository {
  constructor(private readonly db: DrizzleDB) {}

  async markMessagesAsRead(chatId: string, userId: string): Promise<void> {
    const chatMessages = await this.db
      .select({ id: messages.id, senderId: messages.senderId })
      .from(messages)
      .where(eq(messages.chatId, chatId));

    const messageIdsToUpdate = chatMessages
      .filter((m) => m.senderId !== userId)
      .map((m) => m.id);

    if (messageIdsToUpdate.length === 0) return;

    for (const messageId of messageIdsToUpdate) {
      await this.db
        .update(messageStatus)
        .set({
          status: "read",
          updatedAt: Date.now(),
        })
        .where(
          and(
            eq(messageStatus.messageId, messageId),
            eq(messageStatus.userId, userId)
          )
        );
    }
  }

  async getChatsByUser(userId: string): Promise<Chat[]> {
    const userChats = await this.db
      .select({ chatId: chatParticipants.chatId })
      .from(chatParticipants)
      .where(eq(chatParticipants.userId, userId));

    const chatIds = userChats.map((row) => row.chatId);
    if (chatIds.length === 0) return [];

    const allParticipants = await this.db
      .select()
      .from(chatParticipants)
      .where(inArray(chatParticipants.chatId, chatIds));

    const allMessages = await this.db
      .select()
      .from(messages)
      .where(inArray(messages.chatId, chatIds))
      .orderBy(messages.timestamp);

    const messageIds = allMessages.map((m) => m.id);
    const allMessageStatuses =
      messageIds.length > 0
        ? await this.db
            .select()
            .from(messageStatus)
            .where(inArray(messageStatus.messageId, messageIds))
        : [];

    const participantsMap = new Map<string, string[]>();
    const messagesMap = new Map<string, Message[]>();

    for (const chatId of chatIds) {
      participantsMap.set(chatId, []);
      messagesMap.set(chatId, []);
    }

    for (const p of allParticipants) {
      const participants = participantsMap.get(p.chatId) || [];
      participants.push(p.userId);
      participantsMap.set(p.chatId, participants);
    }

    const statusByMessageId = new Map<string, typeof allMessageStatuses>();
    for (const status of allMessageStatuses) {
      const statuses = statusByMessageId.get(status.messageId) || [];
      statuses.push(status);
      statusByMessageId.set(status.messageId, statuses);
    }

    for (const m of allMessages) {
      const chatMessages = messagesMap.get(m.chatId) || [];
      const statusInfo = (statusByMessageId.get(m.id) || []).map((s) => ({
        userId: s.userId,
        status: s.status,
        updatedAt: s.updatedAt,
      }));

      chatMessages.push({
        id: m.id,
        senderId: m.senderId,
        text: m.text,
        timestamp: m.timestamp,
        statusInfo: statusInfo.length > 0 ? statusInfo : undefined,
      });
      messagesMap.set(m.chatId, chatMessages);
    }

    const loadedChats: Chat[] = [];
    for (const chatId of chatIds) {
      const chatMessages = messagesMap.get(chatId) || [];
      const participants = participantsMap.get(chatId) || [];
      const lastMessage =
        chatMessages.length > 0
          ? chatMessages[chatMessages.length - 1]
          : undefined;

      loadedChats.push({
        id: chatId,
        participants,
        messages: chatMessages,
        lastMessage,
      });
    }

    return loadedChats;
  }

  async createChat(participantIds: string[]): Promise<Chat> {
    const chatId = `chat${Date.now()}`;

    await this.db.insert(chats).values({ id: chatId });

    const participantValues = participantIds.map((userId) => ({
      id: `cp-${chatId}-${userId}`,
      chatId,
      userId,
    }));

    if (participantValues.length > 0) {
      await this.db.insert(chatParticipants).values(participantValues);
    }

    return {
      id: chatId,
      participants: participantIds,
      messages: [],
    };
  }

  async sendMessage(chatId: string, dto: SendMessageDto): Promise<Message> {
    const messageId = `msg${Date.now()}`;
    const timestamp = dto.timestamp ?? Date.now();

    await this.db.insert(messages).values({
      id: messageId,
      chatId,
      senderId: dto.senderId,
      text: dto.text,
      timestamp,
    });

    const participants = await this.db
      .select()
      .from(chatParticipants)
      .where(eq(chatParticipants.chatId, chatId));

    const statusEntries = participants.map((p) => ({
      id: `status-${messageId}-${p.userId}`,
      messageId,
      userId: p.userId,

      status: (p.userId === dto.senderId ? "read" : "sent") as MessageStatus,
      updatedAt: timestamp,
    }));

    if (statusEntries.length > 0) {
      await this.db.insert(messageStatus).values(statusEntries);
    }

    const statusInfo = statusEntries.map((s) => ({
      userId: s.userId,
      status: s.status as "sent" | "read",
      updatedAt: s.updatedAt,
    }));

    return {
      id: messageId,
      senderId: dto.senderId,
      text: dto.text,
      timestamp,
      statusInfo,
    };
  }

  async deleteMessage(messageId: string, userId: string): Promise<void> {
    console.log("messageId -->", messageId);
    const message = await this.db
      .select()
      .from(messages)
      .where(eq(messages.id, messageId))
      .limit(1);

    if (message.length === 0) {
      throw new Error("Message not found");
    }

    if (message[0].senderId !== userId) {
      throw new Error("You can only delete your own messages");
    }

    await this.db
      .delete(messageStatus)
      .where(eq(messageStatus.messageId, messageId));

    await this.db.delete(messages).where(eq(messages.id, messageId));
  }

  async editMessage(
    messageId: string,
    userId: string,
    newText: string
  ): Promise<void> {
    const message = await this.db
      .select()
      .from(messages)
      .where(eq(messages.id, messageId))
      .limit(1);

    if (message.length === 0) {
      throw new Error("Message not found");
    }

    if (message[0].senderId !== userId) {
      throw new Error("You can only edit your own messages");
    }

    await this.db
      .update(messages)
      .set({ text: newText })
      .where(eq(messages.id, messageId));
  }
}

export function createDbChatsRepository(db: DrizzleDB): ChatsRepository {
  return new DrizzleChatsRepository(db);
}

// Libs
import {useCallback} from 'react';
import {eq, and, desc} from 'drizzle-orm';

// Interfaces and types
import {FetchDataPaginated} from '@/types';
import {IChat} from '@/features/chat/interfaces/IChat';
import {IMessage} from '@/features/messages/interfaces/IMessage';

// Database
import {db} from '../../database/db';
import {chats, chatParticipants, messages} from '../../database/schema';

export const useChatsDb = (currentUserId: string | null) => {
  const checkParticipantsInChat = async (participantIds: string[]) => {
    const chatsInCommon: string[] = [];

    // Get candidate chat IDs where the first participant is present
    const candidateRows = await db
      .select()
      .from(chatParticipants)
      .where(eq(chatParticipants.userId, participantIds[0]));

    const candidateChatIds = candidateRows.map((r) => r.chatId);

    // For each candidate chat, verify that all participants are present
    for (const chatId of candidateChatIds) {
      let hasAll = true;
      for (const pid of participantIds.slice(1)) {
        const rows = await db
          .select()
          .from(chatParticipants)
          .where(and(eq(chatParticipants.chatId, chatId), eq(chatParticipants.userId, pid)));

        if (rows.length === 0) {
          hasAll = false;
          break;
        }
      }

      if (hasAll) chatsInCommon.push(chatId);
    }

    // If a chat already exists for these participants, return it (avoid creating duplicate)
    if (chatsInCommon.length > 0) return chatsInCommon[0];
    else return null;
  };

  const createChatDb = useCallback(
    async (participantIds: string[]) => {
      if (!currentUserId || !participantIds.includes(currentUserId)) {
        return null;
      }

      try {
        const chatIdWithParticipants = await checkParticipantsInChat(participantIds);
        if (chatIdWithParticipants !== null) return {id: chatIdWithParticipants};

        const chatId = `chat${Date.now()}`;

        // Insert new chat
        await db.insert(chats).values({
          id: chatId,
        });

        // Insert participants
        for (const userId of participantIds) {
          await db.insert(chatParticipants).values({
            id: `cp-${chatId}-${userId}`,
            chatId: chatId,
            userId: userId,
          });
        }

        return {id: chatId};
      } catch (error) {
        console.error('Error creating chat:', error);
        return null;
      }
    },
    [currentUserId],
  );

  const sendMessage = useCallback(
    async (chatId: string, text: string, senderId: string): Promise<IMessage | null> => {
      if (!text.trim()) return null;

      try {
        const messageId = `msg${Date.now()}`;
        const timestamp = Date.now();

        const newMessage: IMessage = {
          id: messageId,
          senderId,
          chatId,
          text,
          timestamp,
          isEdited: 0,
          isDeleted: 0,
        };

        // Insert new message
        await db.insert(messages).values(newMessage);

        return newMessage;
      } catch (error) {
        console.error('Error sending message:', error);
        return null;
      }
    },
    [],
  );

  const deleteMessageDb = useCallback(async (message: IMessage): Promise<boolean> => {
    try {
      const messageId = message.id;
      await db.update(messages).set({isDeleted: 1}).where(eq(messages.id, messageId));
      return true;
    } catch (error) {
      console.error('Error deleting message: ', message, error);
      return true;
    }
  }, []);

  const editMessageDb = useCallback(
    async (message: IMessage, newText: string): Promise<boolean> => {
      try {
        const messageId = message.id;
        await db
          .update(messages)
          .set({isEdited: 1, text: newText})
          .where(eq(messages.id, messageId));
        return true;
      } catch (error) {
        console.error('Error editing message: ', message, error);
        return true;
      }
    },
    [],
  );

  const getChatMessages = useCallback(
    async ({
      chatId,
      page,
      pageSize,
    }: {
      chatId: string;
      page: number;
      pageSize: number;
    }): Promise<FetchDataPaginated<IMessage>> => {
      const messagesData = await db
        .select()
        .from(messages)
        .where(eq(messages.chatId, chatId))
        .orderBy(desc(messages.timestamp))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      const messagesListed: IMessage[] = messagesData.map((m) => ({
        id: m.id,
        chatId,
        senderId: m.senderId,
        text: m.text,
        timestamp: m.timestamp,
        isDeleted: m.isDeleted,
        isEdited: m.isEdited,
      }));

      return {data: {messages: messagesListed}, nextCursor: page + 1};
    },
    [],
  );

  const getUserChats = useCallback(
    async ({
      userId,
      page,
      pageSize,
    }: {
      userId: string;
      page: number;
      pageSize: number;
    }): Promise<FetchDataPaginated<IChat>> => {
      // Get chat IDs where the user is a participant
      const participantRows = await db
        .select()
        .from(chatParticipants)
        .where(eq(chatParticipants.userId, userId))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      const chatIds = participantRows.map((row) => row.chatId);

      if (chatIds.length === 0) {
        // Should update loading
        return {data: {chats: []}, nextCursor: page};
      }

      // Build the complete chat objects
      const loadedChats: IChat[] = [];

      for (const chatId of chatIds) {
        // Get the chat
        const chatData = await db.select().from(chats).where(eq(chats.id, chatId));

        if (chatData.length === 0) continue;

        // Get participants
        const participantsData = await db
          .select()
          .from(chatParticipants)
          .where(eq(chatParticipants.chatId, chatId));

        const participantIds = participantsData.map((p) => p.userId);

        // Get messages
        const messagesData = await db
          .select()
          .from(messages)
          .where(eq(messages.chatId, chatId))
          .orderBy(messages.timestamp);

        const chatMessages: IMessage[] = messagesData.map((m) => ({
          id: m.id,
          senderId: m.senderId,
          text: m.text,
          timestamp: m.timestamp,
          chatId,
          isDeleted: m.isDeleted,
          isEdited: m.isEdited,
        }));

        // Determine last message
        const lastMessage =
          chatMessages.length > 0 ? chatMessages[chatMessages.length - 1] : undefined;

        loadedChats.push({
          id: chatId,
          participants: participantIds,
          lastMessage,
        });
      }

      const sortedChats = loadedChats.sort((a, b) => {
        const ta = a.lastMessage?.timestamp ?? 0;
        const tb = b.lastMessage?.timestamp ?? 0;

        // Descending: newest chats first
        return tb - ta;
      });

      return {data: {chats: sortedChats}, nextCursor: page + 1};
    },
    [currentUserId],
  );

  return {
    createChatDb,
    sendMessage,
    getChatMessages,
    getUserChats,
    deleteMessageDb,
    editMessageDb,
  };
};

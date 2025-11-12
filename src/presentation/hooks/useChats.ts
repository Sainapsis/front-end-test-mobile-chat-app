import { useCallback, useEffect, useMemo, useState } from "react";
import type { Chat } from "@/src/core/chats/domain/chat";
import type { Message } from "@/src/core/chats/domain/message";
import { useDatabase } from "@/src/presentation/hooks/useDatabase";

export { Chat, Message };

export function useChats(currentUserId: string | null) {
  const {
    db: { chatsImplementation },
  } = useDatabase();

  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!currentUserId) {
        setChats([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await chatsImplementation.getChatsByUser(currentUserId);
        if (mounted) setChats(data);
      } catch (error) {
        console.error("Error loading chats:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, [currentUserId]);

  const createChat = useCallback(
    async (participantIds: string[]) => {
      if (!currentUserId) return null;
      try {
        const participants = participantIds.includes(currentUserId)
          ? participantIds
          : [currentUserId, ...participantIds];
        const newChat = await chatsImplementation.createChat(participants);
        setChats((prev) => [...prev, newChat]);
        return newChat;
      } catch (error) {
        console.error("Error creating chat:", error);
        return null;
      }
    },
    [currentUserId]
  );

  const sendMessage = useCallback(
    async (chatId: string, text: string, senderId: string) => {
      if (!text.trim()) return false;
      try {
        const msg = await chatsImplementation.sendMessage(chatId, {
          text,
          senderId,
        });
        setChats((prev) =>
          prev.map((chat) => {
            if (chat.id === chatId) {
              const updatedMessages = [...chat.messages, msg];
              return { ...chat, messages: updatedMessages, lastMessage: msg };
            }
            return chat;
          })
        );
        return true;
      } catch (error) {
        console.error("Error sending message:", error);
        return false;
      }
    },
    []
  );

  const markMessagesAsRead = useCallback(
    async (chatId: string) => {
      if (!currentUserId) return;
      try {
        await chatsImplementation.markMessagesAsRead(chatId, currentUserId);

        setChats((prevChats) =>
          prevChats.map((chat) => {
            if (chat.id !== chatId) return chat;

            const updatedMessages = chat.messages.map((msg) => {
              if (msg.senderId === currentUserId) return msg;

              const updatedStatusInfo = msg.statusInfo?.map((status) =>
                status.userId === currentUserId
                  ? {
                      ...status,
                      status: "read" as const,
                      updatedAt: Date.now(),
                    }
                  : status
              );

              return { ...msg, statusInfo: updatedStatusInfo };
            });

            return { ...chat, messages: updatedMessages };
          })
        );
      } catch (error) {
        console.error("Error marking messages as read:", error);
      }
    },
    [currentUserId]
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      console.log("messageId", messageId);
      if (!currentUserId) return;
      try {
        await chatsImplementation.deleteMessage(messageId, currentUserId);

        // Optimized: Remove message from local state
        setChats((prevChats) =>
          prevChats.map((chat) => ({
            ...chat,
            messages: chat.messages.filter((msg) => msg.id !== messageId),
          }))
        );
      } catch (error) {
        console.error("Error deleting message:", error);
        throw error;
      }
    },
    [currentUserId]
  );

  const editMessage = useCallback(
    async (messageId: string, newText: string) => {
      if (!currentUserId) return;
      try {
        await chatsImplementation.editMessage(
          messageId,
          currentUserId,
          newText
        );

        // Optimized: Update message in local state
        setChats((prevChats) =>
          prevChats.map((chat) => ({
            ...chat,
            messages: chat.messages.map((msg) =>
              msg.id === messageId ? { ...msg, text: newText } : msg
            ),
          }))
        );
      } catch (error) {
        console.error("Error editing message:", error);
        throw error;
      }
    },
    [currentUserId]
  );

  return {
    chats,
    createChat,
    sendMessage,
    markMessagesAsRead,
    loading,
    deleteMessage,
    editMessage,
  };
}

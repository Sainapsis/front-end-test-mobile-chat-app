// Libs
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

// Context and hooks
import { useChats } from "./useChats";
import { useChatsDb } from "@/hooks/db";
import { useUserStore } from "@/hooks/UI/user/useUserStore";

// Interfaces and types
import { IMessage } from "@/interfaces";
import { FetchDataPaginated } from "@/types";

export function useMessages(chatId: string, pageSize = 50) {
  const queryClient = useQueryClient();

  const currentUser = useUserStore((state) => state.currentUser);
  const { getChatMessages, sendMessage } = useChatsDb(currentUser?.id || null);
  const { refetch: refreshUserChats } = useChats();

  const query = useInfiniteQuery<FetchDataPaginated<IMessage>, Error>({
    queryKey: ["messages", chatId],
    queryFn: ({ pageParam }) =>
      getChatMessages({ chatId, page: pageParam as number, pageSize }), // In real life this is a fetch to the backend
    getNextPageParam: (lastPage) => lastPage.nextCursor!,
    initialPageParam: 1,
    placeholderData: (previousData) => previousData,
  });

  const messages = query.data?.pages.flatMap((p) => p.data.messages) ?? [];

  const sendNewMessage = async (text: string) => {
    if (!currentUser?.id) {
      throw new Error("No current user available to send message");
    }

    // Create an optimistic message (give it a temporary id if none)
    const timestamp = Date.now();
    const tempId = `temp-${timestamp}`;
    const optimisticMessage: IMessage = {
      text,
      id: tempId,
      senderId: currentUser.id,
      timestamp,
      chatId,
    };

    // Optimistically update the cache
    queryClient.setQueryData(["messages", chatId], (old: any) => {
      if (!old)
        return {
          pages: [
            { data: { messages: [optimisticMessage] }, nextCursor: null },
          ],
          pageParams: [],
        };

      const pages = old.pages.slice();
      const first = pages[0] ?? { data: { messages: [] }, nextCursor: null };
      pages[0] = {
        ...first,
        data: {
          messages: [optimisticMessage, ...(first.data?.messages ?? [])],
        },
      };
      return { ...old, pages };
    });

    // Send the message; on success optionally reconcile, on error invalidate/rollback
    try {
      const saved = await sendMessage(chatId, text, currentUser.id);
      // If sendMessage returns the server message (with canonical id), replace the temp one
      if (saved && saved.id && saved.id !== optimisticMessage.id) {
        queryClient.setQueryData(["messages", chatId], (old: any) => {
          if (!old) return old;

          // Remove the optimistic message wherever it exists
          const cleanedPages = old.pages.map((pg: any) => ({
            ...pg,
            data: {
              ...pg.data,
              messages: (pg.data?.messages ?? []).filter(
                (m: any) => m.id !== optimisticMessage.id
              ),
            },
          }));

          // Prepend the saved message to the first page so it's at the start
          const first = cleanedPages[0] ?? {
            data: { messages: [] },
            nextCursor: null,
          };
          cleanedPages[0] = {
            ...first,
            data: {
              ...first.data,
              messages: [saved, ...(first.data?.messages ?? [])],
            },
          };

          return { ...old, pages: cleanedPages };
        });
      }
      // Note: This only refreshes the chats once a message is sent, when receiving a message this same function should be called.
      refreshUserChats();
      return saved;
    } catch (err) {
      // Conservative approach: invalidate to refetch authoritative data
      queryClient.invalidateQueries({ queryKey: ["messages", chatId] });
      throw err;
    }
  }

  return {
    ...query,
    messages,
    sendNewMessage,
  };
}

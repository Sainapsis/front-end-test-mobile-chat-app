// Libs
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

// Context and hooks
import { useChatsDb, useUserDb } from "@/hooks/db";

// Interfaces and types
import { IMessage } from "@/interfaces";
import { FetchMessages } from "@/types";

export type FetchPage = { messages: IMessage[]; nextCursor?: number | null };

export function useMessages(chatId: string, pageSize = 50) {
  const queryClient = useQueryClient();

  const { currentUser } = useUserDb();
  const { getChatMessages } = useChatsDb(currentUser?.id || null);

  const query = useInfiniteQuery<FetchMessages, Error>({
    queryKey: ["messages", chatId],
    queryFn: ({ pageParam }) => getChatMessages({ chatId, page: pageParam as number, pageSize }),
    getNextPageParam: (lastPage) => lastPage.nextCursor!,
    initialPageParam: 1,
    placeholderData: (previousData) => previousData,
  });

  const messages = query.data?.pages.flatMap((p) => p.messages) ?? [];

  // This may be used in the future
  function appendMessageLocal(message: IMessage) {
    queryClient.setQueryData(["messages", chatId], (old: any) => {
      if (!old) {
        return {
          pages: [{ messages: [message], nextCursor: null }],
          pageParams: [],
        };
      }
      const pages: FetchPage[] = old.pages.slice();
      const last = pages[pages.length - 1] ?? {
        messages: [],
        nextCursor: null,
      };
      pages[pages.length - 1] = {
        ...last,
        messages: [...last.messages, message],
      };
      return { ...old, pages };
    });
  }

  // This may be used in the future
  function prependOlderPageLocal(page: FetchPage) {
    queryClient.setQueryData(["messages", chatId], (old: any) => {
      if (!old) return { pages: [page], pageParams: [] };
      const pages: FetchPage[] = [page, ...old.pages];
      return { ...old, pages };
    });
  }

  return {
    ...query,
    messages,
    appendMessageLocal,
    prependOlderPageLocal,
  };
}

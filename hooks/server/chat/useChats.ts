// Libs
import { useInfiniteQuery } from "@tanstack/react-query";

// Hooks
import { useChatsDb } from "@/hooks/db";
import { useUserStore } from "@/hooks/UI/user/useUserStore";

// Types
import { FetchDataPaginated } from "@/types";
import { IChat } from "@/interfaces";

export function useChats(pageSize = 30) {
  const currentUser = useUserStore((state) => state.currentUser);
  const { getUserChats, createChatDb } = useChatsDb(currentUser?.id!);

  const query = useInfiniteQuery<FetchDataPaginated<IChat>, Error>({
    queryKey: ["user_chats", currentUser?.id],
    queryFn: (
      { pageParam } // In real life this is a fetch to the backend
    ) =>
      getUserChats({
        userId: currentUser?.id!,
        page: pageParam as number,
        pageSize,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor!,
    initialPageParam: 1,
    placeholderData: (previousData) => previousData,
  });

  const chats = query.data?.pages.flatMap((p) => p.data.chats) ?? [];

  const createChat = async (participantIds: string[]) => {
    const chatCreated = await createChatDb(participantIds);
    query.refetch();
    return chatCreated;
  }

  return {
    ...query,
    chats,
    createChat
  };
}

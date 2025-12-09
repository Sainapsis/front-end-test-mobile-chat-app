// Libs
import {useCallback} from 'react';
import {useInfiniteQuery} from '@tanstack/react-query';

// Hooks
import {useChatsDb} from '@/database/hooks';
import {useUserStore} from '@/features/users/hooks/useUserStore';

// Interfaces and Types
import {FetchDataPaginated} from '@/types';
import {IChat} from '../interfaces/IChat';

export function useChatsServer(pageSize = 30) {
  const currentUser = useUserStore((state) => state.currentUser);
  const {getUserChats, createChatDb} = useChatsDb(currentUser?.id!);

  const query = useInfiniteQuery<FetchDataPaginated<IChat>, Error>({
    queryKey: ['user_chats', currentUser?.id],
    queryFn: (
      {pageParam}, // In real life this is a fetch to the backend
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

  const chats: IChat[] = query.data?.pages.flatMap((p) => p.data.chats) ?? [];

  const createChat = async (participantIds: string[]) => {
    const chatCreated = await createChatDb(participantIds);
    query.refetch();
    return chatCreated;
  };

  const getChatById = useCallback(
    (id: string): IChat | null => {
      const chatsFound = chats.filter((c) => c.id === id);
      if (chatsFound.length > 0) return chatsFound[0];
      return null;
    },
    [chats],
  );

  return {
    ...query,
    chats,
    createChat,
    getChatById,
  };
}

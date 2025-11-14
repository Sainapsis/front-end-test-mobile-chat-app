import { useChatsDb, Chat, Message } from './db/useChatsDb';

export { Chat, Message };

export function useChats(currentUserId: string | null) {
  const { 
    chats, 
    createChat, 
    sendMessage,
    editMessage,
    deleteMessage,
    markMessagesAsRead,
    loadMoreMessages,
    loading 
  } = useChatsDb(currentUserId);

  return {
    chats,
    createChat,
    sendMessage,
    editMessage,
    deleteMessage,
    markMessagesAsRead,
    loadMoreMessages,
    loading,
  };
} 
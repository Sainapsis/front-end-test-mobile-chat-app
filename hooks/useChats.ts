import { useEffect } from 'react';
import { useChatsStore } from './stores/useChatsStore';
import { Chat, Message } from '../services/ChatService';

export { Chat, Message };

export function useChats(currentUserId: string | null) {
  const {
    chats,
    loading,
    fetchChats,
    createChat,
    sendMessage,
    loadMoreMessages,
    markAsRead,
    clearChats
  } = useChatsStore();

  useEffect(() => {
    if (currentUserId) {
      fetchChats(currentUserId);
    } else {
      clearChats();
    }
  }, [currentUserId]);

  return {
    chats,
    createChat,
    sendMessage,
    loadMoreMessages,
    markAsRead,
    loading,
  };
}

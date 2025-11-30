import { useEffect } from 'react';
import { useChatsStore } from './stores/useChatsStore';
import { Chat } from '../models/Chat';
import { Message } from '../models/Message';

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
    deleteMessage,
    editMessage,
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
    deleteMessage,
    editMessage,
    loading,
  };
}

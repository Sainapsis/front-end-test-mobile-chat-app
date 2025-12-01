import { useEffect } from 'react';
import { useChatsStore } from './stores/useChatsStore';
import { useDatabase } from './useDatabase';
import { Chat } from '../models/Chat';
import { Message } from '../models/Message';

export { Chat, Message };

export function useChats(currentUserId: string | null) {
  const {
    chats,
    loading,
    fetchChats,
    createChat,
    getExistingChat,
    sendMessage,
    loadMoreMessages,
    markAsRead,
    deleteMessage,
    editMessage,
    deleteChat,
    clearChats
  } = useChatsStore();

  const { isInitialized } = useDatabase();

  useEffect(() => {
    if (isInitialized) {
      if (currentUserId) {
        fetchChats(currentUserId);
      } else {
        clearChats();
      }
    }
  }, [currentUserId, isInitialized]);

  return {
    chats,
    createChat,
    getExistingChat,
    sendMessage,
    loadMoreMessages,
    markAsRead,
    deleteMessage,
    editMessage,
    deleteChat,
    loading,
  };
}

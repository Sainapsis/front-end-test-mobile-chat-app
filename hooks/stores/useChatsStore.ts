import { create } from 'zustand';
import { ChatService, Chat } from '../../services/ChatService';

interface ChatsState {
  chats: Chat[];
  loading: boolean;
  fetchChats: (userId: string) => Promise<void>;
  createChat: (currentUserId: string, participantIds: string[]) => Promise<Chat | null>;
  sendMessage: (chatId: string, text: string, senderId: string) => Promise<boolean>;
  loadMoreMessages: (chatId: string, beforeTimestamp: number) => Promise<number>;
  markAsRead: (chatId: string, userId: string) => Promise<void>;
  clearChats: () => void;
}

export const useChatsStore = create<ChatsState>((set) => ({
  chats: [],
  loading: true,

  clearChats: () => {
    set({ chats: [], loading: false });
  },

  fetchChats: async (userId: string) => {
    set({ loading: true });
    try {
      const loadedChats = await ChatService.getUserChats(userId);
      set({ chats: loadedChats, loading: false });
    } catch (error) {
      console.error('Error loading chats:', error);
      set({ loading: false });
    }
  },

  createChat: async (currentUserId: string, participantIds: string[]) => {
    try {
      const newChat = await ChatService.createChat(currentUserId, participantIds);
      if (newChat) {
        set((state) => ({ chats: [...state.chats, newChat] }));
      }
      return newChat;
    } catch (error) {
      console.error('Error creating chat:', error);
      return null;
    }
  },

  sendMessage: async (chatId: string, text: string, senderId: string) => {
    try {
      const newMessage = await ChatService.sendMessage(chatId, text, senderId);
      if (newMessage) {
        set((state) => ({
          chats: state.chats.map((chat) => {
            if (chat.id === chatId) {
              return {
                ...chat,
                messages: [newMessage, ...chat.messages],
                lastMessage: newMessage,
              };
            }
            return chat;
          }),
        }));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error sending message:', error);
      return false;
    }
  },

  loadMoreMessages: async (chatId: string, beforeTimestamp: number) => {
    try {
      const olderMessages = await ChatService.getMessages(chatId, 20, beforeTimestamp);
      if (olderMessages.length > 0) {
        set((state) => ({
          chats: state.chats.map((chat) => {
            if (chat.id === chatId) {
              return {
                ...chat,
                messages: [...chat.messages, ...olderMessages],
              };
            }
            return chat;
          }),
        }));
        return olderMessages.length;
      }
      return 0;
    } catch (error) {
      console.error('Error loading more messages:', error);
      return 0;
    }
  },

  markAsRead: async (chatId: string, userId: string) => {
    try {
      await ChatService.markMessagesAsRead(chatId, userId);
      set((state) => ({
        chats: state.chats.map((chat) => {
          if (chat.id === chatId) {
            const updatedMessages = chat.messages.map((msg) => {
              if (msg.senderId !== userId && msg.status !== 'read') {
                return { ...msg, status: 'read' as const };
              }
              return msg;
            });
            return {
              ...chat,
              messages: updatedMessages,
              lastMessage: updatedMessages.length > 0 ? updatedMessages[0] : undefined,
            };
          }
          return chat;
        }),
      }));
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  },
}));

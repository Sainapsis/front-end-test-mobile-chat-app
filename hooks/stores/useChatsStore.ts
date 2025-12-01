import { create } from 'zustand';
import { ChatService } from '../../services/ChatService';
import { Chat } from '../../models/Chat';
import { MessageStatus, MessageType } from '@/constants/AppConstants';

interface ChatsState {
  chats: Chat[];
  loading: boolean;
  fetchChats: (userId: string) => Promise<void>;
  getExistingChat: (participantIds: string[]) => Promise<Chat | null>;
  createChat: (currentUserId: string, participantIds: string[]) => Promise<Chat | null>;
  sendMessage: (
    chatId: string,
    text: string,
    senderId: string,
    type?: MessageType,
    metadata?: any
  ) => Promise<boolean>;
  loadMoreMessages: (chatId: string, beforeTimestamp: number) => Promise<number>;
  markAsRead: (chatId: string, userId: string) => Promise<void>;
  deleteMessage: (chatId: string, messageId: string) => Promise<boolean>;
  editMessage: (chatId: string, messageId: string, newText: string) => Promise<boolean>;
  deleteChat: (chatId: string) => Promise<boolean>;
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

  getExistingChat: async (participantIds: string[]) => {
    try {
      return await ChatService.getExistingChatByParticipants(participantIds);
    } catch (error) {
      console.error('Error checking existing chat:', error);
      return null;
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

  sendMessage: async (
    chatId: string,
    text: string,
    senderId: string,
    type: MessageType = MessageType.TEXT,
    metadata?: any
  ) => {
    try {
      const newMessage = await ChatService.sendMessage(chatId, text, senderId, type, metadata);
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
              if (msg.senderId !== userId && msg.status !== MessageStatus.READ) {
                return { ...msg, status: MessageStatus.READ };
              }
              return msg;
            });
            return {
              ...chat,
              messages: updatedMessages,
              lastMessage: updatedMessages.find(m => !m.isDeleted),
            };
          }
          return chat;
        }),
      }));
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  },

  deleteMessage: async (chatId: string, messageId: string) => {
    try {
      await ChatService.deleteMessage(messageId);
      set((state) => ({
        chats: state.chats.map((chat) => {
          if (chat.id === chatId) {
            const updatedMessages = chat.messages.map((msg) => {
              if (msg.id === messageId) {
                return { ...msg, isDeleted: true };
              }
              return msg;
            });

            const lastMessage = updatedMessages.find(m => !m.isDeleted);

            return {
              ...chat,
              messages: updatedMessages,
              lastMessage,
            };
          }
          return chat;
        }),
      }));
      return true;
    } catch (error) {
      console.error('Error deleting message:', error);
      return false;
    }
  },

  editMessage: async (chatId: string, messageId: string, newText: string) => {
    try {
      await ChatService.editMessage(messageId, newText);
      set((state) => ({
        chats: state.chats.map((chat) => {
          if (chat.id === chatId) {
            const updatedMessages = chat.messages.map((msg) => {
              if (msg.id === messageId) {
                return { ...msg, text: newText, isEdited: true };
              }
              return msg;
            });
            return {
              ...chat,
              messages: updatedMessages,
            };
          }
          return chat;
        }),
      }));
      return true;
    } catch (error) {
      console.error('Error editing message:', error);
      return false;
    }
  },

  deleteChat: async (chatId: string) => {
    try {
      await ChatService.deleteChat(chatId);
      set((state) => ({
        chats: state.chats.filter((chat) => chat.id !== chatId),
      }));
      return true;
    } catch (error) {
      console.error('Error deleting chat:', error);
      return false;
    }
  },
}));

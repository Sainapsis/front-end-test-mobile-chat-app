import { useState, useEffect, useCallback } from 'react';
import { db } from '../../database/db';
import { chats, chatParticipants, messages } from '../../database/schema';
import { eq, and, desc, sql, lt } from 'drizzle-orm';

export interface Message {
  id: string;
  senderId: string;
  text: string;
  imageUri?: string;
  timestamp: number;
  isDeleted?: boolean;
  isEdited?: boolean;
  readBy?: string[]; // Array of user IDs who have read the message
}

export interface Chat {
  id: string;
  participants: string[];
  messages: Message[];
  lastMessage?: Message;
  hasMoreMessages?: boolean;
  oldestMessageTimestamp?: number;
}

export function useChatsDb(currentUserId: string | null) {
  const [userChats, setUserChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  // Load chats for the current user
  useEffect(() => {
    const loadChats = async () => {
      if (!currentUserId) {
        setUserChats([]);
        setLoading(false);
        return;
      }
      
      try {
        // Get chat IDs where the user is a participant
        const participantRows = await db
          .select()
          .from(chatParticipants)
          .where(eq(chatParticipants.userId, currentUserId));
          
        const chatIds = participantRows.map(row => row.chatId);
        
        if (chatIds.length === 0) {
          setUserChats([]);
          setLoading(false);
          return;
        }
        
        // Build the complete chat objects
        const loadedChats: Chat[] = [];
        
        for (const chatId of chatIds) {
          // Get the chat
          const chatData = await db
            .select()
            .from(chats)
            .where(eq(chats.id, chatId));
            
          if (chatData.length === 0) continue;
          
          // Get participants
          const participantsData = await db
            .select()
            .from(chatParticipants)
            .where(eq(chatParticipants.chatId, chatId));
            
          const participantIds = participantsData.map(p => p.userId);
          
          // Get messages with pagination (load most recent 50 messages initially)
          const MESSAGES_PER_PAGE = 50;
          const messagesData = await db
            .select()
            .from(messages)
            .where(eq(messages.chatId, chatId))
            .orderBy(desc(messages.timestamp))
            .limit(MESSAGES_PER_PAGE);
          
          // Check if there are more messages
          const totalMessagesCount = await db
            .select({ count: sql<number>`count(*)` })
            .from(messages)
            .where(eq(messages.chatId, chatId));
          
          const totalCount = totalMessagesCount[0]?.count || 0;
          const hasMoreMessages = totalCount > MESSAGES_PER_PAGE;
          
          // Reverse to show oldest first (for display)
          const sortedMessages = [...messagesData].reverse();
            
          const chatMessages = sortedMessages.map(m => {
            // Filter out invalid imageUri values:
            // - null, undefined, empty string
            // - the column name "image_uri" (which shouldn't be a valid URI anyway)
            let imageUri: string | undefined = undefined;
            if (m.imageUri && 
                typeof m.imageUri === 'string' && 
                m.imageUri.trim() !== '' && 
                m.imageUri !== 'image_uri') {
              imageUri = m.imageUri;
            }
            
            // If message is deleted, show "The message was deleted" for all users
            const isDeleted = m.isDeleted || false;
            const messageText = isDeleted ? 'The message was deleted' : m.text;
            // Clear imageUri for deleted messages
            const finalImageUri = isDeleted ? undefined : imageUri;
            
            // Parse readBy from JSON string or comma-separated string
            let readBy: string[] = [];
            if (m.readBy) {
              try {
                readBy = JSON.parse(m.readBy);
              } catch {
                // If not JSON, try comma-separated
                readBy = m.readBy.split(',').filter(Boolean);
              }
            }
            
            return {
              id: m.id,
              senderId: m.senderId,
              text: messageText,
              imageUri: finalImageUri,
              timestamp: m.timestamp,
              isDeleted,
              isEdited: m.isEdited || false,
              readBy,
            };
          });
          
          // Determine last message
          const lastMessage = chatMessages.length > 0 
            ? chatMessages[chatMessages.length - 1] 
            : undefined;
          
          // Get oldest message timestamp for pagination
          const oldestMessageTimestamp = chatMessages.length > 0
            ? chatMessages[0].timestamp
            : undefined;
          
          loadedChats.push({
            id: chatId,
            participants: participantIds,
            messages: chatMessages,
            lastMessage,
            hasMoreMessages,
            oldestMessageTimestamp,
          });
        }
        
        setUserChats(loadedChats);
      } catch (error) {
        console.error('Error loading chats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadChats();
  }, [currentUserId]);

  const createChat = useCallback(async (participantIds: string[]) => {
    if (!currentUserId || !participantIds.includes(currentUserId)) {
      return null;
    }
    
    try {
      const chatId = `chat${Date.now()}`;
      
      // Insert new chat
      await db.insert(chats).values({
        id: chatId,
      });
      
      // Insert participants
      for (const userId of participantIds) {
        await db.insert(chatParticipants).values({
          id: `cp-${chatId}-${userId}`,
          chatId: chatId,
          userId: userId,
        });
      }
      
      const newChat: Chat = {
        id: chatId,
        participants: participantIds,
        messages: [],
      };
      
      setUserChats(prevChats => [...prevChats, newChat]);
      return newChat;
    } catch (error) {
      console.error('Error creating chat:', error);
      return null;
    }
  }, [currentUserId]);

  const sendMessage = useCallback(async (
    chatId: string, 
    text: string, 
    senderId: string, 
    imageUri?: string
  ) => {
    if (!text.trim() && !imageUri) return false;
    
    try {
      const messageId = `msg${Date.now()}`;
      const timestamp = Date.now();
      
      // Insert new message
      // Use empty string for image-only messages, or the provided text
      const messageText = text.trim() || '';
      
      await db.insert(messages).values({
        id: messageId,
        chatId: chatId,
        senderId: senderId,
        text: messageText,
        imageUri: imageUri || null,
        timestamp: timestamp,
        isDeleted: false,
        isEdited: false,
        readBy: JSON.stringify([senderId]), // Sender has "read" their own message
      });
      
      const newMessage: Message = {
        id: messageId,
        senderId,
        text: messageText,
        imageUri,
        timestamp,
        isDeleted: false,
        isEdited: false,
        readBy: [senderId], // Sender has "read" their own message
      };
      
      // Update state
      setUserChats(prevChats => {
        return prevChats.map(chat => {
          if (chat.id === chatId) {
            return {
              ...chat,
              messages: [...chat.messages, newMessage],
              lastMessage: newMessage,
            };
          }
          return chat;
        });
      });
      
      return true;
    } catch (error) {
      console.error('Error sending message:', error);
      return false;
    }
  }, []);

  const editMessage = useCallback(async (
    messageId: string,
    chatId: string,
    newText: string,
    senderId: string
  ) => {
    if (!newText.trim()) return false;
    
    try {
      await db
        .update(messages)
        .set({ 
          text: newText.trim(),
          isEdited: true,
        })
        .where(eq(messages.id, messageId));
      
      // Update state
      setUserChats(prevChats => {
        return prevChats.map(chat => {
          if (chat.id === chatId) {
            const updatedMessages = chat.messages.map(msg => {
              if (msg.id === messageId && msg.senderId === senderId) {
                return {
                  ...msg,
                  text: newText.trim(),
                  isEdited: true,
                };
              }
              return msg;
            });
            
            // Update last message if it was the edited one
            const lastMsg = updatedMessages[updatedMessages.length - 1];
            const updatedLastMessage = lastMsg?.id === messageId 
              ? { ...lastMsg, text: newText.trim(), isEdited: true }
              : chat.lastMessage;
            
            return {
              ...chat,
              messages: updatedMessages,
              lastMessage: updatedLastMessage,
            };
          }
          return chat;
        });
      });
      
      return true;
    } catch (error) {
      console.error('Error editing message:', error);
      return false;
    }
  }, []);

  const deleteMessage = useCallback(async (
    messageId: string,
    chatId: string,
    senderId: string
  ) => {
    try {
      await db
        .update(messages)
        .set({ 
          isDeleted: true,
          text: 'The message was deleted',
        })
        .where(eq(messages.id, messageId));
      
      // Update state
      setUserChats(prevChats => {
        return prevChats.map(chat => {
          if (chat.id === chatId) {
            const updatedMessages = chat.messages.map(msg => {
              if (msg.id === messageId) {
                return {
                  ...msg,
                  isDeleted: true,
                  text: 'The message was deleted',
                  imageUri: undefined, // Remove image when deleted
                };
              }
              return msg;
            });
            
            // Update last message if it was the deleted one
            const lastMsg = updatedMessages[updatedMessages.length - 1];
            const updatedLastMessage = lastMsg?.id === messageId 
              ? { ...lastMsg, isDeleted: true, text: 'The message was deleted', imageUri: undefined }
              : chat.lastMessage;
            
            return {
              ...chat,
              messages: updatedMessages,
              lastMessage: updatedLastMessage,
            };
          }
          return chat;
        });
      });
      
      return true;
    } catch (error) {
      console.error('Error deleting message:', error);
      return false;
    }
  }, []);

  const markMessagesAsRead = useCallback(async (
    chatId: string,
    userId: string,
    messageIds?: string[] // If provided, only mark these messages. Otherwise mark all unread messages in chat
  ) => {
    try {
      // Get all messages in the chat
      const messagesData = await db
        .select()
        .from(messages)
        .where(eq(messages.chatId, chatId))
        .orderBy(messages.timestamp);

      const messagesToUpdate = messageIds 
        ? messagesData.filter(m => messageIds.includes(m.id))
        : messagesData;

      // Update each message to include userId in readBy
      const updatedMessageIds: string[] = [];
      for (const msg of messagesToUpdate) {
        let readBy: string[] = [];
        
        // Parse existing readBy
        if (msg.readBy) {
          try {
            readBy = JSON.parse(msg.readBy);
          } catch {
            readBy = msg.readBy.split(',').filter(Boolean);
          }
        }
        
        // Add userId if not already in the list
        if (!readBy.includes(userId)) {
          readBy.push(userId);
          updatedMessageIds.push(msg.id);
          
          // Update in database
          await db
            .update(messages)
            .set({ readBy: JSON.stringify(readBy) })
            .where(eq(messages.id, msg.id));
        }
      }

      // Reload updated messages to get fresh readBy values
      if (updatedMessageIds.length > 0) {
        const updatedMsgsData = await db
          .select()
          .from(messages)
          .where(eq(messages.chatId, chatId))
          .orderBy(messages.timestamp);

        // Update state efficiently - only update the affected chat
        setUserChats(prevChats => {
          return prevChats.map(chat => {
            if (chat.id === chatId) {
              const updatedMessages = updatedMsgsData.map(m => {
                // Find existing message or create new
                const existingMsg = chat.messages.find(msg => msg.id === m.id);
                
                let imageUri: string | undefined = undefined;
                if (m.imageUri && 
                    typeof m.imageUri === 'string' && 
                    m.imageUri.trim() !== '' && 
                    m.imageUri !== 'image_uri') {
                  imageUri = m.imageUri;
                }
                
                const isDeleted = m.isDeleted || false;
                const messageText = isDeleted ? 'The message was deleted' : m.text;
                const finalImageUri = isDeleted ? undefined : imageUri;
                
                let readBy: string[] = [];
                if (m.readBy) {
                  try {
                    readBy = JSON.parse(m.readBy);
                  } catch {
                    readBy = m.readBy.split(',').filter(Boolean);
                  }
                }
                
                return {
                  id: m.id,
                  senderId: m.senderId,
                  text: messageText,
                  imageUri: finalImageUri,
                  timestamp: m.timestamp,
                  isDeleted,
                  isEdited: m.isEdited || false,
                  readBy,
                };
              });
              
              return {
                ...chat,
                messages: updatedMessages,
                lastMessage: updatedMessages[updatedMessages.length - 1] || chat.lastMessage,
              };
            }
            return chat;
          });
        });
      }
      
      return true;
    } catch (error) {
      console.error('Error marking messages as read:', error);
      return false;
    }
  }, [currentUserId]);

  const loadMoreMessages = useCallback(async (chatId: string, beforeTimestamp: number) => {
    try {
      const MESSAGES_PER_PAGE = 50;
      
      // Get older messages before the given timestamp
      const olderMessagesData = await db
        .select()
        .from(messages)
        .where(
          and(
            eq(messages.chatId, chatId),
            lt(messages.timestamp, beforeTimestamp)
          )
        )
        .orderBy(desc(messages.timestamp))
        .limit(MESSAGES_PER_PAGE);
      
      // Check if there are more messages
      const remainingCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(messages)
        .where(
          and(
            eq(messages.chatId, chatId),
            lt(messages.timestamp, beforeTimestamp)
          )
        );
      
      const hasMore = (remainingCount[0]?.count || 0) > MESSAGES_PER_PAGE;
      
      // Reverse to show oldest first
      const sortedOlderMessages = [...olderMessagesData].reverse();
      
      const olderMessages = sortedOlderMessages.map(m => {
        let imageUri: string | undefined = undefined;
        if (m.imageUri && 
            typeof m.imageUri === 'string' && 
            m.imageUri.trim() !== '' && 
            m.imageUri !== 'image_uri') {
          imageUri = m.imageUri;
        }
        
        const isDeleted = m.isDeleted || false;
        const messageText = isDeleted ? 'The message was deleted' : m.text;
        const finalImageUri = isDeleted ? undefined : imageUri;
        
        let readBy: string[] = [];
        if (m.readBy) {
          try {
            readBy = JSON.parse(m.readBy);
          } catch {
            readBy = m.readBy.split(',').filter(Boolean);
          }
        }
        
        return {
          id: m.id,
          senderId: m.senderId,
          text: messageText,
          imageUri: finalImageUri,
          timestamp: m.timestamp,
          isDeleted,
          isEdited: m.isEdited || false,
          readBy,
        };
      });
      
      // Update state - prepend older messages
      setUserChats(prevChats => {
        return prevChats.map(chat => {
          if (chat.id === chatId) {
            const updatedMessages = [...olderMessages, ...chat.messages];
            const oldestTimestamp = olderMessages.length > 0
              ? olderMessages[0].timestamp
              : chat.oldestMessageTimestamp;
            
            return {
              ...chat,
              messages: updatedMessages,
              hasMoreMessages: hasMore,
              oldestMessageTimestamp: oldestTimestamp,
            };
          }
          return chat;
        });
      });
      
      return { messages: olderMessages, hasMore };
    } catch (error) {
      console.error('Error loading more messages:', error);
      return { messages: [], hasMore: false };
    }
  }, []);

  return {
    chats: userChats,
    createChat,
    sendMessage,
    editMessage,
    deleteMessage,
    markMessagesAsRead,
    loadMoreMessages,
    loading,
  };
} 
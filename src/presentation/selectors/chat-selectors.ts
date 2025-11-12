import type { Chat } from "@/src/core/chats/domain/chat";
import type { User } from "@/src/core/users/domain/user";
import { getChatParticipants, getChatName } from "../utils/chat-helpers";

/**
 * Selectors for deriving chat-related data
 * These are pure functions that transform domain data for presentation
 */

export interface ChatViewModel {
  id: string;
  participants: User[];
  name: string;
  lastMessageText?: string;
  lastMessageTime?: number;
  hasUnread: boolean;
  messageCount: number;
}

/**
 * Transform a Chat domain entity into a ViewModel for display
 * @param chat - Chat domain entity
 * @param currentUserId - Current user ID
 * @param allUsers - All available users
 * @returns ChatViewModel for UI consumption
 */
export function selectChatViewModel(
  chat: Chat,
  currentUserId: string | undefined,
  allUsers: User[]
): ChatViewModel {
  const participants = getChatParticipants(
    chat.participants,
    currentUserId,
    allUsers
  );

  const hasUnread = chat.messages.some((msg) => {
    if (!currentUserId || msg.senderId === currentUserId) return false;
    const userStatus = msg.statusInfo?.find((s) => s.userId === currentUserId);
    return userStatus?.status !== "read";
  });

  return {
    id: chat.id,
    participants,
    name: getChatName(participants),
    lastMessageText: chat.lastMessage?.text,
    lastMessageTime: chat.lastMessage?.timestamp,
    hasUnread,
    messageCount: chat.messages.length,
  };
}

/**
 * Transform multiple chats into ViewModels
 * @param chats - Array of Chat domain entities
 * @param currentUserId - Current user ID
 * @param allUsers - All available users
 * @returns Array of ChatViewModels
 */
export function selectChatViewModels(
  chats: Chat[],
  currentUserId: string | undefined,
  allUsers: User[]
): ChatViewModel[] {
  return chats.map((chat) =>
    selectChatViewModel(chat, currentUserId, allUsers)
  );
}

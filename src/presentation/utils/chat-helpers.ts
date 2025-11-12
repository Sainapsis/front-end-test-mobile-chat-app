import type { User } from "@/src/core/users/domain/user";

/**
 * Chat-related helper functions
 */

/**
 * Get participants excluding the current user
 * Optimized with Map for O(1) lookup instead of O(n) find()
 * @param participantIds - Array of participant IDs
 * @param currentUserId - Current user ID
 * @param allUsers - Array of all users
 * @returns Array of participant users (excluding current user)
 */
export function getChatParticipants(
  participantIds: string[],
  currentUserId: string | undefined,
  allUsers: User[]
): User[] {
  if (!currentUserId) return [];

  // Create Map for O(1) lookup instead of O(n) find()
  // This optimization matters when allUsers is large
  const usersMap = new Map(allUsers.map((user) => [user.id, user]));

  return participantIds
    .filter((id) => id !== currentUserId)
    .map((id) => usersMap.get(id))
    .filter((user): user is User => user !== undefined);
}

/**
 * Generate chat display name based on participants
 * This is a cheap operation (string concatenation), no memoization needed
 * @param participants - Array of participant users
 * @returns Formatted chat name
 */
export function getChatName(participants: User[]): string {
  if (participants.length === 0) {
    return "No participants";
  }

  if (participants.length === 1) {
    return participants[0].name;
  }

  const othersCount = participants.length - 1;
  const plural = othersCount > 1 ? "s" : "";
  return `${participants[0].name} & ${othersCount} other${plural}`;
}

/**
 * Check if a chat has unread messages for the current user
 * @param messages - Array of messages
 * @param currentUserId - Current user ID
 * @returns True if there are unread messages
 */
export function hasUnreadMessages(
  messages: Array<{
    senderId: string;
    statusInfo?: Array<{ userId: string; status: string }>;
  }>,
  currentUserId: string
): boolean {
  return messages.some((msg) => {
    if (msg.senderId === currentUserId) return false;
    const userStatus = msg.statusInfo?.find((s) => s.userId === currentUserId);
    return userStatus?.status !== "read";
  });
}

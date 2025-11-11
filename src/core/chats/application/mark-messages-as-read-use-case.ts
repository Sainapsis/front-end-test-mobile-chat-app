import type { ChatsRepository } from "../domain/chats-repository";

export async function markMessagesAsRead(
  repository: ChatsRepository,
  chatId: string,
  userId: string
): Promise<void> {
  if (!chatId?.trim()) {
    throw new Error("Chat ID cannot be empty");
  }
  if (!userId?.trim()) {
    throw new Error("User ID cannot be empty");
  }
  await repository.markMessagesAsRead(chatId, userId);
}

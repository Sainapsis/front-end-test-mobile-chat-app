import type { ChatsRepository } from "../domain/chats-repository";

export async function editMessageUseCase(
  repository: ChatsRepository,
  messageId: string,
  userId: string,
  newText: string
): Promise<void> {
  if (!messageId || !userId) {
    throw new Error("Message ID and User ID are required");
  }

  if (!newText || newText.trim().length === 0) {
    throw new Error("Message text cannot be empty");
  }

  if (newText.length > 1000) {
    throw new Error("Message text is too long (max 1000 characters)");
  }

  await repository.editMessage(messageId, userId, newText.trim());
}

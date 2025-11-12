import type { ChatsRepository } from "../domain/chats-repository";

export async function deleteMessageUseCase(
  repository: ChatsRepository,
  messageId: string,
  userId: string
): Promise<void> {
  if (!messageId || !userId) {
    throw new Error("Message ID and User ID are required");
  }

  await repository.deleteMessage(messageId, userId);
}

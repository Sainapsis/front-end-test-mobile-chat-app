import type { ChatsRepository } from '../domain/chats-repository';
import type { Chat } from '../domain/chat';

export async function loadChatsForUser(
  repository: ChatsRepository,
  userId: string
): Promise<Chat[]> {
  if (!userId) return [];
  const chats = await repository.getChatsByUser(userId);
  return chats;
}
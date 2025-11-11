import type { ChatsRepository } from '../domain/chats-repository';
import type { Chat } from '../domain/chat';

export async function createChat(
  repository: ChatsRepository,
  participantIds: string[],
): Promise<Chat> {
  const chat = await repository.createChat(participantIds);
  return chat;
}
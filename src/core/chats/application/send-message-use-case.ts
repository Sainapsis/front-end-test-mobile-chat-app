import type { ChatsRepository, SendMessageDto } from '../domain/chats-repository';
import type { Message } from '../domain/message';

export async function sendMessage(
  repository: ChatsRepository,
  chatId: string,
  dto: SendMessageDto
): Promise<Message> {
  if (!dto.text?.trim()) {
    throw new Error('Message text cannot be empty');
  }
  const message = await repository.sendMessage(chatId, dto);
  return message;
}
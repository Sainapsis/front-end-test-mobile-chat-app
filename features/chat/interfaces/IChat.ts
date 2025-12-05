import {IMessage} from '@/features/messages/interfaces/IMessage';

export interface IChat {
  id: string;
  participants: string[];
  lastMessage?: IMessage;
}

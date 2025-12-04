import { IMessage } from "./IMessage";

export interface IChat {
  id: string;
  participants: string[];
  lastMessage?: IMessage;
}
import { Message } from "@/models/Message";

export type MessageBubbleProps = {
  message: Message;
  isCurrentUser: boolean;
  onLongPress?: (message: Message, position: { x: number, y: number }) => void;
}
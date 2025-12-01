import { Chat, User } from "@/models";

export type ChatListItemProps = {
  chat: Chat;
  currentUserId: string;
  users: User[];
  onLongPress?: (chatId: string, position: { x: number; y: number }) => void;
}
import { Chat } from "@/models/Chat";
import { User } from "@/models/User";

export type ChatListItemProps = {
  chat: Chat;
  currentUserId: string;
  users: User[];
}
import { User } from "@/models/User";

export type UserListItemProps = {
  user: User;
  onSelect?: (user: User) => void;
  isSelected?: boolean;
}
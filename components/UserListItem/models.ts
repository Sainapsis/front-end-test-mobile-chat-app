import { User } from "@/models";

export type UserListItemProps = {
  user: User;
  onSelect?: (user: User) => void;
  isSelected?: boolean;
}
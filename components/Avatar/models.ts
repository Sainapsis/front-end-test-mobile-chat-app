import { User } from "@/models/User";

export type AvatarProps = {
  user?: User;
  size?: number;
  showStatus?: boolean;
}
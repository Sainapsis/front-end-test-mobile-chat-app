import { User } from "@/models";

export type AvatarProps = {
  user?: User;
  size?: number;
  showStatus?: boolean;
}
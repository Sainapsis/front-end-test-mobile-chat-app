import { UserStatus } from '../constants/AppConstants';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: UserStatus;
}

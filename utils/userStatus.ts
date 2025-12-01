import { User } from '@/models/User';
import { UserStatus } from '@/constants/AppConstants';

export const STATUS_COLORS: Record<UserStatus, string> = {
  [UserStatus.ONLINE]: '#34C759',
  [UserStatus.AWAY]: '#FF9500',
  [UserStatus.OFFLINE]: '#8E8E93',
};

export const getStatusColor = (status?: UserStatus | string): string => {
  if (!status) return STATUS_COLORS[UserStatus.OFFLINE];

  const color = STATUS_COLORS[status as UserStatus];
  return color || STATUS_COLORS[UserStatus.ONLINE];
};

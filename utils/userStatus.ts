import { User } from '@/models/User';

export const STATUS_COLORS: Record<User['status'], string> = {
  online: '#34C759',
  away: '#FF9500',
  offline: '#8E8E93',
};

export const getStatusColor = (status?: User['status'] | string): string => {
  if (!status) return STATUS_COLORS.offline;

  const color = STATUS_COLORS[status as User['status']];
  return color || STATUS_COLORS.online;
};

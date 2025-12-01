export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
}

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
}

export enum UserStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  AWAY = 'away',
}

export const TableNames = {
  CHATS: 'chats',
  CHAT_PARTICIPANTS: 'chat_participants',
  MESSAGES: 'messages',
  USERS: 'users',
} as const;

import {sqliteTable, text, integer} from 'drizzle-orm/sqlite-core';

export const chats = sqliteTable('chats', {
  id: text('id').primaryKey(),
});

export const chatParticipants = sqliteTable('chat_participants', {
  id: text('id').primaryKey(),
  chatId: text('chat_id')
    .notNull()
    .references(() => chats.id),
  userId: text('user_id').notNull(),
});

export const messages = sqliteTable('messages', {
  id: text('id').primaryKey(),
  chatId: text('chat_id')
    .notNull()
    .references(() => chats.id),
  senderId: text('sender_id').notNull(),
  text: text('text').notNull(),
  timestamp: integer('timestamp').notNull(),
  isEdited: integer('is_edited').default(0).notNull(), // This should be a boolean, but I faced too many errors using the boolean() function
  isDeleted: integer('is_deleted').default(0).notNull(), // so I will just use a binary notation, but this should come as a boolean.
});

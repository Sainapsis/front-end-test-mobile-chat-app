import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const chats = sqliteTable("chats", {
  id: text("id").primaryKey(),
});

export const chatParticipants = sqliteTable("chat_participants", {
  id: text("id").primaryKey(),
  chatId: text("chat_id").notNull().references(() => chats.id),
  userId: text("user_id").notNull(),
});

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  chatId: text("chat_id").notNull().references(() => chats.id),
  senderId: text("sender_id").notNull(),
  text: text("text").notNull(),
  imageUri: text("image_uri"),
  timestamp: integer("timestamp").notNull(),
  isDeleted: integer("is_deleted", { mode: 'boolean' }).default(false),
  isEdited: integer("is_edited", { mode: 'boolean' }).default(false),
  readBy: text("read_by"), // JSON array of user IDs who have read the message
}); 
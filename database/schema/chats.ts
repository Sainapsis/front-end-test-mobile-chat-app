import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { users } from "./users";
import { TableNames, MessageStatus, MessageType } from "../../constants/AppConstants";

export const chats = sqliteTable(TableNames.CHATS, {
  id: text("id").primaryKey(),
});

export const chatsRelations = relations(chats, ({ many }) => ({
  participants: many(chatParticipants),
  messages: many(messages),
}));

export const chatParticipants = sqliteTable(TableNames.CHAT_PARTICIPANTS, {
  id: text("id").primaryKey(),
  chatId: text("chat_id").notNull().references(() => chats.id),
  userId: text("user_id").notNull().references(() => users.id),
});

export const chatParticipantsRelations = relations(chatParticipants, ({ one }) => ({
  chat: one(chats, {
    fields: [chatParticipants.chatId],
    references: [chats.id],
  }),
  user: one(users, {
    fields: [chatParticipants.userId],
    references: [users.id],
  }),
}));

export const messages = sqliteTable(TableNames.MESSAGES, {
  id: text("id").primaryKey(),
  chatId: text("chat_id").notNull().references(() => chats.id),
  senderId: text("sender_id").notNull().references(() => users.id),
  text: text("text").notNull(),
  timestamp: integer("timestamp").notNull(),
  status: text("status").notNull().default(MessageStatus.SENT),
  type: text("type").notNull().default(MessageType.TEXT),
  metadata: text("metadata"),
  isDeleted: integer("is_deleted", { mode: "boolean" }).default(false),
  isEdited: integer("is_edited", { mode: "boolean" }).default(false),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  chat: one(chats, {
    fields: [messages.chatId],
    references: [chats.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

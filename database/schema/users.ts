import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { TableNames, UserStatus } from "../../constants/AppConstants";

export const users = sqliteTable(TableNames.USERS, {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  avatar: text("avatar").notNull(),
  status: text("status", { enum: [UserStatus.ONLINE, UserStatus.OFFLINE, UserStatus.AWAY] }).notNull(),
}); 
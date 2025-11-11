import { users as usersTable } from "@/src/config/database/schema";
import { eq } from "drizzle-orm";
import type { UsersRepository } from "../domain/users-repository";
import type { User } from "../domain/user";
import type { DrizzleDB } from "@/src/config/database/db";

/**
 * Drizzle implementation of UsersRepository
 * Uses Dependency Injection for better testability and flexibility
 */
export class DrizzleUsersRepository implements UsersRepository {
  constructor(private readonly db: DrizzleDB) {}

  async getUsers(): Promise<User[]> {
    const rows = await this.db.select().from(usersTable);
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      avatar: row.avatar,
      status: row.status as User["status"],
    }));
  }

  async getUserById(id: string): Promise<User | null> {
    const rows = await this.db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id));
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      avatar: row.avatar,
      status: row.status as User["status"],
    };
  }

  async login(id: string): Promise<User | null> {
    return this.getUserById(id);
  }
}

export function createDbUsersRepository(db: DrizzleDB): UsersRepository {
  return new DrizzleUsersRepository(db);
}

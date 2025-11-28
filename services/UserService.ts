import { db } from '../database/db';
import { users } from '../database/schema';
import { eq } from 'drizzle-orm';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
}

export const UserService = {
  async getUsers(): Promise<User[]> {
    try {
      const usersData = await db.select().from(users);
      // Cast to User type to ensure strict typing if needed, 
      // though Drizzle infers it mostly correct.
      return usersData as User[];
    } catch (error) {
      console.error('Error loading users:', error);
      throw error;
    }
  },

  async getUserById(userId: string): Promise<User | null> {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId));
      if (user && user.length > 0) {
        return user[0] as User;
      }
      return null;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  }
};

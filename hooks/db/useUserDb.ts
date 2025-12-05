// Libs
import {eq} from 'drizzle-orm';
import {useState, useEffect, useCallback} from 'react';

// Databse
import {db} from '../../database/db';
import {users} from '../../database/schema';

// Interfaces and types
import {IUser} from '@/features/users/interfaces/IUser';

// Hooks
import {useUserStore} from '../../features/users/hooks/useUserStore';

export function useUserDb() {
  const [allUsers, setAllUsers] = useState<IUser[]>([]);
  const [currentUser, setCurrentUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Load all users from the database
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const usersData = await db.select().from(users);
        setAllUsers(usersData);
        useUserStore.getState().setUsers(usersData);
      } catch (error) {
        console.error('Error loading users:', error);
      } finally {
        useUserStore.getState().setLoading(false);
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const login = useCallback(async (userId: string) => {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId));

      if (user && user.length > 0) {
        setCurrentUser(user[0]);
        return user[0];
      }
      return null;
    } catch (error) {
      console.error('Error during login:', error);
      return null;
    }
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  // return a Promise that resolves to the current user (not the timer id)
  const getCurrentUser = useCallback(async (): Promise<IUser | null> => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return currentUser ?? null;
  }, [currentUser]);

  return {
    users: allUsers,
    login,
    logout,
    getCurrentUser,
    loading,
  };
}

import { useEffect } from 'react';
import { useUserStore } from './stores/useUserStore';
import { useDatabase } from './useDatabase';
import { User } from '../models/User';

export { User };

export function useUser() {
  const {
    users,
    currentUser,
    login,
    logout,
    loading,
    fetchUsers
  } = useUserStore();

  const { isInitialized } = useDatabase();

  useEffect(() => {
    if (isInitialized) {
      fetchUsers();
    }
  }, [isInitialized]);

  return {
    users,
    currentUser,
    login,
    logout,
    isLoggedIn: !!currentUser,
    loading,
  };
} 
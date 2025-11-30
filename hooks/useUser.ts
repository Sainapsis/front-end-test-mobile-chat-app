import { useEffect } from 'react';
import { useUserStore } from './stores/useUserStore';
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

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    currentUser,
    login,
    logout,
    isLoggedIn: !!currentUser,
    loading,
  };
} 
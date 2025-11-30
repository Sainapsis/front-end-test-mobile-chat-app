import { create } from 'zustand';
import { UserService } from '../../services/UserService';
import { User } from '../../models/User';

interface UserState {
  users: User[];
  currentUser: User | null;
  loading: boolean;
  login: (userId: string) => Promise<boolean>;
  logout: () => void;
  fetchUsers: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  users: [],
  currentUser: null,
  loading: true, // Initial loading state
  
  fetchUsers: async () => {
    set({ loading: true });
    try {
      const usersData = await UserService.getUsers();
      set({ users: usersData, loading: false });
    } catch (error) {
      console.error('Error loading users:', error);
      set({ loading: false });
    }
  },

  login: async (userId: string) => {
    try {
      const user = await UserService.getUserById(userId);
      if (user) {
        set({ currentUser: user });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error during login:', error);
      return false;
    }
  },

  logout: () => {
    set({ currentUser: null });
  },
}));

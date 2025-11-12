import { create } from "zustand";
import type { User } from "@/src/core/users/domain/user";
import { db } from "@/src/lib/db";

interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;

  loadUsers: () => Promise<void>;
  setUsers: (users: User[]) => void;
  clearError: () => void;
}

/**
 * Users Store - Global users list state
 * No persistence needed - users are loaded from SQLite on demand
 */
export const useUsersStore = create<UsersState>()((set, get) => ({
  users: [],
  loading: false,
  error: null,

  loadUsers: async () => {
    if (get().loading) return;

    set({ loading: true, error: null });
    try {
      const users = await db.usersImplementation.getUsers();
      set({ users, loading: false });
    } catch (error) {
      console.error("Error loading users:", error);
      set({
        error: error instanceof Error ? error.message : "Unknown error",
        loading: false,
      });
    }
  },

  setUsers: (users: User[]) => {
    set({ users });
  },

  clearError: () => {
    set({ error: null });
  },
}));

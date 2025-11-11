import { create } from "zustand";
import type { User } from "@/src/core/users/domain/user";
import { db } from "@/src/lib/db";
import * as SQLite from "expo-sqlite";

interface AuthState {
  currentUser: User | null;
  isLoggedIn: boolean;
  loading: boolean;
  isHydrated: boolean;

  login: (userId: string) => Promise<boolean>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AUTH_TABLE = "auth_session";
const sqlite = SQLite.openDatabaseSync("chat-app.db");

const initAuthTable = async () => {
  try {
    await sqlite.execAsync(`
      CREATE TABLE IF NOT EXISTS ${AUTH_TABLE} (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        user_id TEXT NOT NULL,
        user_data TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);
  } catch (error) {
    console.error("Error creating auth table:", error);
  }
};

initAuthTable();

/**
 * Auth Store - Global authentication state with SQLite persistence
 *
 * Benefits:
 * - Uses existing SQLite (no prebuild needed)
 * - Works with Expo Go
 * - Faster than AsyncStorage
 * - Consistent with app's DB strategy
 */
export const useAuthStore = create<AuthState>()((set, get) => ({
  currentUser: null,
  isLoggedIn: false,
  loading: false,
  isHydrated: false,

  login: async (userId: string) => {
    set({ loading: true });
    try {
      const user = await db.usersImplementation.login(userId);
      if (user) {
        await sqlite.runAsync(
          `INSERT OR REPLACE INTO ${AUTH_TABLE} (id, user_id, user_data, created_at) 
           VALUES (1, ?, ?, ?)`,
          [user.id, JSON.stringify(user), Date.now()]
        );

        set({
          currentUser: user,
          isLoggedIn: true,
          loading: false,
        });
        return true;
      }
      set({ loading: false });
      return false;
    } catch (error) {
      console.error("Error during login:", error);
      set({ loading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      await sqlite.runAsync(`DELETE FROM ${AUTH_TABLE} WHERE id = 1`);
      set({ currentUser: null, isLoggedIn: false });
    } catch (error) {
      console.error("Error during logout:", error);
    }
  },

  restoreSession: async () => {
    set({ loading: true });
    try {
      const result = await sqlite.getFirstAsync<{
        user_id: string;
        user_data: string;
      }>(`SELECT user_id, user_data FROM ${AUTH_TABLE} WHERE id = 1`);

      if (result) {
        const user = JSON.parse(result.user_data) as User;
        set({
          currentUser: user,
          isLoggedIn: true,
          loading: false,
          isHydrated: true,
        });
      } else {
        set({ loading: false, isHydrated: true });
      }
    } catch (error) {
      console.error("Error restoring session:", error);
      set({ loading: false, isHydrated: true });
    }
  },
}));

useAuthStore.getState().restoreSession();

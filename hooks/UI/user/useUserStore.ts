import { IUser } from "@/interfaces";
import { create } from "zustand";

type UserStore = {
  users: IUser[];
  currentUser: IUser | null;
  isLoggedIn: boolean;
  loading: boolean; // Maybe this is not necessary
  setUsers: (users: IUser[]) => void;
  setCurrentUser: (user: IUser | null) => void;
  setLoading: (loading: boolean) => void;
};

export const useUserStore = create<UserStore>((set) => ({
  users: [],
  currentUser: null,
  isLoggedIn: false,
  loading: true,
  setUsers: (users: IUser[]) => set({ users }),
  setCurrentUser: (currentUser: IUser | null) =>
    set((state) => ({ currentUser, isLoggedIn: currentUser !== null })),
  setLoading: (loading: boolean) => set({ loading }),
}));

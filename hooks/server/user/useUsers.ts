// Libs
import { useQueryClient } from "@tanstack/react-query";

// Hooks
import { useUserDb } from "@/hooks/db";
import { useUserStore } from "@/hooks/UI/user/useUserStore";

export function useUsers() {
  const queryClient = useQueryClient();
  const { users, login, logout, loading } = useUserDb();

  const onLogin = async (userId: string) => {
    const user = await login(userId); // In real life this returns from the backend
    if (user) {
      useUserStore.getState().setCurrentUser(user); // Stores in Zustand
      queryClient.setQueryData(["currentUser"], user);
      return true;
    } else {
      useUserStore.getState().setCurrentUser(null);
      queryClient.removeQueries({ queryKey: ["currentUser"] });
      return false;
    }
  };

  const onLogout = () => {
    logout();
    queryClient.removeQueries({ queryKey: ["currentUser"] });
    useUserStore.getState().setCurrentUser(null);
  };

  return {
    users,
    onLogin,
    onLogout,
    loading,
  };
}

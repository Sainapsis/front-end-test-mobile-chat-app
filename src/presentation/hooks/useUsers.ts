import { useEffect } from "react";
import { useUsersStore } from "@/src/presentation/store";

export { User } from "@/src/core/users/domain/user";

export function useUsers() {
  const users = useUsersStore((state) => state.users);
  const loading = useUsersStore((state) => state.loading);
  const error = useUsersStore((state) => state.error);
  const loadUsers = useUsersStore((state) => state.loadUsers);

  useEffect(() => {
    if (users.length === 0 && !loading && !error) {
      loadUsers();
    }
  }, [users.length, loading, error]);

  return { users, loading, error, reload: loadUsers };
}

export const useUsersList = () => useUsersStore((state) => state.users);

export const useUsersLoading = () => useUsersStore((state) => state.loading);

export const useUsersError = () => useUsersStore((state) => state.error);

export const useUsersActions = () =>
  useUsersStore((state) => ({
    loadUsers: state.loadUsers,
    setUsers: state.setUsers,
    clearError: state.clearError,
  }));

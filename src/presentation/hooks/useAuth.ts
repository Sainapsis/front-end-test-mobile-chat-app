import { useAuthStore } from "@/src/presentation/store";

export { User } from "@/src/core/users/domain/user";

export function useAuth() {
  return useAuthStore();
}

export const useCurrentUser = () => useAuthStore((state) => state.currentUser);

export const useIsLoggedIn = () => useAuthStore((state) => state.isLoggedIn);

export const useAuthLoading = () => useAuthStore((state) => state.loading);

export const useIsHydrated = () => useAuthStore((state) => state.isHydrated);

export const useLogin = () => useAuthStore((state) => state.login);
export const useLogout = () => useAuthStore((state) => state.logout);
export const useRestoreSession = () =>
  useAuthStore((state) => state.restoreSession);

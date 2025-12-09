// Libs
import {useQueryClient} from '@tanstack/react-query';

// Hooks
import {useUserDb} from '@/database/hooks';
import {useUserStore} from '@/features/users/hooks/useUserStore';

// Interfaces
import {IUser} from '../interfaces/IUser';

export function useUsersServer() {
  const queryClient = useQueryClient();
  const {users, login, logout, loading} = useUserDb();

  const onLogin = async (userId: string) => {
    const user = await login(userId); // In real life this returns from the backend
    if (user) {
      useUserStore.getState().setCurrentUser(user);
      queryClient.setQueryData(['currentUser'], user);
      return true;
    } else {
      useUserStore.getState().setCurrentUser(null);
      queryClient.removeQueries({queryKey: ['currentUser']});
      return false;
    }
  };

  const onLogout = () => {
    logout();
    queryClient.removeQueries({queryKey: ['currentUser']});
    useUserStore.getState().setCurrentUser(null);
  };

  const getUserById = (id: string): IUser | undefined => users.find((user) => user.id === id);

  return {
    users,
    onLogin,
    onLogout,
    getUserById,
    loading,
  };
}

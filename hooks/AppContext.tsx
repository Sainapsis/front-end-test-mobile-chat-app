// Libs
import React, {createContext, useContext, ReactNode} from 'react';

// Context and Hooks
import {useDatabase} from './useDatabase';
import {useUsersServer} from '../features/users/hooks/useUsersServer';
import {AppQueryProvider} from '@/hooks/AppQueryProvider';

// Interfaces
import {IUser} from '@/features/users/interfaces/IUser';

type AppContextType = {
  users: IUser[];
  loading: boolean;
  dbInitialized: boolean;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

function AppContent({children}: {children: ReactNode}) {
  const {isInitialized} = useDatabase();
  const {users} = useUsersServer();
  const loading = !isInitialized;

  const value = {
    users,
    loading,
    dbInitialized: isInitialized,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function AppProvider({children}: {children: ReactNode}) {
  return (
    <AppQueryProvider>
      <AppContent>{children}</AppContent>
    </AppQueryProvider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

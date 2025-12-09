// Libs
import React, {ReactNode} from 'react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';

// Custom
import {DatabaseProvider} from '@/database/DatabaseProvider';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 20,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// As this layer should be the one in charge of making the fetchs
// with TanStack that's why I've decided to call it something related to the sever.
export function AppServerProvider({children}: {children: ReactNode}) {
  return (
    <DatabaseProvider>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </DatabaseProvider>
  );
}

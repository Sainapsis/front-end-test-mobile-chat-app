import { ReactNode } from "react";

import { DatabaseProvider } from "@/database/DatabaseProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 20,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function AppQueryProvider({ children }: { children: ReactNode }) {
  return (
    <DatabaseProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </DatabaseProvider>
  );
}

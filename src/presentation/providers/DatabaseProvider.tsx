import React, { createContext, useState, useEffect, ReactNode } from "react";
import { DatabaseInitializer } from "../../config/database/database-initializer";

interface DatabaseContextType {
  isReady: boolean;
  error: Error | null;
}

export const DatabaseContext = createContext<DatabaseContextType>({
  isReady: false,
  error: null,
});

interface DatabaseProviderProps {
  children: ReactNode;
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function setupDatabase() {
      const result = await DatabaseInitializer.initialize({
        shouldSeed: __DEV__, // Only seed in development
      });

      if (!isMounted) return;

      if (result.success) {
        setIsReady(true);
      } else {
        setError(result.error || new Error("Unknown database error"));
      }
    }

    setupDatabase();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <DatabaseContext.Provider value={{ isReady, error }}>
      {children}
    </DatabaseContext.Provider>
  );
}

import React, { ReactNode } from "react";
import { DatabaseProvider } from "./DatabaseProvider";
import { AppInitializer } from "../components/AppInitializer";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <DatabaseProvider>
      <AppInitializer>{children}</AppInitializer>
    </DatabaseProvider>
  );
}

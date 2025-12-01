import { create } from 'zustand';
import { initializeDatabase } from '../../database/db';
import { seedDatabase } from '../../database/seed';

interface DatabaseState {
  isInitialized: boolean;
  error: Error | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
}

export const useDatabaseStore = create<DatabaseState>((set, get) => ({
  isInitialized: false,
  error: null,
  isLoading: false,
  initialize: async () => {
    const state = get();
    
    if (state.isInitialized || state.isLoading) return;

    set({ isLoading: true, error: null });

    try {
      const startTime = Date.now();
      console.log('Initializing database (Zustand)...');
      await initializeDatabase();
      console.log('Database initialized');

      await seedDatabase();
      const duration = Date.now() - startTime;
      console.log(`Database initialized and seeded in ${duration}ms`);

      set({ isInitialized: true, isLoading: false });
    } catch (err) {
      console.error('Database initialization error:', err);
      set({
        error: err instanceof Error ? err : new Error('Unknown database error'),
        isLoading: false
      });
    }
  },
}));

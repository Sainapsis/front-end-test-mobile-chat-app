import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useDatabaseStore } from '@/hooks';
import { initializeDatabase } from '@/database/db';
import { seedDatabase } from '@/database/seed';

jest.mock('@/database/db', () => ({
  initializeDatabase: jest.fn(),
}));
jest.mock('@/database/seed', () => ({
  seedDatabase: jest.fn(),
}));

describe('Database Store Performance Benchmark', () => {
  beforeEach(() => {

    useDatabaseStore.setState({
      isInitialized: false,
      error: null,
      isLoading: false
    });
    jest.clearAllMocks();
    (initializeDatabase as jest.Mock).mockResolvedValue(undefined);
    (seedDatabase as jest.Mock).mockResolvedValue(undefined);
  });

  it('should measure initialization overhead', async () => {
    const iterations = 50;
    let totalTime = 0;

    console.log(`Starting benchmark: ${iterations} iterations`);

    for (let i = 0; i < iterations; i++) {

      await act(async () => {
        useDatabaseStore.setState({ isInitialized: false, error: null, isLoading: false });
      });

      const { result } = renderHook(() => useDatabaseStore());

      const start = Date.now();

      await act(async () => {
        await result.current.initialize();
      });


      await waitFor(() => {
        expect(useDatabaseStore.getState().isInitialized).toBe(true);
      });

      const end = Date.now();
      totalTime += (end - start);
    }

    const averageTime = totalTime / iterations;
    console.log(`Average initialization overhead (Zustand): ${averageTime.toFixed(4)}ms over ${iterations} iterations`);

    expect(averageTime).toBeLessThan(50);
  });
});

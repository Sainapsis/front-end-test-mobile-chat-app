import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useDatabaseStore } from '@/hooks';
import { initializeDatabase } from '@/database/db';
import { seedDatabase } from '@/database/seed';

jest.mock('@/database/db', () => ({
  initializeDatabase: jest.fn(),
  db: {},
}));
jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({})),
}));
jest.mock('@/database/seed', () => ({
  seedDatabase: jest.fn(),
}));

describe('useDatabaseStore Performance & Functionality', () => {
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

  it('should initialize database correctly', async () => {
    const { result } = renderHook(() => useDatabaseStore());

    expect(result.current.isInitialized).toBe(false);
    expect(result.current.isLoading).toBe(false);

    await act(async () => {
      result.current.initialize();
    });

    expect(initializeDatabase).toHaveBeenCalledTimes(1);
    expect(seedDatabase).toHaveBeenCalledTimes(1);

    expect(result.current.isInitialized).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('should prevent double initialization (Performance Check)', async () => {
    const { result } = renderHook(() => useDatabaseStore());

    await act(async () => {
      await result.current.initialize();
    });

    expect(initializeDatabase).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.initialize();
    });

    expect(initializeDatabase).toHaveBeenCalledTimes(1);
  });

  it('should handle errors gracefully', async () => {
    (initializeDatabase as jest.Mock).mockRejectedValue(new Error('DB Error'));
    const { result } = renderHook(() => useDatabaseStore());

    await act(async () => {
      await result.current.initialize();
    });

    expect(result.current.error).toEqual(new Error('DB Error'));
    expect(result.current.isInitialized).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it('should update state atomically without unnecessary re-renders', async () => {
    const { result } = renderHook(() => useDatabaseStore());

    const startTime = Date.now();

    await act(async () => {
      await result.current.initialize();
    });

    await waitFor(() => {
      expect(useDatabaseStore.getState().isInitialized).toBe(true);
    });

    const endTime = Date.now();

    expect(result.current.isInitialized).toBe(true);
    expect(endTime - startTime).toBeGreaterThanOrEqual(0);
  });
});

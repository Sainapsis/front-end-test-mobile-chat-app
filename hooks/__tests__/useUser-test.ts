import { renderHook } from '@testing-library/react-native';
import { useUser, useDatabase, useUserStore } from '@/hooks';

jest.mock('@/hooks/stores/useUserStore');
jest.mock('@/hooks/useDatabase');
jest.mock('@/database/db', () => ({
  db: {},
}));
jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(),
}));

describe('useUser Hook Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should NOT fetch users if database is not initialized', () => {

    const mockFetchUsers = jest.fn();
    (useUserStore as unknown as jest.Mock).mockReturnValue({
      users: [],
      currentUser: null,
      loading: true,
      fetchUsers: mockFetchUsers,
    });

    (useDatabase as jest.Mock).mockReturnValue({
      isInitialized: false,
    });

    renderHook(() => useUser());

    expect(mockFetchUsers).not.toHaveBeenCalled();
  });

  it('should fetch users if database IS initialized', () => {

    const mockFetchUsers = jest.fn();
    (useUserStore as unknown as jest.Mock).mockReturnValue({
      users: [],
      currentUser: null,
      loading: true,
      fetchUsers: mockFetchUsers,
    });

    (useDatabase as jest.Mock).mockReturnValue({
      isInitialized: true,
    });

    renderHook(() => useUser());

    expect(mockFetchUsers).toHaveBeenCalledTimes(1);
  });
});

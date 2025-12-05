// -------- AI PARTIALLY MADE, CAN BE IMPROVED!!------------

/* eslint-disable import/first */
// 1. Mock the module that exports the useUserDb function
// This prevents the real useUserDb hook from running and trying to access the database.
const mockedLogin = jest.fn();
const mockedLogout = jest.fn();

jest.mock('@/hooks/db', () => ({
    useUserDb: jest.fn(() => ({
        users: [],
        login: mockedLogin,
        logout: mockedLogout,
        loading: false,
    })),
}));

// 2. Mock the expo-sqlite dependency (Crucial to prevent previous errors)
jest.mock('expo-sqlite', () => ({
    openDatabase: jest.fn(() => ({
        transaction: jest.fn((callback) => callback({
            executeSql: jest.fn((sql, params, resolve) => resolve({ rows: { _array: [] } }))
        }))
    })),
}));


import React from 'react';
import { renderHook } from '@testing-library/react';
import { useUsersServer } from '../hooks/useUsersServer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; 

// 3. Define the React Query Test Wrapper
const createTestWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false, // Disable retries for fast testing
            },
        },
    });

    return function TestWrapper({ children }: { children: React.ReactNode }) {
        return (
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        );
    };
};

describe('useUsersServer', () => {
  const Wrapper = createTestWrapper();
  
  it('should load the hook without crashing and return expected properties', () => {
    const { result } = renderHook(() => useUsersServer(), { wrapper: Wrapper });
    
    expect(result.current.users).toBeDefined();
    expect(result.current.onLogin).toBeDefined();
    expect(result.current.onLogout).toBeDefined();
    expect(result.current.loading).toBeDefined();
  });

  // Test 1: Verifies the initial state returned by the hook
  it('should return initial state derived from mocked hooks', () => {
    // ARRANGE
    const { result } = renderHook(() => useUsersServer(), { wrapper: Wrapper });
    
    // ASSERT
    // We expect the initial state to match the mocks defined for useUserDb
    expect(result.current.loading).toBe(false); // Mocked return for useUserDb
    expect(result.current.users).toEqual([]);   // Mocked return for useUserDb
  });

  // Test 2: Checks if the onLogout function correctly calls its dependencies
  it('should call the mocked logout function when onLogout is executed', () => {
    // ARRANGE: Get a reference to the mocked logout function from useUserDb
    const mockUseUserDb = jest.requireMock('@/hooks/db');
    const mockedLogout = mockUseUserDb.useUserDb().logout;
    
    // RENDER HOOK
    const { result } = renderHook(() => useUsersServer(), { wrapper: Wrapper });
    
    // ACT
    // Execute the onLogout function returned by useUsersServer
    result.current.onLogout();
    
    // ASSERT
    // Check if the underlying dependency (mocked logout from useUserDb) was called
    expect(mockedLogout).toHaveBeenCalledTimes(1);
    
  });
});
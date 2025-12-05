import React from 'react';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; 

import { useChatsServer } from '@/features/chat/hooks/useChatsServer';

// --- MOCK DEFINITIONS ---

// 1. Mock the useUserStore (Zustand)
// We need to mock the current user ID it returns for useChats to function.
const MOCK_CURRENT_USER_ID = 'test-user-id-123';
const MOCK_CURRENT_USER = { id: MOCK_CURRENT_USER_ID, username: 'TestUser' };

jest.mock('@/features/users/hooks/useUserStore', () => ({
    useUserStore: () => MOCK_CURRENT_USER, 
}));

// 2. Mock the useChatDb hook
// This hook is called inside useChats to fetch data (createChatDb and getChats).
// Since the structure of useChats is complex (it calls useChatDb to get a query 
// function which then calls the database), we mock the database layer itself.

// We will mock the functions that the useChatDb hook provides:
const mockedCreateChatsDb = jest.fn().mockResolvedValue({ id: 'new-chat-123' });

jest.mock('@/hooks/db', () => ({
    // Mocks the named export useChatDb that is imported on line 6 of useChats
    useChatsDb: jest.fn(() => ({
        createChatDb: mockedCreateChatsDb,
    })),
}));


// 3. Mock the expo-sqlite/Drizzle dependency (Standard fix)
jest.mock('expo-sqlite', () => ({
    openDatabase: jest.fn(() => ({
        transaction: jest.fn((callback) => callback({
            executeSql: jest.fn((sql, params, resolve) => resolve({ rows: { _array: [] } }))
        }))
    })),
}));


// 4. Define the React Query Test Wrapper
const createTestWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                staleTime: Infinity, 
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

// --- TEST SUITE ---

describe('useChats', () => {
    const Wrapper = createTestWrapper();
    const PAGE_SIZE = 30;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Test 1: Initial hook load and structure check
    it('should initialize and return expected query and helper functions', () => {
        // ACT
        const { result } = renderHook(
            () => useChatsServer(PAGE_SIZE),
            { wrapper: Wrapper }
        );

        // ASSERT
        // Check for core properties returned by the hook
        expect(result.current.chats).toEqual([]);
        expect(result.current.createChat).toBeInstanceOf(Function);
        expect(result.current.getChatById).toBeInstanceOf(Function);
    });
    
    // Test 2: createChat functionality check
    it('should call the underlying createChatDb function and return the created chat', async () => {
        // ARRANGE
        const MOCK_PARTICIPANTS = ['user-a', 'user-b'];
        const MOCK_CREATED_CHAT = { id: 'new-chat-123' } as any; // Cast as any for IChat
        
        // Set up the mock to return the created chat object
        mockedCreateChatsDb.mockResolvedValue(MOCK_CREATED_CHAT); 
        
        const { result } = renderHook(
            () => useChatsServer(PAGE_SIZE),
            { wrapper: Wrapper }
        );
        
        // ACT
        const newChat = await result.current.createChat(MOCK_PARTICIPANTS);
        
        // Verify the hook returns the created chat object
        expect(newChat).toEqual(MOCK_CREATED_CHAT);

    });
});
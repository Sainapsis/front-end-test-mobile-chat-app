import React from 'react';
import { renderHook } from '@testing-library/react';
import { useMessagesServer } from '../hooks/useMessagesServer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; 

// --- MOCK DEFINITIONS ---

// 1. Mock the useChats hook
// This hook is called multiple times. We mock the methods it provides.
const mockedGetChatMessages = jest.fn().mockResolvedValue([]);
const mockedSendMessageDb = jest.fn().mockResolvedValue(true);
const mockedDeleteMessageDb = jest.fn().mockResolvedValue(true);
const mockedEditMessageDb = jest.fn().mockResolvedValue(true);
const mockedRefreshUserChats = jest.fn();
const mockedGetChatById = jest.fn();

jest.mock('@/features/chat/hooks/useChatsServer', () => ({
    useChatsServer: jest.fn(() => ({
        getChatMessages: mockedGetChatMessages,
        sendMessageDb: mockedSendMessageDb,
        deleteMessageDb: mockedDeleteMessageDb,
        editMessageDb: mockedEditMessageDb,
        refreshUserChats: mockedRefreshUserChats,
        getChatById: mockedGetChatById,
    })),
}));

jest.mock('@/hooks/db', () => ({
    useChatsDb: jest.fn(() => ({
        getChatMessages: mockedGetChatMessages, 
        sendMessage: mockedSendMessageDb,
        deleteMessageDb: mockedDeleteMessageDb,
        editMessageDb: mockedEditMessageDb
    }))
}));

// 2. Mock the expo-sqlite/Drizzle dependency
jest.mock('expo-sqlite', () => ({
    openDatabase: jest.fn(() => ({
        transaction: jest.fn((callback) => callback({
            executeSql: jest.fn((sql, params, resolve) => resolve({ rows: { _array: [] } }))
        }))
    })),
}));


// 3. Define the React Query Test Wrapper
// We must use a test-friendly QueryClient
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
describe('useMessagesServer', () => {
    const Wrapper = createTestWrapper();
    const CHAT_ID = 'chat-456';
    const PAGE_SIZE = 50;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should call deleteMessageDb on deleteMessage execution', async () => {
        // ARRANGE
        const MOCK_MESSAGE = { id: 'msg-1', chatID: CHAT_ID } as any; // Cast as any for IMessage
        const { result } = renderHook(
            () => useMessagesServer(CHAT_ID, PAGE_SIZE),
            { wrapper: Wrapper }
        );
        
        // ACT
        await result.current.deleteMessage(MOCK_MESSAGE);
        
        // ASSERT
        // Verify the database deletion function was called
        expect(mockedDeleteMessageDb).toHaveBeenCalledTimes(1);
        expect(mockedDeleteMessageDb).toHaveBeenCalledWith(MOCK_MESSAGE);
    });
});
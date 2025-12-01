import { act } from 'react-test-renderer';
import { useChatsStore } from '@/hooks';
import { ChatService } from '@/services';
import { MessageStatus, MessageType } from '@/constants/AppConstants';

jest.mock('@/services', () => ({
  ChatService: {
    deleteMessage: jest.fn(),
    getUserChats: jest.fn(),
  },
  UserService: {},
}));

jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({})),
}));

const mockChatId = 'chat-1';
const mockUser1 = 'user-1';
const mockUser2 = 'user-2';

const mockMessages = [
  {
    id: 'msg-2',
    chatId: mockChatId,
    senderId: mockUser1,
    text: 'Latest message',
    timestamp: 1000,
    status: MessageStatus.SENT,
    type: MessageType.TEXT,
    isDeleted: false,
  },
  {
    id: 'msg-1',
    chatId: mockChatId,
    senderId: mockUser2,
    text: 'Older message',
    timestamp: 500,
    status: MessageStatus.READ,
    type: MessageType.TEXT,
    isDeleted: false,
  },
];

const mockChat = {
  id: mockChatId,
  participants: [mockUser1, mockUser2],
  messages: mockMessages,
  lastMessage: mockMessages[0],
};

describe('useChatsStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useChatsStore.setState({
      chats: [mockChat],
      loading: false,
    });
  });

  it('should update lastMessage when the latest message is deleted', async () => {
    (ChatService.deleteMessage as jest.Mock).mockResolvedValue(undefined);

    const { deleteMessage } = useChatsStore.getState();

    await act(async () => {
      await deleteMessage(mockChatId, 'msg-2');
    });

    const state = useChatsStore.getState();
    const updatedChat = state.chats.find((c) => c.id === mockChatId);

    expect(updatedChat).toBeDefined();
    expect(updatedChat?.messages[0].isDeleted).toBe(true);

    expect(updatedChat?.lastMessage).toBeDefined();
    expect(updatedChat?.lastMessage?.id).toBe('msg-1');
    expect(updatedChat?.lastMessage?.text).toBe('Older message');
  });

  it('should set lastMessage to undefined when all messages are deleted', async () => {
    (ChatService.deleteMessage as jest.Mock).mockResolvedValue(undefined);

    const { deleteMessage } = useChatsStore.getState();

    await act(async () => {
      await deleteMessage(mockChatId, 'msg-2');
    });
    await act(async () => {
      await deleteMessage(mockChatId, 'msg-1');
    });

    const state = useChatsStore.getState();
    const updatedChat = state.chats.find((c) => c.id === mockChatId);

    expect(updatedChat?.messages.every(m => m.isDeleted)).toBe(true);
    expect(updatedChat?.lastMessage).toBeUndefined();
  });
});

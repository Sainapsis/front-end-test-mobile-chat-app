import React from 'react';
import renderer from 'react-test-renderer';
import ChatListItem from '../ChatListItem/ChatListItem';
import { User, Chat } from '@/models';
import { MessageStatus, MessageType, UserStatus } from '@/constants/AppConstants';

jest.mock('@/hooks', () => ({
  useColorScheme: () => 'light',
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock('../Avatar', () => 'Avatar');
jest.mock('../ThemedText', () => 'ThemedText');

describe('ChatListItem', () => {
  const mockUsers: User[] = [
    { id: '1', name: 'User 1', avatar: 'avatar1', status: UserStatus.ONLINE },
    { id: '2', name: 'User 2', avatar: 'avatar2', status: UserStatus.OFFLINE },
  ];

  const mockChat: Chat = {
    id: 'chat-1',
    participants: ['1', '2'],
    messages: [],
    lastMessage: {
      id: 'msg-1',
      senderId: '2',
      text: 'Hello',
      timestamp: 1732978800000,
      status: MessageStatus.SENT,
      type: MessageType.TEXT,
    },
  };

  it('renders correctly', () => {
    const tree = renderer.create(
      <ChatListItem chat={mockChat} currentUserId="1" users={mockUsers} />
    ).toJSON();
    expect(tree).toMatchSnapshot();
  });
});

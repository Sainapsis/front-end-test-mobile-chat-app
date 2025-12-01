import React from 'react';
import renderer from 'react-test-renderer';
import MessageBubble from '../MessageBubble';
import { Message } from '@/models';
import { MessageStatus, MessageType } from '@/constants/AppConstants';

jest.mock('@/hooks', () => ({
  useColorScheme: () => 'light',
  useThemeColor: () => '#11181C',
}));

jest.mock('@/components/ui/IconSymbol', () => ({
  IconSymbol: 'IconSymbol',
}));

describe('MessageBubble Optimization', () => {
  const mockMessage: Message = {
    id: '1',
    text: 'Hello world',
    senderId: 'user1',
    timestamp: 1600000000000,
    status: MessageStatus.SENT,
    type: MessageType.TEXT,
  };

  it('renders correctly and matches snapshot', () => {
    const tree = renderer.create(
      <MessageBubble message={mockMessage} isCurrentUser={true} />
    ).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('renders other user message correctly', () => {
    const tree = renderer.create(
      <MessageBubble message={mockMessage} isCurrentUser={false} />
    ).toJSON();
    expect(tree).toMatchSnapshot();
  });
});

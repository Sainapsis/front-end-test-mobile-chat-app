import React from 'react';
import { FlatList } from 'react-native';
import renderer from 'react-test-renderer';
import { MessageBubble } from '../MessageBubble';
import { Message } from '@/hooks/useChats';

// Mock useColorScheme
jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => 'light',
}));

// Mock IconSymbol
jest.mock('@/components/ui/IconSymbol', () => ({
  IconSymbol: 'IconSymbol',
}));

describe('MessageBubble Optimization', () => {
  const mockMessage: Message = {
    id: '1',
    text: 'Hello world',
    senderId: 'user1',
    timestamp: 1630000000000,
    status: 'sent',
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

// We cannot easily test FlatList virtualization props with unit tests effectively
// without mounting the full screen, but we can verify the component structure if we had the screen test.
// For now, we focus on the bubble component which was optimized.

import React from 'react';
import renderer from 'react-test-renderer';
import ChatRoomScreen from '../ChatRoom';

jest.mock('@react-navigation/bottom-tabs', () => ({
  useBottomTabBarHeight: () => 0,
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({})),
}));

const mockUseRouter = {
  back: jest.fn(),
  push: jest.fn(),
};

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ chatId: 'chat-1' }),
  useRouter: () => mockUseRouter,
  Stack: {
    Screen: () => null,
  },
}));

const mockSendMessage = jest.fn();
const mockLoadMoreMessages = jest.fn();
const mockMarkAsRead = jest.fn();
const mockDeleteMessage = jest.fn();
const mockEditMessage = jest.fn();

let mockChats = [
  {
    id: 'chat-1',
    participants: ['user-1', 'user-2'],
    messages: [],
  },
];

jest.mock('@/hooks/useUser', () => ({
  useUser: () => ({
    currentUser: { id: 'user-1', name: 'Me' },
    users: [
      { id: 'user-1', name: 'Me' },
      { id: 'user-2', name: 'Other' },
    ],
  }),
}));

jest.mock('@/hooks/useChats', () => ({
  useChats: () => ({
    chats: mockChats,
    sendMessage: mockSendMessage,
    loadMoreMessages: mockLoadMoreMessages,
    markAsRead: mockMarkAsRead,
    deleteMessage: mockDeleteMessage,
    editMessage: mockEditMessage,
    Message: {},
  }),
}));

jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => 'light',
}));


jest.mock('@/components', () => {
  const React = require('react');

  const View = (props: any) => React.createElement('View', props, props.children);
  const Text = (props: any) => React.createElement('Text', props, props.children);
  return {
    Avatar: () => 'Avatar',
    MessageBubble: () => 'MessageBubble',
    MessageContextMenu: () => 'MessageContextMenu',
    ThemedText: ({ children, style }: any) => <Text style={style}>{children}</Text>,
    ThemedView: ({ children, style }: any) => <View style={style}>{children}</View>,
    IconSymbol: () => 'IconSymbol',
    ChatInput: () => 'ChatInput',
  };
});


jest.mock('expo-image-picker', () => ({}));
jest.mock('expo-file-system', () => ({}));
jest.mock('expo-image-manipulator', () => ({}));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));


jest.mock('react-native', () => {
  const React = require('react');
  const View = (props: any) => React.createElement('View', props, props.children);
  const Text = (props: any) => React.createElement('Text', props, props.children);
  return {
    View,
    Text,
    StyleSheet: {
      create: (obj: any) => obj,
      hairlineWidth: 1,
    },
    FlatList: (props: any) => React.createElement('View', { ...props, testID: 'flat-list' }, props.children),
    Pressable: (props: any) => React.createElement('Pressable', props, props.children),
    KeyboardAvoidingView: ({ children }: any) => React.createElement('View', {}, children),
    Platform: {
      OS: 'ios',
      select: (obj: any) => obj.ios || obj.default,
    },
    ActivityIndicator: () => React.createElement('ActivityIndicator'),
    Alert: { alert: jest.fn() },
  };
});

describe('ChatRoomScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockChats[0].messages = [];
  });

  it('renders FlatList with inverted prop', () => {
    const component = renderer.create(<ChatRoomScreen />);
    const root = component.root;

    const flatList = root.findByProps({ testID: 'flat-list' });

    expect(flatList.props.inverted).toBe(true);
  });

  it('ListEmptyComponent has inverted transform style', () => {
    const component = renderer.create(<ChatRoomScreen />);
    const root = component.root;

    const flatList = root.findByProps({ testID: 'flat-list' });
    const ListEmptyComponent = flatList.props.ListEmptyComponent;

    const emptyComponentRender = renderer.create(<ListEmptyComponent />);
    const emptyRoot = emptyComponentRender.root;

    const views = emptyRoot.findAllByType('View');

    const viewWithTransform = views.find(v => {
      const style = v.props.style;
      if (!style) return false;
      if (Array.isArray(style)) {
        return style.some(s => s && s.transform && s.transform.some((t: any) => t.scaleY === -1));
      }
      return style.transform && style.transform.some((t: any) => t.scaleY === -1);
    });

    expect(viewWithTransform).toBeDefined();
  });

  it('renders correct empty message text', () => {
    const component = renderer.create(<ChatRoomScreen />);
    const root = component.root;

    const flatList = root.findByProps({ testID: 'flat-list' });
    const ListEmptyComponent = flatList.props.ListEmptyComponent;

    const emptyComponentRender = renderer.create(<ListEmptyComponent />);
    const text = emptyComponentRender.root.findByType('Text');

    expect(text.props.children).toBe('No messages yet. Say hello!');
  });
});

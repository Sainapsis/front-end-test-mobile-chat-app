import React from 'react';
import renderer from 'react-test-renderer';
import ProfileScreen from '../profile';

jest.mock('@react-navigation/bottom-tabs', () => ({
  useBottomTabBarHeight: () => 0,
}));

jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({})),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@/hooks/useUser', () => ({
  useUser: () => ({
    currentUser: {
      id: 'user-123',
      name: 'Test User',
      status: 'online',
    },
    logout: jest.fn(),
  }),
}));

jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: () => 'light',
}));

jest.mock('@/components', () => ({
  Avatar: 'Avatar',
  ThemedText: 'ThemedText',
  ThemedView: 'ThemedView',
  IconSymbol: 'IconSymbol',
}));

jest.mock('react-native-safe-area-context', () => {
  return {
    SafeAreaView: ({ children, style }: any) => <div style={style}>{children}</div>,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('react-native', () => {
  return {
    StyleSheet: {
      create: (obj: any) => obj,
      hairlineWidth: 1,
    },
    Pressable: 'Pressable',
    SafeAreaView: 'SafeAreaView',
    ScrollView: 'ScrollView',
    View: 'View',
    Alert: { alert: jest.fn() },
    Animated: {
      Value: jest.fn(() => ({
        setValue: jest.fn(),
        interpolate: jest.fn(),
      })),
      timing: jest.fn(() => ({ start: jest.fn() })),
      spring: jest.fn(() => ({ start: jest.fn() })),
      parallel: jest.fn(() => ({ start: jest.fn() })),
      View: 'Animated.View',
    },
    Platform: {
      select: (obj: any) => obj.default || obj.ios,
    },
  };
});

describe('ProfileScreen', () => {
  it('renders correctly', () => {
    const tree = renderer.create(<ProfileScreen />).toJSON();
    expect(tree).toMatchSnapshot();
  });
});

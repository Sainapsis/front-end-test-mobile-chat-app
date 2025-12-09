// Libs
import {Tabs} from 'expo-router';
import React from 'react';
import {Platform} from 'react-native';

// Components
import {HapticTab} from '@/components/HapticTab';
import {IconSymbol} from '@/components/ui/IconSymbol/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';

// Hooks
import {useUIStore} from '@/context/UI/hooks/useUIStore';

// Enums and constants
import {Themes} from '@/context/UI/enums/Themes';
import {CustomColors} from '@/constants/CustomColors';

export default function TabLayout() {
  const currentTheme = useUIStore((state) => state.currentTheme);
  const isDarkMode = currentTheme === Themes.DARK;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDarkMode
          ? CustomColors.dark.tabBarActiveColor
          : CustomColors.light.tabBarActiveColor,
        tabBarInactiveTintColor: isDarkMode
          ? CustomColors.dark.tabBarInactiveColor
          : CustomColors.light.tabBarInactiveColor,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Chats',
          tabBarIcon: ({color}) => <IconSymbol size={28} name="message.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({color}) => <IconSymbol size={28} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}

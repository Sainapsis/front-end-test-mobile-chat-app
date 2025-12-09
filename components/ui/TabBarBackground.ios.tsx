// Libs
import {BlurView} from 'expo-blur';
import {StyleSheet} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';

// Hooks
import {useUIStore} from '@/context/UI/hooks/useUIStore';

export default function BlurTabBarBackground() {
  const currentThemeStyles = useUIStore((state) => state.currentThemeStyles);

  return (
    <BlurView
      // System chrome material automatically adapts to the system's theme
      // and matches the native tab bar appearance on iOS.
      tint="systemChromeMaterial"
      intensity={100}
      style={[StyleSheet.absoluteFill, currentThemeStyles.tabBar]}
    />
  );
}

export function useBottomTabOverflow() {
  const tabHeight = useBottomTabBarHeight();
  const {bottom} = useSafeAreaInsets();
  return tabHeight - bottom;
}

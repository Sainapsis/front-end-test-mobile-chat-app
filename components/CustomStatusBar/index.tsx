// Libs
import {StatusBar} from 'expo-status-bar';

// Enums
import {Themes} from '@/context/UI/enums/Themes';

// Hooks
import {useUIStore} from '@/context/UI/hooks/useUIStore';

export default function CustomStatusBar() {
  const isDarkMode = useUIStore((state) => state.isDarkMode);

  // The status bar should be always highlighting
  // the indicators with the contrary of the theme.
  return <StatusBar style={isDarkMode ? Themes.LIGHT : Themes.DARK} />;
}

// Libs
import {View, type ViewProps} from 'react-native';

// Hooks
import {useUIStore} from '@/context/UI/hooks/useUIStore';

export default function ThemedView({style, ...props}: ViewProps) {
  const currentThemeStyles = useUIStore((state) => state.currentThemeStyles);

  return <View style={[style, currentThemeStyles.view]} {...props} />;
}

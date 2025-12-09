import {useUIStore} from '@/context/UI/hooks/useUIStore';
import {SymbolView, SymbolViewProps, SymbolWeight} from 'expo-symbols';
import {StyleProp, ViewStyle} from 'react-native';

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = 'regular',
}: {
  name: SymbolViewProps['name'];
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  const currentThemeStyles = useUIStore((state) => state.currentThemeStyles);
  return (
    <SymbolView
      weight={weight}
      tintColor={color ?? currentThemeStyles.icon.color}
      resizeMode="scaleAspectFit"
      name={name}
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    />
  );
}

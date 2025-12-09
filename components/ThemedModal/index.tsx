import {useUIStore} from '@/context/UI/hooks/useUIStore';
import {Modal, ModalProps} from 'react-native';

export default function ThemedModal({style, ...props}: ModalProps) {
  const currentThemeStyles = useUIStore((state) => state.currentThemeStyles);

  return <Modal style={[style, currentThemeStyles.modal]} {...props} />;
}

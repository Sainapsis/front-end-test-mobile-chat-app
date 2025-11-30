import React from 'react';
import { Modal, StyleSheet, Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MessageContextMenuProps } from './models';
import { styles } from './styles';
import ThemedText from '../ThemedText';
import { IconSymbol } from '../ui/IconSymbol';

function MessageContextMenu({
  visible,
  position,
  onEdit,
  onDelete,
  onClose,
  canEdit = true,
}: MessageContextMenuProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  if (!visible) return null;

  const MENU_WIDTH = 180;
  const ITEM_HEIGHT = 48;
  const MENU_HEIGHT = (canEdit ? ITEM_HEIGHT : 0) + ITEM_HEIGHT;
  const PADDING = 16;

  // Calculate position to keep menu on screen
  let left = position.x;
  let top = position.y;

  // Adjust horizontal position
  if (left + MENU_WIDTH + PADDING > screenWidth) {
    left = screenWidth - MENU_WIDTH - PADDING;
  }
  if (left < PADDING) {
    left = PADDING;
  }

  // Adjust vertical position
  // Prefer showing below the touch point, but if not enough space, show above
  if (top + MENU_HEIGHT + PADDING > screenHeight) {
    top = top - MENU_HEIGHT;
  }

  const backgroundColor = isDark ? '#2A2C33' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#000000';
  const separatorColor = isDark ? '#3A3C45' : '#F0F0F0';

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={StyleSheet.absoluteFill}
        >
          <View style={styles.backdrop} />
        </Animated.View>
      </Pressable>

      <Animated.View
        entering={ZoomIn.duration(200)}
        exiting={ZoomOut.duration(200)}
        style={[
          styles.menuContainer,
          {
            top,
            left,
            width: MENU_WIDTH,
            backgroundColor,
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          },
        ]}
      >
        {canEdit && (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.menuItem,
                pressed && { backgroundColor: isDark ? '#3A3C45' : '#F5F5F5' }
              ]}
              onPress={() => {
                onClose();
                onEdit?.();
              }}
            >
              <ThemedText style={{ color: textColor }}>Editar</ThemedText>
              <IconSymbol name="pencil" size={20} color={textColor} />
            </Pressable>
            <View style={[styles.separator, { backgroundColor: separatorColor }]} />
          </>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.menuItem,
            pressed && { backgroundColor: isDark ? '#3A3C45' : '#F5F5F5' }
          ]}
          onPress={() => {
            onClose();
            onDelete?.();
          }}
        >
          <ThemedText style={{ color: '#FF3B30' }}>Eliminar</ThemedText>
          <IconSymbol name="trash" size={20} color="#FF3B30" />
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

export default MessageContextMenu;
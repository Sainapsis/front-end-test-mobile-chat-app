import React, { memo, useMemo, useCallback } from 'react';
import { Modal, StyleSheet, Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MessageContextMenuProps } from './models';
import { styles } from './styles';
import ThemedText from '../ThemedText';
import { IconSymbol } from '../ui/IconSymbol';

const MENU_WIDTH = 180;
const ITEM_HEIGHT = 48;
const PADDING = 16;
const ANIMATION_DURATION = 200;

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

  const menuPosition = useMemo(() => {
    if (!visible) return { top: 0, left: 0 };

    const menuHeight = (canEdit ? ITEM_HEIGHT : 0) + ITEM_HEIGHT;

    let left = position.x;
    let top = position.y;

    if (left + MENU_WIDTH + PADDING > screenWidth) {
      left = screenWidth - MENU_WIDTH - PADDING;
    }
    if (left < PADDING) {
      left = PADDING;
    }

    if (top + menuHeight + PADDING > screenHeight) {
      top = top - menuHeight;
    }

    return { top, left };
  }, [visible, position.x, position.y, screenWidth, screenHeight, canEdit]);

  const handleEdit = useCallback(() => {
    onClose();
    onEdit?.();
  }, [onClose, onEdit]);

  const handleDelete = useCallback(() => {
    onClose();
    onDelete?.();
  }, [onClose, onDelete]);

  if (!visible) return null;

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
          entering={FadeIn.duration(ANIMATION_DURATION)}
          exiting={FadeOut.duration(ANIMATION_DURATION)}
          style={StyleSheet.absoluteFill}
        >
          <View style={styles.backdrop} />
        </Animated.View>
      </Pressable>

      <Animated.View
        entering={ZoomIn.duration(ANIMATION_DURATION)}
        exiting={ZoomOut.duration(ANIMATION_DURATION)}
        style={[
          styles.menuContainer,
          {
            top: menuPosition.top,
            left: menuPosition.left,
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
              onPress={handleEdit}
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
          onPress={handleDelete}
        >
          <ThemedText style={{ color: '#FF3B30' }}>Eliminar</ThemedText>
          <IconSymbol name="trash" size={20} color="#FF3B30" />
        </Pressable>
      </Animated.View>
    </Modal>
  );
}

export default memo(MessageContextMenu);
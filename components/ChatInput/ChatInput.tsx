import React, { useState, useEffect, memo } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import { ChatInputProps } from './models';
import { styles } from './styles';
import { IconSymbol } from '../ui/IconSymbol';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

function ChatInput({
  onSend,
  onImagePick,
  initialText = '',
  isEditing,
  onCancelEdit
}: ChatInputProps) {
  const [text, setText] = useState(initialText);
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  };

  const inputBackgroundColor = colorScheme === 'dark' ? '#2C2C2E' : '#F9F9F9';
  const inputBorderColor = colorScheme === 'dark' ? '#3A3A3C' : '#E1E1E1';
  const placeholderTextColor = '#8E8E93';

  return (
    <View style={[styles.inputContainer, { borderTopColor: inputBorderColor }]}>
      {isEditing ? (
        <Pressable
          style={styles.attachButton}
          onPress={onCancelEdit}
        >
          <IconSymbol name="xmark.circle.fill" size={30} color="#FF3B30" />
        </Pressable>
      ) : (
        <Pressable
          style={styles.attachButton}
          onPress={onImagePick}
        >
          <IconSymbol name="plus" size={30} color="#007AFF" />
        </Pressable>
      )}
      <TextInput
        style={[styles.input, {
          backgroundColor: inputBackgroundColor,
          borderColor: inputBorderColor,
          color: themeColors.text
        }]}
        value={text}
        onChangeText={setText}
        placeholder={isEditing ? "Edit message..." : "Type a message..."}
        placeholderTextColor={placeholderTextColor}
        multiline
      />
      <Pressable
        style={[styles.sendButton, !text.trim() && styles.disabledButton]}
        onPress={handleSend}
        disabled={!text.trim()}
      >
        <IconSymbol name="arrow.up.circle.fill" size={32} color="#007AFF" />
      </Pressable>
    </View>
  );
}

export default memo(ChatInput);

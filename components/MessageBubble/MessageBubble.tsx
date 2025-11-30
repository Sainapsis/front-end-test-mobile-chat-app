import React, { memo } from 'react';
import { View, Pressable, GestureResponderEvent } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MessageBubbleProps } from './models';
import ImageMessageBubble from '../ImageMessageBubble';
import { styles } from './styles';
import ThemedText from '../ThemedText';
import { IconSymbol } from '../ui/IconSymbol';

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const MessageBubble = memo(function MessageBubble({
  message,
  isCurrentUser,
  onLongPress
}: MessageBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleLongPress = (event: GestureResponderEvent) => {
    if (!isCurrentUser || message.isDeleted) return;
    const { pageX, pageY } = event.nativeEvent;
    onLongPress?.(message, { x: pageX, y: pageY });
  };

  return (
    <Pressable
      onLongPress={handleLongPress}
      delayLongPress={500}
      style={[
        styles.container,
        isCurrentUser ? styles.selfContainer : styles.otherContainer
      ]}
    >
      <View style={[
        styles.bubble,
        isCurrentUser
          ? [styles.selfBubble, { backgroundColor: isDark ? '#235A4A' : '#DCF8C6' }]
          : [styles.otherBubble, { backgroundColor: isDark ? '#2A2C33' : '#FFFFFF' }]
      ]}>
        {message.isDeleted ? (
          <ThemedText style={[styles.messageText, styles.deletedText]}>
            🚫 Este mensaje fue eliminado
          </ThemedText>
        ) : message.type === 'image' ? (
          <ImageMessageBubble message={message} isCurrentUser={isCurrentUser} />
        ) : (
          <ThemedText style={[
            styles.messageText,
            isCurrentUser && !isDark && styles.selfMessageText
          ]}>
            {message.text}
            {message.isEdited && (
              <ThemedText style={styles.editedText}> (editado)</ThemedText>
            )}
          </ThemedText>
        )}
        <View style={styles.timeContainer}>
          <ThemedText style={styles.timeText}>
            {formatTime(message.timestamp)}
          </ThemedText>
          {isCurrentUser && (
            <View style={styles.messageStatus}>
              <IconSymbol
                name={message.status === 'read' ? 'checkmark.circle.fill' : 'checkmark'}
                size={14}
                color={message.status === 'read' ? '#34B7F1' : (isDark ? '#AAAAAA' : '#555555')}
              />
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
});

export default MessageBubble;

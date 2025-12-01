import React, { memo, useMemo, useCallback } from 'react';
import { View, Pressable, GestureResponderEvent } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MessageBubbleProps } from './models';
import ImageMessageBubble from '../ImageMessageBubble';
import { styles } from './styles';
import ThemedText from '../ThemedText';
import { IconSymbol } from '../ui/IconSymbol';
import { MessageStatus, MessageType } from '@/constants/AppConstants';

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

function MessageBubble({
  message,
  isCurrentUser,
  onLongPress
}: MessageBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleLongPress = useCallback((event: GestureResponderEvent) => {
    if (!isCurrentUser || message.isDeleted) return;
    const { pageX, pageY } = event.nativeEvent;
    onLongPress?.(message, { x: pageX, y: pageY });
  }, [isCurrentUser, message, onLongPress]);

  const bubbleStyle = useMemo(() => [
    styles.bubble,
    isCurrentUser
      ? [styles.selfBubble, { backgroundColor: isDark ? '#235A4A' : '#DCF8C6' }]
      : [styles.otherBubble, { backgroundColor: isDark ? '#2A2C33' : '#FFFFFF' }]
  ], [isCurrentUser, isDark]);

  const containerStyle = useMemo(() => [
    styles.container,
    isCurrentUser ? styles.selfContainer : styles.otherContainer
  ], [isCurrentUser]);

  const textStyle = useMemo(() => [
    styles.messageText,
    isCurrentUser && !isDark && styles.selfMessageText
  ], [isCurrentUser, isDark]);

  return (
    <Pressable
      onLongPress={handleLongPress}
      delayLongPress={500}
      style={containerStyle}
    >
      <View style={bubbleStyle}>
        {message.isDeleted ? (
          <ThemedText style={[styles.messageText, styles.deletedText]}>
            🚫 Este mensaje fue eliminado
          </ThemedText>
        ) : message.type === MessageType.IMAGE ? (
          <ImageMessageBubble message={message} isCurrentUser={isCurrentUser} />
        ) : (
          <ThemedText style={textStyle}>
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
                name={message.status === MessageStatus.READ ? 'checkmark.circle.fill' : 'checkmark'}
                size={14}
                color={message.status === MessageStatus.READ ? '#34B7F1' : (isDark ? '#AAAAAA' : '#555555')}
              />
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const arePropsEqual = (prevProps: MessageBubbleProps, nextProps: MessageBubbleProps) => {
  const isMessageEqual =
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.text === nextProps.message.text &&
    prevProps.message.status === nextProps.message.status &&
    prevProps.message.isDeleted === nextProps.message.isDeleted &&
    prevProps.message.isEdited === nextProps.message.isEdited &&
    prevProps.message.timestamp === nextProps.message.timestamp;

  return (
    isMessageEqual &&
    prevProps.isCurrentUser === nextProps.isCurrentUser
  );
};

export default memo(MessageBubble, arePropsEqual);

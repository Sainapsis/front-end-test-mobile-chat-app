import React, { useMemo, memo } from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { User } from '@/models/User';
import { MessageStatus } from '@/constants/AppConstants';
import { ChatListItemProps } from './models';
import { styles } from './styles';
import Avatar from '../Avatar';
import ThemedText from '../ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';

const ChatListItem = ({ chat, currentUserId, users, onLongPress }: ChatListItemProps) => {
  const router = useRouter();
  const colorScheme = useColorScheme();

  const handleLongPress = (event: any) => {
    if (onLongPress) {
      const { pageX, pageY } = event.nativeEvent;
      onLongPress(chat.id, { x: pageX, y: pageY });
    }
  };

  const otherParticipants = useMemo(() => {
    return chat.participants
      .filter(id => id !== currentUserId)
      .map(id => users.find(user => user.id === id))
      .filter(Boolean) as User[];
  }, [chat.participants, currentUserId, users]);

  const chatName = useMemo(() => {
    if (otherParticipants.length === 0) {
      return 'No participants';
    } else if (otherParticipants.length === 1) {
      return otherParticipants[0].name;
    } else {
      return `${otherParticipants[0].name} & ${otherParticipants.length - 1} other${otherParticipants.length > 2 ? 's' : ''}`;
    }
  }, [otherParticipants]);

  const handlePress = () => {
    router.push({ pathname: "/ChatRoom", params: { chatId: chat.id } });
  };

  const timeString = useMemo(() => {
    if (!chat.lastMessage) return '';

    const date = new Date(chat.lastMessage.timestamp);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  }, [chat.lastMessage]);

  const isCurrentUserLastSender = chat.lastMessage?.senderId === currentUserId;

  const unreadCount = useMemo(() => {
    if (!chat.messages) return 0;
    return chat.messages.filter(
      m => m.senderId !== currentUserId && m.status !== MessageStatus.READ
    ).length;
  }, [chat.messages, currentUserId]);

  const cardStyle = {
    backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    shadowColor: colorScheme === 'dark' ? '#000' : '#888',
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        cardStyle,
        pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }
      ]}
      onPress={handlePress}
      onLongPress={handleLongPress}
      accessibilityRole="button"
      accessibilityLabel={`Chat with ${chatName}, ${unreadCount > 0 ? unreadCount + ' unread messages' : 'no new messages'}`}
      accessibilityHint="Double tap to open chat"
    >
      <Avatar
        user={otherParticipants[0]}
        size={56}
      />
      <View style={styles.contentContainer}>
        <View style={styles.topRow}>
          <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.name}>
            {chatName}
          </ThemedText>
          {timeString && (
            <ThemedText style={[styles.time, unreadCount > 0 && { color: '#FF3B30', fontWeight: '600' }]}>{timeString}</ThemedText>
          )}
        </View>
        <View style={styles.bottomRow}>
          {chat.lastMessage ? (
            <ThemedText
              numberOfLines={1}
              style={[
                styles.lastMessage,
                isCurrentUserLastSender && styles.currentUserMessage,
                unreadCount > 0 && { color: colorScheme === 'dark' ? '#DDD' : '#333', fontWeight: '500' }
              ]}
            >
              {isCurrentUserLastSender && 'You: '}{chat.lastMessage.text}
            </ThemedText>
          ) : (
            <ThemedText style={styles.lastMessage}>No messages yet</ThemedText>
          )}
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <ThemedText style={styles.unreadBadgeText}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </ThemedText>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

export default memo(ChatListItem);
import React, { useMemo } from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { User } from '@/models/User';
import { ChatListItemProps } from './models';
import { styles } from './styles';
import Avatar from '../Avatar';
import ThemedText from '../ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';

function ChatListItem({ chat, currentUserId, users }: ChatListItemProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();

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
      accessibilityRole="button"
      accessibilityLabel={`Chat with ${chatName}`}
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
            <ThemedText style={styles.time}>{timeString}</ThemedText>
          )}
        </View>
        <View style={styles.bottomRow}>
          {chat.lastMessage ? (
            <ThemedText
              numberOfLines={1}
              style={[
                styles.lastMessage,
                isCurrentUserLastSender && styles.currentUserMessage
              ]}
            >
              {isCurrentUserLastSender && 'You: '}{chat.lastMessage.text}
            </ThemedText>
          ) : (
            <ThemedText style={styles.lastMessage}>No messages yet</ThemedText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default ChatListItem;
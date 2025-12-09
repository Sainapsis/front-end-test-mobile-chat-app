// Libs
import React, {useMemo} from 'react';
import {useNavigation} from 'expo-router';
import {View, StyleSheet, Pressable} from 'react-native';

// Components
import {Avatar} from '../../../../components/Avatar';
import ThemedText from '@/components/ThemedText';

// Hooks
import {useUserStore} from '@/features/users/hooks/useUserStore';

// Interfaces
import {IChat} from '@/features/chat/interfaces/IChat';
import {IUser} from '@/features/users/interfaces/IUser';

export default function ChatListItem({chat}: {chat: IChat}) {
  const navigation = useNavigation<any>();

  const currentUser = useUserStore((state) => state.currentUser)!;
  const users = useUserStore((state) => state.users);

  const otherParticipants = useMemo(() => {
    return chat.participants
      .filter((id) => id !== currentUser.id)
      .map((id) => users.find((user) => user.id === id))
      .filter(Boolean) as IUser[];
  }, [chat.participants, currentUser.id, users]);

  const chatName = useMemo(() => {
    if (otherParticipants.length === 0) {
      return 'No participants';
    } else if (otherParticipants.length === 1) {
      return otherParticipants[0].name;
    } else {
      return `${otherParticipants[0].name} & ${otherParticipants.length - 1} other${otherParticipants.length > 2 ? 's' : ''}`;
    }
  }, [otherParticipants]);

  const handlePress = () => navigation.navigate('ChatRoom', {chatId: chat.id});

  const timeString = useMemo(() => {
    if (!chat.lastMessage) return '';

    const date = new Date(chat.lastMessage.timestamp);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return date.toLocaleDateString([], {weekday: 'short'});
    } else {
      return date.toLocaleDateString([], {month: 'short', day: 'numeric'});
    }
  }, [chat.lastMessage]);

  const isCurrentUserLastSender = chat.lastMessage?.senderId === currentUser.id;
  const lastMessageIsDeleted = chat.lastMessage?.isDeleted === 1;

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <Avatar user={otherParticipants[0]} size={50} />
      <View style={styles.contentContainer}>
        <View style={styles.topRow}>
          <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.name}>
            {chatName}
          </ThemedText>
          {timeString && <ThemedText style={styles.time}>{timeString}</ThemedText>}
        </View>
        <View style={styles.bottomRow}>
          {chat.lastMessage && (
            <ThemedText
              numberOfLines={1}
              style={[styles.lastMessage, isCurrentUserLastSender && styles.currentUserMessage]}
            >
              {isCurrentUserLastSender && 'You: '}
              {lastMessageIsDeleted ? 'Message deleted' : chat.lastMessage.text}
            </ThemedText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E1E1E1',
  },
  contentContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    color: '#8F8F8F',
  },
  lastMessage: {
    fontSize: 14,
    color: '#8F8F8F',
    flex: 1,
  },
  currentUserMessage: {
    fontStyle: 'italic',
  },
});

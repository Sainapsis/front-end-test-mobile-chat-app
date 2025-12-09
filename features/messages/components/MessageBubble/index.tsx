// Libs
import React, {memo} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';

// Components
import ThemedText from '@/components/ThemedText';
import MessageBubbleActions from '../MessageBubbleActions/MessageBubbleActions';

// Hooks
import {useUIStore} from '@/context/UI/hooks/useUIStore';
import {useMessagesStore} from '../../hooks/useMessagesStore';
import {useUserStore} from '@/features/users/hooks/useUserStore';
import {useMessagesServer} from '../../hooks/useMessagesServer';
import {useUsersServer} from '@/features/users/hooks/useUsersServer';

// Interfaces
import {IUser} from '@/features/users/interfaces/IUser';
import {IMessage} from '../../interfaces/IMessage';

interface MessageBubbleProps {
  message: IMessage;
  isPreview?: boolean;
}

const MessageBubble = memo(function MessageBubble({
  message,
  isPreview = false,
}: MessageBubbleProps) {
  const currentUser = useUserStore((state) => state.currentUser);
  const isCurrentUser = message?.senderId === currentUser?.id;
  const isDarkMode = useUIStore((state) => state.isDarkMode);

  // Logic to change message color once is selected
  const selectedMessage = useMessagesStore((state) => state.selectedMessage);
  const showMessageActions = useMessagesStore((state) => state.showMessageActions);
  const isLongPressed = selectedMessage ? selectedMessage.id === message.id : false;

  const userMessagesColorMap = useMessagesStore((state) => state.userMessagesColorMap);
  const {chat} = useMessagesServer(message.chatId);

  const {getUserById} = useUsersServer();
  const userInfo: IUser | undefined = getUserById(message.senderId);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  };

  const openMessageActions = () => {
    if (isPreview) return; // Don't trigger action when is preview
    useMessagesStore.getState().setSelectedMessage(message);
  };

  const bubbleStyles = [
    isCurrentUser ? styles.selfContainer : styles.otherContainer,
    styles.bubble,
    isCurrentUser
      ? [styles.selfBubble, {backgroundColor: isDarkMode ? '#235A4A' : '#DCF8C6'}]
      : [styles.otherBubble, {backgroundColor: isDarkMode ? '#2A2C33' : '#FFFFFF'}],
  ];

  return (
    <View style={[styles.container, isLongPressed && showMessageActions && styles.longPressed]}>
      <Pressable onLongPress={openMessageActions} onPress={(e) => e.stopPropagation()}>
        {!isPreview ? <MessageBubbleActions message={message!} /> : null}
        <View style={bubbleStyles}>
          {chat?.participants.length! > 2 && !isCurrentUser ? (
            <ThemedText
              style={{
                fontWeight: 'bold',
                color:
                  userMessagesColorMap[message.senderId] || (isDarkMode ? '#FFFFFF' : '#000000'),
              }}
            >
              {userInfo?.name ?? 'Unknown User'}
            </ThemedText>
          ) : null}
          <ThemedText
            style={[styles.messageText, isCurrentUser && !isDarkMode && styles.selfMessageText]}
          >
            {message?.isDeleted === 0 ? (
              message?.text
            ) : (
              <ThemedText style={styles.deletedMessageText}>
                This message has been deleted
              </ThemedText>
            )}
          </ThemedText>
          <View style={styles.timeContainer}>
            <ThemedText style={styles.timeText}>
              {message?.isEdited === 1 && message?.isDeleted === 0 ? '(Edited)' : null}
              &nbsp;
              {formatTime(message?.timestamp)}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    </View>
  );
});

export default MessageBubble;

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  selfContainer: {
    alignSelf: 'flex-end',
  },
  otherContainer: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 1,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  selfBubble: {
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
  },
  selfMessageText: {
    color: '#000000',
  },
  deletedMessageText: {
    color: '#7a7a7aff',
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 2,
  },
  timeText: {
    fontSize: 11,
    opacity: 0.7,
  },
  longPressed: {
    backgroundColor: '#4872ee4e',
  },
});

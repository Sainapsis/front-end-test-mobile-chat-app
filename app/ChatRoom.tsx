// Libs
import React, {useEffect} from 'react';
import {useLocalSearchParams, Stack, useRouter} from 'expo-router';
import {View, StyleSheet, Pressable, KeyboardAvoidingView, Platform} from 'react-native';

// Context and Hooks
import {useUserStore} from '@/features/users/hooks/useUserStore';
import {useChatsServer} from '@/features/chat/hooks/useChatsServer';
import {useMessagesStore} from '@/features/messages/hooks/useMessagesStore';

// Components
import {Avatar} from '@/components/Avatar';
import ThemedView from '@/components/ThemedView';
import ThemedText from '@/components/ThemedText';
import CustomStatusBar from '@/components/CustomStatusBar';
import ChatInput from '@/features/chat/components/ChatInput';
import {IconSymbol} from '@/components/ui/IconSymbol/IconSymbol';
import MessageList from '@/features/messages/components/MessageList';

export default function ChatRoomScreen() {
  const {chatId} = useLocalSearchParams<{chatId: string}>();
  const router = useRouter();

  // Communication with the server layer.
  const {chats} = useChatsServer();

  useEffect(() => {
    useMessagesStore.getState().setChatId(chatId);
  }, [chatId]);

  // Communication with the store for UI needs.
  const currentUser = useUserStore((state) => state.currentUser);
  const users = useUserStore((state) => state.users);

  const chat = chats.find((c) => c.id === chatId);

  const chatParticipants =
    chat?.participants
      .filter((id: string) => id !== currentUser?.id)
      .map((id: string) => users.find((user) => user.id === id))
      .filter(Boolean) || [];

  const chatName =
    chatParticipants.length === 1
      ? chatParticipants[0]?.name
      : `${chatParticipants[0]?.name || 'Unknown'} & ${chatParticipants.length - 1} other${chatParticipants.length > 1 ? 's' : ''}`;

  if (!chat || !currentUser) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ThemedText>Chat not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <CustomStatusBar />
      <Stack.Screen
        options={{
          headerTitle: () => (
            <View style={styles.headerContainer}>
              <Avatar user={chatParticipants[0]} size={32} showStatus={false} />
              <ThemedText type="defaultSemiBold" numberOfLines={1}>
                {chatName}
              </ThemedText>
            </View>
          ),
          headerLeft: () => (
            <Pressable onPress={() => router.back()}>
              <IconSymbol name="chevron.left" size={32} />
            </Pressable>
          ),
        }}
      />

      <MessageList />
      <ChatInput />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#E1E1E1',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E1E1E1',
    borderRadius: 20,
    padding: 10,
    maxHeight: 100,
    backgroundColor: '#F9F9F9',
  },
  sendButton: {
    marginLeft: 10,
    marginBottom: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
});

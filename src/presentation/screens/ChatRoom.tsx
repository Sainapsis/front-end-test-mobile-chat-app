import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCurrentUser } from "@/src/presentation/hooks/useAuth";
import { useUsers } from "@/src/presentation/hooks/useUsers";
import { useChats } from "@/src/presentation/hooks/useChats";
import { ThemedText } from "@/src/presentation/components/ThemedText";
import { ThemedView } from "@/src/presentation/components/ThemedView";
import { MessageBubble } from "@/src/presentation/components/MessageBubble";
import { Avatar } from "@/src/presentation/components/Avatar";
import { IconSymbol } from "@/src/presentation/components/ui/IconSymbol";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Message } from "@/src/core/chats/domain/message";
import {
  getChatParticipants,
  getChatName,
} from "@/src/presentation/utils/chat-helpers";

const KEYBOARD_OFFSET_IOS = 80;
const KEYBOARD_OFFSET_ANDROID = 20;

export default function ChatRoomScreen() {
  const insets = useSafeAreaInsets();
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const currentUser = useCurrentUser();
  const { users } = useUsers();
  const { chats, sendMessage, markMessagesAsRead } = useChats(
    currentUser?.id || null
  );
  const [messageText, setMessageText] = useState("");
  const flatListRef = useRef<FlatList>(null);
  const router = useRouter();

  const { chat, chatParticipants, chatName } = useMemo(() => {
    const foundChat = chats.find((c) => c.id === chatId);

    if (!foundChat) {
      return {
        chat: undefined,
        chatParticipants: [],
        chatName: "No participants",
      };
    }

    const participants = getChatParticipants(
      foundChat.participants,
      currentUser?.id,
      users
    );

    return {
      chat: foundChat,
      chatParticipants: participants,
      chatName: getChatName(participants),
    };
  }, [chats, chatId, currentUser?.id, users]);

  const handleSendMessage = useCallback(() => {
    if (messageText.trim() && currentUser && chat) {
      sendMessage(chat.id, messageText.trim(), currentUser.id);
      setMessageText("");
    }
  }, [messageText, currentUser, chat, sendMessage]);

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble
        message={item}
        isCurrentUser={item.senderId === currentUser?.id}
        currentUserId={currentUser?.id}
      />
    ),
    [currentUser?.id]
  );

  useEffect(() => {
    if (chatId && currentUser?.id && markMessagesAsRead) {
      markMessagesAsRead(chatId);
    }
  }, [chatId, currentUser?.id, markMessagesAsRead]);

  useEffect(() => {
    if (chat?.messages.length && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chat?.messages.length]);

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
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={
        Platform.OS === "ios" ? KEYBOARD_OFFSET_IOS : KEYBOARD_OFFSET_ANDROID
      }
    >
      <StatusBar style="auto" />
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
              <IconSymbol name="chevron.left" size={24} color="#007AFF" />
            </Pressable>
          ),
        }}
      />

      <FlatList
        ref={flatListRef}
        data={chat.messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesContainer}
        ListEmptyComponent={() => (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>No messages yet. Say hello!</ThemedText>
          </ThemedView>
        )}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      />

      <ThemedView
        style={[
          styles.inputContainer,
          Platform.OS === "ios" && { paddingBottom: insets.bottom },
        ]}
      >
        <TextInput
          style={styles.input}
          value={messageText}
          onChangeText={setMessageText}
          placeholder="Type a message..."
          multiline
          maxLength={1000}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={handleSendMessage}
        />
        <Pressable
          style={[
            styles.sendButton,
            !messageText.trim() && styles.disabledButton,
          ]}
          onPress={handleSendMessage}
          disabled={!messageText.trim()}
        >
          <IconSymbol name="arrow.up.circle.fill" size={32} color="#007AFF" />
        </Pressable>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  messagesContainer: {
    padding: 10,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    alignItems: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#E1E1E1",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 20,
    padding: 10,
    maxHeight: 100,
    backgroundColor: "#F9F9F9",
  },
  sendButton: {
    marginLeft: 10,
    marginBottom: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
});

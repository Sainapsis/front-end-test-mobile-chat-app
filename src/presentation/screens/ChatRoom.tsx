import React, { useRef, useMemo, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  InteractionManager,
} from "react-native";
import {
  useLocalSearchParams,
  Stack,
  useRouter,
  useFocusEffect,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCurrentUser } from "@/src/presentation/hooks/useAuth";
import { useUsers } from "@/src/presentation/hooks/useUsers";
import { useChats } from "@/src/presentation/hooks/useChats";
import { ThemedText } from "@/src/presentation/components/ThemedText";
import { ThemedView } from "@/src/presentation/components/ThemedView";
import { MessageBubble } from "@/src/presentation/components/MessageBubble";
import { IconSymbol } from "@/src/presentation/components/ui/IconSymbol";
import { Message } from "@/src/core/chats/domain/message";
import {
  getChatParticipants,
  getChatName,
} from "@/src/presentation/utils/chat-helpers";
import { Avatar } from "@/src/presentation/components/Avatar";
import { ChatInput } from "../components/ChatInput";

const KEYBOARD_OFFSET_IOS = 80;
const KEYBOARD_OFFSET_ANDROID = 20;

export default function ChatRoomScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();

  const currentUser = useCurrentUser();
  const { users } = useUsers();
  const { chats, sendMessage, markMessagesAsRead } = useChats(
    currentUser?.id || null
  );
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

  const handleSendMessage = useCallback(
    (message: string) => {
      if (message.trim() && currentUser && chat) {
        sendMessage(chat.id, message.trim(), currentUser.id);
      }
    },
    [currentUser, chat, sendMessage]
  );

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

  useFocusEffect(
    useCallback(() => {
      if (chatId && currentUser?.id && markMessagesAsRead) {
        markMessagesAsRead(chatId);
      }
    }, [chatId, currentUser?.id, markMessagesAsRead])
  );

  const handleContentSizeChange = useCallback(() => {
    InteractionManager.runAfterInteractions(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const handleLayout = useCallback(() => {
    if (chat?.messages.length) {
      InteractionManager.runAfterInteractions(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      });
    }
  }, [chat?.messages.length]);

  if (!chat || !currentUser) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ThemedText>Chat not found</ThemedText>
      </ThemedView>
    );
  }
  console.log("first", 1);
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
        onLayout={handleLayout}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        onContentSizeChange={handleContentSizeChange}
        contentContainerStyle={styles.messagesContainer}
        ListEmptyComponent={() => (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>No messages yet. Say hello!</ThemedText>
          </ThemedView>
        )}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      />

      <ChatInput onSend={handleSendMessage} />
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
});

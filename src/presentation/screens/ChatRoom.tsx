import React, { useState, useRef, useMemo, useCallback, memo } from "react";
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
import { useChatMessages } from "@/src/presentation/hooks/useChatMessages";

import {
  getChatParticipants,
  getChatName,
} from "@/src/presentation/utils/chat-helpers";

import { ThemedView } from "../components/ThemedView";
import { ThemedText } from "../components/ThemedText";
import { AnimatedSearchBar } from "../components/AnimatedSearchBar";
import { Avatar } from "../components/Avatar";
import { IconSymbol } from "../components/ui/IconSymbol";
import {
  MessageActionModal,
  MessageActionModalRef,
} from "../components/MessageActionModal";
import { MessageBubble } from "../components/MessageBubble";
import { ChatInput } from "../components/ChatInput";

import type { Message } from "@/src/core/chats/domain/message";

const KEYBOARD_OFFSET_IOS = 80;
const KEYBOARD_OFFSET_ANDROID = 20;

export default function ChatRoomScreen() {
  const router = useRouter();
  const { chatId } = useLocalSearchParams<{ chatId: string }>();

  const currentUser = useCurrentUser();
  const { users } = useUsers();
  const { chats, sendMessage, markMessagesAsRead, deleteMessage, editMessage } =
    useChats(currentUser?.id || null);

  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const flatListRef = useRef<FlatList>(null);
  const messageActionModalRef = useRef<MessageActionModalRef>(null);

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

  const { filteredMessages, debouncedSearchQuery } = useChatMessages({
    messages: chat?.messages || [],
    searchQuery,
  });

  const handleSendMessage = useCallback(
    (message: string) => {
      if (message.trim() && currentUser && chat) {
        sendMessage(chat.id, message.trim(), currentUser.id);
      }
    },
    [currentUser, chat, sendMessage]
  );

  const handleMessageLongPress = useCallback(
    (message: Message) => {
      const isCurrentUser = message.senderId === currentUser?.id;
      messageActionModalRef.current?.open(message, isCurrentUser);
    },
    [currentUser?.id]
  );

  const handleDeleteMessage = useCallback(
    async (messageId: string) => {
      try {
        await deleteMessage(messageId);
      } catch (error) {
        console.error("Failed to delete message:", error);
      }
    },
    [deleteMessage]
  );

  const handleEditMessage = useCallback(
    async (messageId: string, newText: string) => {
      try {
        await editMessage(messageId, newText);
      } catch (error) {
        console.error("Failed to edit message:", error);
      }
    },
    [editMessage]
  );

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => {
      const isHighlighted =
        debouncedSearchQuery.trim() &&
        item.text.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      return (
        <MessageBubble
          message={item}
          isCurrentUser={item.senderId === currentUser?.id}
          currentUserId={currentUser?.id}
          onLongPress={() => handleMessageLongPress(item)}
          isHighlighted={!!isHighlighted}
        />
      );
    },
    [currentUser?.id, debouncedSearchQuery, handleMessageLongPress]
  );

  useFocusEffect(
    useCallback(() => {
      if (chatId && currentUser?.id && markMessagesAsRead) {
        markMessagesAsRead(chatId);
      }
    }, [chatId, currentUser?.id, markMessagesAsRead])
  );

  const handleContentSizeChange = useCallback(() => {
    if (!isSearching) {
      InteractionManager.runAfterInteractions(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, [isSearching]);

  const handleLayout = useCallback(() => {
    if (chat?.messages.length && !isSearching) {
      flatListRef.current?.scrollToEnd({ animated: false });
    }
  }, [chat?.messages.length, isSearching]);

  const handleToggleSearch = useCallback(() => {
    setIsSearching((prev) => !prev);
    if (isSearching) {
      setSearchQuery("");
    }
  }, [isSearching]);

  if (!chat || !currentUser) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ThemedText>Chat not found</ThemedText>
      </ThemedView>
    );
  }
  console.log("Test");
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
          headerTitle: () =>
            isSearching ? (
              <AnimatedSearchBar
                isSearching={isSearching}
                onSearchQueryChange={setSearchQuery}
                onToggleSearch={handleToggleSearch}
              />
            ) : (
              <View style={styles.headerContainer}>
                <Avatar
                  user={chatParticipants[0]}
                  size={32}
                  showStatus={false}
                />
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
          headerRight: () =>
            !isSearching ? (
              <Pressable onPress={handleToggleSearch}>
                <IconSymbol name="magnifyingglass" size={24} color="#007AFF" />
              </Pressable>
            ) : null,
        }}
      />

      <FlatList
        ref={flatListRef}
        data={filteredMessages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={[
          styles.messagesContainer,
          { paddingBottom: 32 },
        ]}
        onContentSizeChange={handleContentSizeChange}
        onLayout={handleLayout}
        removeClippedSubviews={true}
        initialNumToRender={20}
        maxToRenderPerBatch={10}
        windowSize={5}
        ListEmptyComponent={() => (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>
              {searchQuery
                ? "No messages found"
                : "No messages yet. Say hello!"}
            </ThemedText>
          </ThemedView>
        )}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      />

      <ChatInput onSend={handleSendMessage} />

      <MessageActionModal
        ref={messageActionModalRef}
        onDelete={handleDeleteMessage}
        onEdit={handleEditMessage}
      />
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
    gap: 8,
  },
  messagesContainer: {
    padding: 16,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

import React, { useCallback, useMemo, useRef } from "react";
import { FlatList, StyleSheet, Pressable } from "react-native";
import { useCurrentUser } from "@/src/presentation/hooks/useAuth";
import { useUsers } from "@/src/presentation/hooks/useUsers";
import { useChats } from "@/src/presentation/hooks/useChats";
import { ThemedText } from "@/src/presentation/components/ThemedText";
import { ThemedView } from "@/src/presentation/components/ThemedView";
import { ChatListItem } from "@/src/presentation/components/ChatListItem";
import { IconSymbol } from "@/src/presentation/components/ui/IconSymbol";
import {
  NewChatModal,
  NewChatModalRef,
} from "@/src/presentation/components/NewChatModal";

export default function ChatsScreen() {
  const currentUser = useCurrentUser();
  const { users } = useUsers();
  const { chats, createChat } = useChats(currentUser?.id || null);

  const newChatModalRef = useRef<NewChatModalRef>(null);

  const availableUsers = useMemo(
    () => users.filter((user) => user.id !== currentUser?.id),
    [users, currentUser?.id]
  );

  const handleOpenModal = useCallback(() => {
    newChatModalRef.current?.open();
  }, []);

  const handleCreateChat = useCallback(
    (selectedUserIds: string[]) => {
      if (currentUser && selectedUserIds.length > 0) {
        const participants = [currentUser.id, ...selectedUserIds];
        createChat(participants);
      }
    },
    [currentUser, createChat]
  );

  const renderChatItem = useCallback(
    ({ item }: { item: (typeof chats)[0] }) => (
      <ChatListItem
        chat={item}
        currentUserId={currentUser?.id || ""}
        users={users}
      />
    ),
    [currentUser?.id, users]
  );

  const renderEmptyComponent = useCallback(
    () => (
      <ThemedView style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>No chats yet</ThemedText>
        <ThemedText>Tap the + button to start a new conversation</ThemedText>
      </ThemedView>
    ),
    []
  );

  const keyExtractor = useCallback((item: { id: string }) => item.id, []);

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Chats</ThemedText>
        <Pressable style={styles.newChatButton} onPress={handleOpenModal}>
          <IconSymbol name="plus" size={24} color="#007AFF" />
        </Pressable>
      </ThemedView>

      <FlatList
        data={chats}
        initialNumToRender={10}
        keyExtractor={keyExtractor}
        renderItem={renderChatItem}
        removeClippedSubviews={true}
        ListEmptyComponent={renderEmptyComponent}
        contentContainerStyle={styles.listContainer}
      />

      <NewChatModal
        ref={newChatModalRef}
        availableUsers={availableUsers}
        onCreateChat={handleCreateChat}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  newChatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 122, 255, 0.1)",
  },
  listContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
});

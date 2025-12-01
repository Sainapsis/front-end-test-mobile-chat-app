import React, { useState, useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Pressable, Modal, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useUser, useChats, useColorScheme } from '@/hooks';
import {
  ChatListItem,
  IconSymbol,
  ThemedText,
  ThemedView,
  UserListItem,
  MessageContextMenu
} from '@/components';
import { User, Chat } from '@/models';

export default function ChatsScreen() {
  const router = useRouter();
  const { currentUser, users } = useUser();
  const { chats, createChat, deleteChat, getExistingChat } = useChats(currentUser?.id || null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  const colorScheme = useColorScheme();

  const handleLongPress = useCallback((chatId: string, position: { x: number; y: number }) => {
    setSelectedChatId(chatId);
    setContextMenuPosition(position);
    setContextMenuVisible(true);
  }, []);

  const closeContextMenu = () => {
    setContextMenuVisible(false);
    setSelectedChatId(null);
  };

  const handleDeleteChat = () => {
    if (!selectedChatId) return;

    Alert.alert(
      "Delete chat",
      "Are you sure you want to delete this chat? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: closeContextMenu
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteChat(selectedChatId);
            closeContextMenu();
          }
        }
      ]
    );
  };

  const toggleUserSelection = useCallback((userId: string) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
  }, []);

  const handleSelectUser = useCallback((user: User) => {
    toggleUserSelection(user.id);
  }, [toggleUserSelection]);

  const filteredUsers = useMemo(() =>
    users.filter(user => user.id !== currentUser?.id),
    [users, currentUser]);

  const handleCreateChat = async () => {
    if (currentUser && selectedUsers.length > 0) {
      const participants = [currentUser.id, ...selectedUsers];

      const existingChat = await getExistingChat(participants);

      if (existingChat) {
        setModalVisible(false);
        setSelectedUsers([]);

        const otherUserId = existingChat.participants.find(id => id !== currentUser.id);
        const otherUser = users.find(u => u.id === otherUserId);
        const participantName = otherUser ? otherUser.name : 'Chat';

        Alert.alert(
          "Existing chat",
          "A chat with this user already exists.",
          [
            {
              text: "Cancel",
              style: "cancel"
            },
            {
              text: "Go to chat",
              onPress: () => {
                router.push({
                  pathname: "/ChatRoom",
                  params: {
                    chatId: existingChat.id,
                    participantName: participantName
                  }
                });
              }
            }
          ]
        );
        return;
      }

      createChat(currentUser.id, participants);
      setModalVisible(false);
      setSelectedUsers([]);
    }
  };

  const renderEmptyComponent = () => (
    <ThemedView style={styles.emptyContainer}>
      <IconSymbol name="message.fill" size={64} color="#ccc" />
      <ThemedText style={styles.emptyText}>No chats yet</ThemedText>
      <ThemedText style={styles.emptySubText}>Tap the + button to start a new conversation</ThemedText>
    </ThemedView>
  );

  const cardStyle = {
    backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    shadowColor: colorScheme === 'dark' ? '#000' : '#888',
  };

  const renderUserItem = useCallback(({ item }: { item: User }) => (
    <UserListItem
      user={item}
      onSelect={handleSelectUser}
      isSelected={selectedUsers.includes(item.id)}
    />
  ), [handleSelectUser, selectedUsers]);

  const renderChatItem = useCallback(({ item }: { item: Chat }) => (
    <ChatListItem
      chat={item}
      currentUserId={currentUser?.id || ''}
      users={users}
      onLongPress={handleLongPress}
    />
  ), [currentUser?.id, users, handleLongPress]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="auto" />
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText type="title">Chats</ThemedText>
          <Pressable
            style={({ pressed }) => [
              styles.newChatButton,
              pressed && { opacity: 0.7 }
            ]}
            onPress={() => setModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="New chat"
            accessibilityHint="Opens a modal to start a new chat"
          >
            <IconSymbol name="plus.circle.fill" size={32} color="#007AFF" />
          </Pressable>
        </View>

        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={renderChatItem}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
        />

        <MessageContextMenu
          visible={contextMenuVisible}
          position={contextMenuPosition}
          onClose={closeContextMenu}
          onDelete={handleDeleteChat}
          canEdit={false}
        />

        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(false);
            setSelectedUsers([]);
          }}
        >
          <View style={styles.modalContainer}>
            <View style={[styles.modalContent, cardStyle]}>
              <View style={styles.modalHeader}>
                <ThemedText type="subtitle">New Chat</ThemedText>
                <Pressable
                  onPress={() => {
                    setModalVisible(false);
                    setSelectedUsers([]);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Close modal"
                  accessibilityHint="Closes the new chat modal"
                >
                  <IconSymbol name="xmark.circle.fill" size={30} color="#8E8E93" />
                </Pressable>
              </View>

              <ThemedText style={styles.modalSubtitle}>
                Select users to chat with
              </ThemedText>

              <FlatList
                data={filteredUsers}
                keyExtractor={(item) => item.id}
                renderItem={renderUserItem}
                style={styles.userList}
                contentContainerStyle={{ gap: 10 }}
                showsVerticalScrollIndicator={false}
                initialNumToRender={10}
                maxToRenderPerBatch={5}
                windowSize={5}
                removeClippedSubviews={true}
                getItemLayout={(_, index) => (
                  { length: 80, offset: 80 * index, index }
                )}
              />

              <Pressable
                style={({ pressed }) => [
                  styles.createButton,
                  selectedUsers.length === 0 && styles.disabledButton,
                  pressed && { opacity: 0.9 }
                ]}
                onPress={handleCreateChat}
                disabled={selectedUsers.length === 0}
                accessibilityRole="button"
                accessibilityLabel="Start Conversation"
                accessibilityHint="Creates a new chat with selected users"
                accessibilityState={{ disabled: selectedUsers.length === 0 }}
              >
                <ThemedText style={styles.createButtonText}>
                  Start Conversation
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </Modal>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  newChatButton: {
    padding: 4,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    height: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 20,
  },
  userList: {
    flex: 1,
  },
  createButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

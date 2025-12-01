import React, { useState, useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Pressable, Modal, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useUser } from '@/hooks/useUser';
import { useChats } from '@/hooks/useChats';
import { useColorScheme } from '@/hooks/useColorScheme';
import {
  ChatListItem,
  IconSymbol,
  ThemedText,
  ThemedView,
  UserListItem,
  MessageContextMenu
} from '@/components';
import { User } from '@/models/User';
import { Chat } from '@/models/Chat';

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
      "Eliminar chat",
      "¿Estás seguro de que quieres eliminar este chat? Esta acción no se puede deshacer.",
      [
        {
          text: "Cancelar",
          style: "cancel",
          onPress: closeContextMenu
        },
        {
          text: "Eliminar",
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
          "Chat existente",
          "Ya existe un chat con este usuario.",
          [
            {
              text: "Cancelar",
              style: "cancel"
            },
            {
              text: "Ir al chat",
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
    marginTop: 10,
  },
  emptySubText: {
    fontSize: 16,
    color: '#8F8F8F',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '85%',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalSubtitle: {
    marginBottom: 16,
    color: '#8F8F8F',
  },
  userList: {
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  createButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 17,
  },
});

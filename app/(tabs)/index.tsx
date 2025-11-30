import React, { useState } from 'react';
import { FlatList, StyleSheet, Pressable, Modal, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useUser } from '@/hooks/useUser';
import { useChats } from '@/hooks/useChats';
import { useColorScheme } from '@/hooks/useColorScheme';
import {
  ChatListItem,
  IconSymbol,
  ThemedText,
  ThemedView,
  UserListItem
} from '@/components';

export default function ChatsScreen() {
  const { currentUser, users } = useUser();
  const { chats, createChat } = useChats(currentUser?.id || null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const colorScheme = useColorScheme();

  const toggleUserSelection = (userId: string) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleCreateChat = () => {
    if (currentUser && selectedUsers.length > 0) {
      const participants = [currentUser.id, ...selectedUsers];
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
          renderItem={({ item }) => (
            <ChatListItem
              chat={item}
              currentUserId={currentUser?.id || ''}
              users={users}
            />
          )}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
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
                data={users.filter(user => user.id !== currentUser?.id)}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <UserListItem
                    user={item}
                    onSelect={() => toggleUserSelection(item.id)}
                    isSelected={selectedUsers.includes(item.id)}
                  />
                )}
                style={styles.userList}
                contentContainerStyle={{ gap: 10 }}
                showsVerticalScrollIndicator={false}
                initialNumToRender={15}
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

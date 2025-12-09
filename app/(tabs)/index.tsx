// Libs
import React, {useState} from 'react';
import {useNavigation} from 'expo-router';
import {FlatList, StyleSheet, Pressable, Modal, Switch} from 'react-native';

// Context and Hooks
import {useUIStore} from '@/context/UI/hooks/useUIStore';
import {useUserStore} from '@/features/users/hooks/useUserStore';
import {useChatsServer} from '@/features/chat/hooks/useChatsServer';

// Components
import ThemedView from '@/components/ThemedView';
import ThemedText from '@/components/ThemedText';
import ChatList from '@/features/chat/components/ChatList';
import CustomStatusBar from '@/components/CustomStatusBar';
import {IconSymbol} from '@/components/ui/IconSymbol/IconSymbol';
import UserListItem from '@/features/users/components/UserListItem';

export default function ChatsScreen() {
  const navigator = useNavigation<any>();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Communication with server layer.
  const {createChat} = useChatsServer();

  // Communication with UI store.
  const currentUser = useUserStore((state) => state.currentUser);
  const users = useUserStore((state) => state.users);
  const switchTheme = useUIStore((state) => state.switchTheme);
  const isDarkMode = useUIStore((state) => state.isDarkMode);

  const toggleUserSelection = (userId: string) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter((id) => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleCreateChat = async () => {
    if (currentUser && selectedUsers.length > 0) {
      const participants = [currentUser.id, ...selectedUsers];
      const chatCreated = await createChat(participants);
      navigator.navigate('ChatRoom', {chatId: chatCreated!.id});
      setModalVisible(false);
      setSelectedUsers([]);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <CustomStatusBar />
      <ThemedView style={styles.header}>
        <Switch
          trackColor={{false: '#dadada5d', true: '#484848ff'}}
          thumbColor={'#f4f3f4'}
          ios_backgroundColor="#444444ff"
          onValueChange={switchTheme}
          value={isDarkMode}
        />
        <ThemedText type="title">Chats</ThemedText>
        <Pressable style={styles.newChatButton} onPress={() => setModalVisible(true)}>
          <IconSymbol name="plus" size={24} color="#007AFF" />
        </Pressable>
      </ThemedView>

      <ChatList />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          setSelectedUsers([]);
        }}
      >
        <ThemedView style={styles.modalContainer}>
          <ThemedView style={styles.modalContent}>
            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle">New Chat</ThemedText>
              <Pressable
                onPress={() => {
                  setModalVisible(false);
                  setSelectedUsers([]);
                }}
              >
                <IconSymbol name="xmark" size={24} color="#007AFF" />
              </Pressable>
            </ThemedView>

            <ThemedText style={styles.modalSubtitle}>Select users to chat with</ThemedText>

            <FlatList
              data={users.filter((user) => user.id !== currentUser?.id)}
              keyExtractor={(item) => item.id}
              renderItem={({item}) => (
                <UserListItem
                  user={item}
                  onSelect={() => toggleUserSelection(item.id)}
                  isSelected={selectedUsers.includes(item.id)}
                />
              )}
              style={styles.userList}
            />

            <Pressable
              style={[styles.createButton, selectedUsers.length === 0 && styles.disabledButton]}
              onPress={handleCreateChat}
              disabled={selectedUsers.length === 0}
            >
              <ThemedText style={styles.createButtonText}>Create Chat</ThemedText>
            </Pressable>
          </ThemedView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  newChatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  listContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalSubtitle: {
    marginBottom: 10,
  },
  userList: {
    maxHeight: 400,
  },
  createButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

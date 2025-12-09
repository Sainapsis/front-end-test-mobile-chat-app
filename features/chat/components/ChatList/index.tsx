// Libs
import {FlatList, StyleSheet} from 'react-native';

// Components
import ChatListItem from '../ChatListItem';
import ThemedView from '@/components/ThemedView';
import ThemedText from '@/components/ThemedText';

// Hooks
import {useChatsServer} from '../../hooks/useChatsServer';

export default function ChatList() {
  const {chats} = useChatsServer();

  const renderEmptyComponent = () => (
    <ThemedView style={styles.emptyContainer}>
      <ThemedText style={styles.emptyText}>No chats yet</ThemedText>
      <ThemedText>Tap the + button to start a new conversation</ThemedText>
    </ThemedView>
  );

  return (
    <FlatList
      data={chats}
      keyExtractor={(item) => item.id}
      renderItem={({item}) => <ChatListItem chat={item} />}
      ListEmptyComponent={renderEmptyComponent}
      contentContainerStyle={styles.listContainer}
    />
  );
}

const styles = StyleSheet.create({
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
});

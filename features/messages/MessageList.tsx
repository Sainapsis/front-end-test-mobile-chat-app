// Libs
import {FlatList, Pressable, StyleSheet} from 'react-native';

// Components
import {ThemedText} from '@/components/ThemedText';
import {ThemedView} from '@/components/ThemedView';
import MessageBubble from './components/MessageBubble';
import DeleteMessageModal from './components/DeleteMessageModal';

// Hooks
import {useMessagesStore} from './hooks/useMessagesStore';
import {useMessagesServer} from './hooks/useMessagesServer';

// Enums
import {MessageActions} from '@/features/messages/enums';

export default function MessageList() {
  const chatId = useMessagesStore((state) => state.chatId);
  const messageActionSelected = useMessagesStore((state) => state.actionSelected);
  const isEditingMessage = messageActionSelected === MessageActions.EDIT;

  const {messages, fetchNextPage} = useMessagesServer(chatId);

  return (
    <Pressable onPress={() => useMessagesStore.getState().closeMessageActions()} style={{flex: 1}}>
      <FlatList
        data={messages}
        extraData={messages}
        keyExtractor={(item) => item.id}
        renderItem={({item}) => <MessageBubble message={item} />}
        onEndReached={() => fetchNextPage()}
        inverted={messages.length !== 0}
        contentContainerStyle={{...styles.messagesContainer, opacity: isEditingMessage ? 0.2 : 1}}
        ListEmptyComponent={() => (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>No messages yet. Say hello!</ThemedText>
          </ThemedView>
        )}
      />
      <DeleteMessageModal />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  messagesContainer: {
    padding: 10,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

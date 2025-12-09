// Libs
import {FlatList, Pressable, StyleSheet} from 'react-native';

// Components
import MessageBubble from '../MessageBubble';
import ThemedText from '@/components/ThemedText';
import ThemedView from '@/components/ThemedView';
import DeleteMessageModal from '../DeleteMessageModal';

// Hooks
import {useMessagesStore} from '../../hooks/useMessagesStore';
import {useMessagesServer} from '../../hooks/useMessagesServer';

// Enums
import {MessageActions} from '@/features/messages/enums';
import {useEffect} from 'react';

// Utils
import {getUserColorMap} from '@/utils/getUserColorsMap';

export default function MessageList() {
  const chatId = useMessagesStore((state) => state.chatId);
  const messageActionSelected = useMessagesStore((state) => state.actionSelected);
  const isEditingMessage = messageActionSelected === MessageActions.EDIT;

  const {messages, chat, fetchNextPage} = useMessagesServer(chatId);

  useEffect(() => {
    const colorMap = getUserColorMap(chat!);
    useMessagesStore.getState().setUserMessagesColorMap(colorMap);
  }, [chat]);

  return (
    <Pressable onPress={() => useMessagesStore.getState().closeMessageActions()} style={{flex: 1}}>
      <FlatList
        data={messages}
        extraData={messages}
        keyExtractor={(item) => item.id}
        renderItem={({item}) => <MessageBubble message={item} />}
        onEndReached={() => fetchNextPage()}
        inverted={messages.length !== 0}
        initialNumToRender={20}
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

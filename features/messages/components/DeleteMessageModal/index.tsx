// Libs
import {Button, StyleSheet, View} from 'react-native';

// Components
import ThemedText from '@/components/ThemedText';
import ThemedView from '@/components/ThemedView';
import ThemedModal from '@/components/ThemedModal';

// Hooks
import {useMessagesStore} from '../../hooks/useMessagesStore';
import {useMessagesServer} from '../../hooks/useMessagesServer';

// Enums
import {MessageActions} from '@/features/messages/enums';
import MessageBubble from '../MessageBubble';

export default function DeleteMessageModal() {
  const selectedMessage = useMessagesStore((state) => state.selectedMessage);
  const messageActionSelected = useMessagesStore((state) => state.actionSelected);
  const chatId = useMessagesStore((state) => state.chatId);
  const {deleteMessage} = useMessagesServer(chatId);

  const visible = messageActionSelected === MessageActions.DELETE;
  if (!visible) return null;

  const onDeleteMessage = async () => {
    if (!selectedMessage) console.log('Error deleting the message, not selected message.');
    const messageDeleted = await deleteMessage(selectedMessage!);
    if (messageDeleted) useMessagesStore.getState().closeMessageActions();
  };

  const onCancel = () => useMessagesStore.getState().closeMessageActions();

  return (
    <ThemedModal
      visible={visible}
      transparent
      presentationStyle="overFullScreen"
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <ThemedView style={styles.container}>
          <ThemedText style={styles.title}>
            Are you sure you want to delete this message?
          </ThemedText>
          <MessageBubble message={selectedMessage!} isPreview={true} />
          <ThemedView style={styles.buttonsRow}>
            <Button title="Cancel" onPress={onCancel} />
            <Button title="Delete" color="#d9534f" onPress={onDeleteMessage} />
          </ThemedView>
        </ThemedView>
      </View>
    </ThemedModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  previewText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 16,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
});

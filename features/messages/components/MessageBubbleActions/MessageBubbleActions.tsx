// Libs
import {memo} from 'react';
import {Button, View} from 'react-native';

// Hooks
import {useUserStore} from '@/features/users/hooks/useUserStore';
import {useMessagesStore} from '../../hooks/useMessagesStore';

// Interfaces
import {IMessage} from '../../interfaces/IMessage';

type MessageActionsProps = {
  message: IMessage;
};

const MessageBubbleActions = memo(function MessageBubbleActions({message}: MessageActionsProps) {
  const showMessageActions = useMessagesStore((state) => state.showMessageActions);
  const selectedMessage = useMessagesStore((state) => state.selectedMessage);

  const currentUser = useUserStore((state) => state.currentUser);
  const isCurrentUser = message.senderId === currentUser?.id;

  const visible =
    isCurrentUser &&
    showMessageActions &&
    selectedMessage?.id === message.id &&
    selectedMessage.isDeleted === 0;

  if (!visible) return null;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignSelf: 'flex-end',
        marginBottom: 4,
        gap: 8,
      }}
    >
      <Button title="Edit" onPress={() => useMessagesStore.getState().editMessage()} />
      <Button
        color="#d9534f"
        title="Delete"
        onPress={() => useMessagesStore.getState().deleteMessage()}
      />
    </View>
  );
});

export default MessageBubbleActions;

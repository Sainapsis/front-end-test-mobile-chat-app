// Libs
import { Button, View } from "react-native";

// Hooks
import { useMessagesStore } from "./store/useMessagesStore";
import { useUserStore } from "@/hooks/UI/user/useUserStore";

// Interfaces
import { IMessage } from "@/interfaces";

type MessageActionsProps = {
    message: IMessage;
};

export default function MessageBubbleActions({ message }: MessageActionsProps) {
    const showMessageActions = useMessagesStore((state) => state.showMessageActions);
    const selectedMessage = useMessagesStore((state) => state.selectedMessage);
    
    const currentUser = useUserStore((state) => state.currentUser);
    const isCurrentUser = message.senderId === currentUser?.id

    const visible = isCurrentUser && showMessageActions && selectedMessage?.id === message.id;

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
            <Button color="#d9534f" title="Delete" onPress={() => useMessagesStore.getState().deleteMessage()} />
        </View>
    );
}
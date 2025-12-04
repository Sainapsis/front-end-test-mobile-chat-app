// Libs
import { FlatList, Pressable, StyleSheet } from "react-native";

// Components
import { ThemedView } from "../ThemedView";
import { ThemedText } from "../ThemedText";
import { MessageBubble } from "./MessageBubble";
import DeleteMessageModal from "./DeleteMessageModal";

// Hooks
import { useMessages } from "@/hooks/server/chat/useMessages";
import { useMessagesStore } from "./store/useMessagesStore";

// Enums
import { MessageActions } from "@/enums";

export default function MessageList() {
    const chatId = useMessagesStore((state) => state.chatId);
    const messageActionSelected = useMessagesStore((state) => state.actionSelected);
    const isEditingMessage = messageActionSelected === MessageActions.EDIT;

    const { messages, fetchNextPage } = useMessages(chatId);

    return (
        <Pressable onPress={() => useMessagesStore.getState().closeMessageActions()} style={{ flex: 1 }}>
            <FlatList
                data={messages}
                extraData={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <MessageBubble message={item} />}
                onEndReached={() => fetchNextPage()}
                inverted={messages.length !== 0}
                contentContainerStyle={{ ...styles.messagesContainer, opacity: isEditingMessage ? 0.2 : 1 }}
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
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
});

// Libs
import { useEffect, useRef, useState } from "react";
import { TextInput, Pressable, StyleSheet } from "react-native";

// Components
import { ThemedView } from "../ThemedView";
import { IconSymbol } from "../ui/IconSymbol";
import { MessageBubble } from "../Messages/MessageBubble";

// Context and Hooks
import { useMessages } from "@/hooks/server/chat/useMessages";
import { useMessagesStore } from "../Messages/store/useMessagesStore";
import { useUserStore } from "@/hooks/UI/user/useUserStore";
import { useChats } from "@/hooks/server/chat/useChats";

// Enums
import { MessageActions } from "@/enums";

// This should be a composed component
export default function ChatInput() {
    const [messageText, setMessageText] = useState('');
    const inputRef = useRef<TextInput>(null);

    const { chats } = useChats();

    const chatId = useMessagesStore((state) => state.chatId);
    const currentUser = useUserStore((state) => state.currentUser);
    const chat = chats.find(c => c.id === chatId);

    const { sendNewMessage, editMessage } = useMessages(chatId);

    const selectedMessage = useMessagesStore((state) => state.selectedMessage);
    const messageActionSelected = useMessagesStore((state) => state.actionSelected);
    const isEditingMessage = messageActionSelected === MessageActions.EDIT;

    useEffect(() => {
        if (isEditingMessage) {
            inputRef.current?.focus();
            setMessageText(selectedMessage?.text!)
        }
    }, [isEditingMessage])

    useEffect(() => {
        if (selectedMessage === null) setMessageText('');
    }, [selectedMessage]);

    const handleSendMessage = () => {
        const messageTrimmed = messageText.trim()
        if (messageTrimmed && currentUser && chat) {

            if (isEditingMessage && selectedMessage) {
                editMessage(selectedMessage, messageTrimmed)
                useMessagesStore.getState().closeMessageActions()
            } else sendNewMessage(messageTrimmed)

            setMessageText('');
        }
    };

    return (
        <ThemedView style={styles.container}>
            {
                isEditingMessage ? <MessageBubble message={selectedMessage!} isPreview={true} /> : null
            }
            <ThemedView style={styles.inputContainer}>
                <TextInput
                    ref={inputRef}
                    style={styles.input}
                    value={messageText}
                    onChangeText={setMessageText}
                    placeholder="Type a message..."
                    multiline
                />
                <Pressable
                    style={[styles.sendButton, !messageText.trim() && styles.disabledButton]}
                    onPress={handleSendMessage}
                    disabled={!messageText.trim()}
                >
                    <IconSymbol name="arrow.up.circle.fill" size={32} color="#007AFF" />
                </Pressable>
            </ThemedView>
        </ThemedView>
    )
}
const styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        alignItems: 'flex-end',
        backgroundColor: '#e1e1e182',
        opacity: 1
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 10,
        alignItems: 'flex-end',
        borderTopWidth: 1,
        borderTopColor: '#E1E1E1',
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#E1E1E1',
        borderRadius: 20,
        padding: 10,
        maxHeight: 100,
        backgroundColor: '#F9F9F9',
    },
    sendButton: {
        marginLeft: 10,
        marginBottom: 5,
    },
    disabledButton: {
        opacity: 0.5,
    },
}); 

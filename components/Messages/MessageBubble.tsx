// Libs
import React from "react";
import { View, StyleSheet, Pressable } from "react-native";

// Components
import { ThemedText } from "../ThemedText";
import MessageBubbleActions from "./MessageBubbleActions";

// Hooks
import { useColorScheme } from "@/hooks/useColorScheme";
import { useMessagesStore } from "./store/useMessagesStore";
import { useUserStore } from "@/hooks/UI/user/useUserStore";

// Interfaces
import { IMessage } from "@/interfaces";


interface MessageBubbleProps {
  message: IMessage;
  isPreview?: boolean
}

export function MessageBubble({ message, isPreview = false }: MessageBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const currentUser = useUserStore((state) => state.currentUser);
  const isCurrentUser = message?.senderId === currentUser?.id

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const openMessageActions = () => {
    if (isPreview) return; // Don't trigger action when is preview
    useMessagesStore.getState().setSelectedMessage(message);
  }

  return (
    <View
      style={[
        styles.container,
        isCurrentUser ? styles.selfContainer : styles.otherContainer,
      ]}
    >
      { !isPreview ? <MessageBubbleActions message={message!} /> : null }
      <Pressable
        onLongPress={openMessageActions}
        onPress={(e) => e.stopPropagation()}
      >
        <View
          style={[
            styles.bubble,
            isCurrentUser
              ? [
                styles.selfBubble,
                { backgroundColor: isDark ? "#235A4A" : "#DCF8C6" },
              ]
              : [
                styles.otherBubble,
                { backgroundColor: isDark ? "#2A2C33" : "#FFFFFF" },
              ],
          ]}
        >
          <ThemedText
            style={[
              styles.messageText,
              isCurrentUser && !isDark && styles.selfMessageText,
            ]}
          >
            {
              message?.isDeleted === 0 ? 
              message?.text : 
              <ThemedText style={styles.deletedMessageText}>
                This message has been deleted
              </ThemedText>
            }
          </ThemedText>
          <View style={styles.timeContainer}>
            <ThemedText style={styles.timeText}>
              {(message?.isEdited === 1) && (message?.isDeleted === 0) ? "(Edited)" : null}
              &nbsp;
              {formatTime(message?.timestamp)}
            </ThemedText>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    maxWidth: "80%",
  },
  selfContainer: {
    alignSelf: "flex-end",
  },
  otherContainer: {
    alignSelf: "flex-start",
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  selfBubble: {
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
  },
  selfMessageText: {
    color: "#000000",
  },
  deletedMessageText: {
    color: "#7a7a7aff",
  },
  timeContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 2,
  },
  timeText: {
    fontSize: 11,
    opacity: 0.7,
  },
});

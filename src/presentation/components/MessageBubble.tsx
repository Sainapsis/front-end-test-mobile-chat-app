import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "./ThemedText";
import { Message } from "@/src/presentation/hooks/useChats";
import { useColorScheme } from "@/src/presentation/hooks/useColorScheme";
import { getMessageOverallStatus } from "@/src/core/chats/domain/message";
import { formatTime } from "@/src/presentation/utils/date-formatter";

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
  currentUserId?: string;
}

export function MessageBubble({
  message,
  isCurrentUser,
  currentUserId,
}: MessageBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const getStatusIcon = () => {
    if (!isCurrentUser || !currentUserId) return null;

    const status = getMessageOverallStatus(message, currentUserId);

    switch (status) {
      case "read":
        return (
          <ThemedText style={[styles.statusIcon, styles.readStatus]}>
            ✓✓
          </ThemedText>
        );
      case "delivered":
        return <ThemedText style={styles.statusIcon}>✓✓</ThemedText>;
      case "sent":
        return <ThemedText style={styles.statusIcon}>✓</ThemedText>;
      default:
        return null;
    }
  };

  return (
    <View
      style={[
        styles.container,
        isCurrentUser ? styles.selfContainer : styles.otherContainer,
      ]}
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
          {message.text}
        </ThemedText>
        <View style={styles.timeContainer}>
          <ThemedText style={styles.timeText}>
            {formatTime(message.timestamp)}
          </ThemedText>
          {getStatusIcon()}
        </View>
      </View>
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
  timeContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 2,
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    opacity: 0.7,
  },
  statusIcon: {
    fontSize: 12,
    opacity: 0.7,
  },
  readStatus: {
    color: "#4FC3F7",
    opacity: 1,
  },
});

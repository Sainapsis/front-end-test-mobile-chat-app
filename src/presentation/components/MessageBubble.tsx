import React, { memo, useMemo } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { ThemedText } from "./ThemedText";
import { Message } from "@/src/presentation/hooks/useChats";
import { useColorScheme } from "@/src/presentation/hooks/useColorScheme";
import { getMessageOverallStatus } from "@/src/core/chats/domain/message";
import { formatTime } from "@/src/presentation/utils/date-formatter";

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
  currentUserId?: string;
  onLongPress?: () => void;
  isHighlighted?: boolean;
}

// Memoized component to prevent unnecessary re-renders
export const MessageBubble = memo(function MessageBubble({
  message,
  isCurrentUser,
  currentUserId,
  onLongPress,
  isHighlighted = false,
}: MessageBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Memoize status icon calculation
  const statusIcon = useMemo(() => {
    if (!isCurrentUser || !currentUserId) return null;

    const status = getMessageOverallStatus(message, currentUserId);

    switch (status) {
      case "read":
        return (
          <ThemedText style={[styles.statusIcon, styles.readStatus]}>
            ✓✓
          </ThemedText>
        );
      case "sent":
        return <ThemedText style={styles.statusIcon}>✓</ThemedText>;
      default:
        return null;
    }
  }, [isCurrentUser, currentUserId, message]);

  // Memoize formatted time
  const formattedTime = useMemo(
    () => formatTime(message.timestamp),
    [message.timestamp]
  );

  return (
    <View
      style={[
        styles.container,
        isCurrentUser ? styles.selfContainer : styles.otherContainer,
      ]}
    >
      <Pressable
        onLongPress={onLongPress}
        delayLongPress={500}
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
          isHighlighted && styles.highlightedBubble,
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
          <ThemedText style={styles.timeText}>{formattedTime}</ThemedText>
          {statusIcon}
        </View>
      </Pressable>
    </View>
  );
});

// Custom comparison function for React.memo
// Only re-render if these props change
MessageBubble.displayName = "MessageBubble";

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
  highlightedBubble: {
    borderWidth: 2,
    borderColor: "#FFD700",
    backgroundColor: "rgba(255, 215, 0, 0.1)",
  },
});

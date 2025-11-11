import React, { useMemo } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Chat } from "@/src/presentation/hooks/useChats";
import { ThemedText } from "./ThemedText";
import { User } from "@/src/core/users/domain/user";
import {
  getChatParticipants,
  getChatName,
} from "@/src/presentation/utils/chat-helpers";
import { formatRelativeDate } from "@/src/presentation/utils/date-formatter";
import { useRouter } from "expo-router";
import { Avatar } from "./Avatar";

interface ChatListItemProps {
  chat: Chat;
  currentUserId: string;
  users: User[];
}

export function ChatListItem({
  chat,
  currentUserId,
  users,
}: ChatListItemProps) {
  const router = useRouter();

  const otherParticipants = useMemo(
    () => getChatParticipants(chat.participants, currentUserId, users),
    [chat.participants, currentUserId, users]
  );

  const chatName = getChatName(otherParticipants);

  const timeString = chat.lastMessage
    ? formatRelativeDate(chat.lastMessage.timestamp)
    : "";

  const handlePress = () => {
    router.navigate({
      pathname: "/ChatRoom",
      params: { chatId: chat.id },
    });
  };

  const isCurrentUserLastSender = chat.lastMessage?.senderId === currentUserId;

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <Avatar user={otherParticipants[0]} size={50} />
      <View style={styles.contentContainer}>
        <View style={styles.topRow}>
          <ThemedText
            type="defaultSemiBold"
            numberOfLines={1}
            style={styles.name}
          >
            {chatName}
          </ThemedText>
          {timeString && (
            <ThemedText style={styles.time}>{timeString}</ThemedText>
          )}
        </View>
        <View style={styles.bottomRow}>
          {chat.lastMessage && (
            <ThemedText
              numberOfLines={1}
              style={[
                styles.lastMessage,
                isCurrentUserLastSender && styles.currentUserMessage,
              ]}
            >
              {isCurrentUserLastSender && "You: "}
              {chat.lastMessage.text}
            </ThemedText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E1E1E1",
  },
  contentContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  name: {
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    color: "#8F8F8F",
  },
  lastMessage: {
    fontSize: 14,
    color: "#8F8F8F",
    flex: 1,
  },
  currentUserMessage: {
    fontStyle: "italic",
  },
});

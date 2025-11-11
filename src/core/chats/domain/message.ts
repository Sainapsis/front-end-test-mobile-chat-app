export type MessageStatus = "sent" | "delivered" | "read";

export interface MessageStatusInfo {
  userId: string;
  status: MessageStatus;
  updatedAt: number;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  statusInfo?: MessageStatusInfo[];
}

export function getMessageOverallStatus(
  message: Message,
  currentUserId: string
): MessageStatus {
  if (message.senderId !== currentUserId) {
    return "sent";
  }

  if (!message.statusInfo || message.statusInfo.length === 0) {
    return "sent";
  }

  const recipientStatuses = message.statusInfo.filter(
    (s) => s.userId !== currentUserId
  );

  if (recipientStatuses.length === 0) {
    return "sent";
  }

  const allRead = recipientStatuses.every((s) => s.status === "read");
  if (allRead) {
    return "read";
  }

  const allDelivered = recipientStatuses.every(
    (s) => s.status === "delivered" || s.status === "read"
  );
  if (allDelivered) {
    return "delivered";
  }

  return "sent";
}

import React, {
  forwardRef,
  useImperativeHandle,
  useState,
  useCallback,
  memo,
} from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  TextInput,
  useColorScheme,
} from "react-native";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";
import { IconSymbol } from "./ui/IconSymbol";
import type { Message } from "@/src/core/chats/domain/message";

export interface MessageActionModalRef {
  open: (message: Message, isCurrentUser: boolean) => void;
  close: () => void;
}

interface MessageActionModalProps {
  onDelete: (messageId: string) => void;
  onEdit: (messageId: string, newText: string) => void;
}

export const MessageActionModal = memo(
  forwardRef<MessageActionModalRef, MessageActionModalProps>(
    ({ onDelete, onEdit }, ref) => {
      const colorScheme = useColorScheme();
      const isDark = colorScheme === "dark";

      const [visible, setVisible] = useState(false);
      const [message, setMessage] = useState<Message | null>(null);
      const [isCurrentUser, setIsCurrentUser] = useState(false);
      const [isEditing, setIsEditing] = useState(false);
      const [editText, setEditText] = useState("");

      useImperativeHandle(
        ref,
        () => ({
          open: (msg: Message, isCurrent: boolean) => {
            setMessage(msg);
            setIsCurrentUser(isCurrent);
            setEditText(msg.text);
            setIsEditing(false);
            setVisible(true);
          },
          close: () => {
            setVisible(false);
            setIsEditing(false);
          },
        }),
        []
      );

      const handleEdit = useCallback(() => {
        setIsEditing(true);
      }, []);

      const handleSaveEdit = useCallback(() => {
        if (message && editText.trim()) {
          onEdit(message.id, editText.trim());
          setIsEditing(false);
          setVisible(false);
        }
      }, [message, editText, onEdit]);

      const handleDelete = useCallback(() => {
        if (message) {
          onDelete(message.id);
          setVisible(false);
        }
      }, [message, onDelete]);

      const handleClose = useCallback(() => {
        setIsEditing(false);
        setVisible(false);
      }, []);

      const handleCancelEdit = useCallback(() => {
        setIsEditing(false);
        if (message) {
          setEditText(message.text);
        }
      }, [message]);

      if (!message) return null;

      return (
        <Modal
          visible={visible}
          transparent
          animationType="fade"
          onRequestClose={handleClose}
        >
          <Pressable style={styles.overlay} onPress={handleClose}>
            <Pressable
              style={[
                styles.modalContainer,
                { backgroundColor: isDark ? "#1C1C1E" : "#FFF" },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              {!isEditing ? (
                <>
                  <ThemedView style={styles.header}>
                    <ThemedText type="subtitle">Message Actions</ThemedText>
                  </ThemedView>

                  <View style={styles.messagePreview}>
                    <ThemedText numberOfLines={2} style={styles.previewText}>
                      {message.text}
                    </ThemedText>
                  </View>

                  <View style={styles.actions}>
                    {isCurrentUser && (
                      <>
                        <Pressable
                          style={[
                            styles.actionButton,
                            { borderBottomColor: isDark ? "#333" : "#E1E1E1" },
                          ]}
                          onPress={handleEdit}
                        >
                          <IconSymbol name="pencil" size={20} color="#007AFF" />
                          <ThemedText style={styles.actionText}>
                            Edit Message
                          </ThemedText>
                        </Pressable>

                        <Pressable
                          style={styles.actionButton}
                          onPress={handleDelete}
                        >
                          <IconSymbol name="trash" size={20} color="#FF3B30" />
                          <ThemedText
                            style={[styles.actionText, styles.deleteText]}
                          >
                            Delete Message
                          </ThemedText>
                        </Pressable>
                      </>
                    )}

                    {!isCurrentUser && (
                      <ThemedText style={styles.noActionsText}>
                        You can only edit or delete your own messages
                      </ThemedText>
                    )}
                  </View>

                  <Pressable
                    style={[
                      styles.cancelButton,
                      { borderTopColor: isDark ? "#333" : "#E1E1E1" },
                    ]}
                    onPress={handleClose}
                  >
                    <ThemedText style={styles.cancelText}>Cancel</ThemedText>
                  </Pressable>
                </>
              ) : (
                <>
                  <ThemedView style={styles.header}>
                    <ThemedText type="subtitle">Edit Message</ThemedText>
                  </ThemedView>

                  <TextInput
                    style={[
                      styles.editInput,
                      {
                        backgroundColor: isDark ? "#2A2C33" : "#F0F0F0",
                        color: isDark ? "#FFF" : "#000",
                      },
                    ]}
                    value={editText}
                    onChangeText={setEditText}
                    multiline
                    maxLength={1000}
                    autoFocus
                    placeholder="Edit your message..."
                    placeholderTextColor={isDark ? "#666" : "#999"}
                  />

                  <View style={styles.editActions}>
                    <Pressable
                      style={[styles.editButton, styles.cancelEditButton]}
                      onPress={handleCancelEdit}
                    >
                      <ThemedText>Cancel</ThemedText>
                    </Pressable>
                    <Pressable
                      style={[styles.editButton, styles.saveButton]}
                      onPress={handleSaveEdit}
                      disabled={!editText.trim()}
                    >
                      <ThemedText style={styles.saveText}>Save</ThemedText>
                    </Pressable>
                  </View>
                </>
              )}
            </Pressable>
          </Pressable>
        </Modal>
      );
    }
  )
);

MessageActionModal.displayName = "MessageActionModal";

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    maxWidth: 400,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E1E1E1",
  },
  messagePreview: {
    padding: 16,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
  },
  previewText: {
    fontSize: 14,
    fontStyle: "italic",
  },
  actions: {
    paddingVertical: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actionText: {
    marginLeft: 12,
    fontSize: 16,
  },
  deleteText: {
    color: "#FF3B30",
  },
  noActionsText: {
    padding: 16,
    textAlign: "center",
    fontSize: 14,
    opacity: 0.6,
  },
  cancelButton: {
    padding: 16,
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cancelText: {
    fontSize: 16,
    color: "#007AFF",
  },
  editInput: {
    margin: 16,
    padding: 12,
    borderRadius: 8,
    minHeight: 100,
    fontSize: 16,
    textAlignVertical: "top",
  },
  editActions: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  editButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelEditButton: {
    backgroundColor: "#E1E1E1",
  },
  saveButton: {
    backgroundColor: "#007AFF",
  },
  saveText: {
    color: "#FFF",
    fontWeight: "600",
  },
});

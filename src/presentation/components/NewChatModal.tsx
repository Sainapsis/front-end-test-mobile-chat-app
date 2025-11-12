import React, {
  forwardRef,
  useImperativeHandle,
  useState,
  useCallback,
  memo,
} from "react";
import { Modal, FlatList, StyleSheet, Pressable } from "react-native";
import { ThemedView } from "./ThemedView";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";
import { UserListItem } from "./UserListItem";
import type { User } from "@/src/core/users/domain/user";

export interface NewChatModalRef {
  open: () => void;
  close: () => void;
}

interface NewChatModalProps {
  availableUsers: User[];
  onCreateChat: (selectedUserIds: string[]) => void;
}

export const NewChatModal = memo(
  forwardRef<NewChatModalRef, NewChatModalProps>(
    ({ availableUsers, onCreateChat }, ref) => {
      const [visible, setVisible] = useState(false);
      const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

      useImperativeHandle(
        ref,
        () => ({
          open: () => {
            setVisible(true);
            setSelectedUsers([]);
          },
          close: () => {
            setVisible(false);
            setSelectedUsers([]);
          },
        }),
        []
      );

      const handleClose = useCallback(() => {
        setVisible(false);
        setSelectedUsers([]);
      }, []);

      const toggleUserSelection = useCallback((userId: string) => {
        setSelectedUsers((prev) =>
          prev.includes(userId)
            ? prev.filter((id) => id !== userId)
            : [...prev, userId]
        );
      }, []);

      const handleCreateChat = useCallback(() => {
        if (selectedUsers.length > 0) {
          onCreateChat(selectedUsers);
          setVisible(false);
          setSelectedUsers([]);
        }
      }, [selectedUsers, onCreateChat]);

      const renderUserItem = useCallback(
        ({ item }: { item: User }) => (
          <UserListItem
            user={item}
            onSelect={() => toggleUserSelection(item.id)}
            isSelected={selectedUsers.includes(item.id)}
          />
        ),
        [selectedUsers, toggleUserSelection]
      );

      const keyExtractor = useCallback((item: User) => item.id, []);

      return (
        <Modal
          animationType="slide"
          transparent={true}
          visible={visible}
          onRequestClose={handleClose}
        >
          <ThemedView style={styles.modalContainer}>
            <ThemedView style={styles.modalContent}>
              <ThemedView style={styles.modalHeader}>
                <ThemedText type="subtitle">New Chat</ThemedText>
                <Pressable onPress={handleClose}>
                  <IconSymbol name="xmark" size={24} color="#007AFF" />
                </Pressable>
              </ThemedView>

              <ThemedText style={styles.modalSubtitle}>
                Select users to chat with
              </ThemedText>

              <FlatList
                data={availableUsers}
                keyExtractor={keyExtractor}
                renderItem={renderUserItem}
                style={styles.userList}
                removeClippedSubviews={true}
              />

              <Pressable
                style={[
                  styles.createButton,
                  selectedUsers.length === 0 && styles.disabledButton,
                ]}
                onPress={handleCreateChat}
                disabled={selectedUsers.length === 0}
              >
                <ThemedText style={styles.createButtonText}>
                  Create Chat ({selectedUsers.length})
                </ThemedText>
              </Pressable>
            </ThemedView>
          </ThemedView>
        </Modal>
      );
    }
  )
);

NewChatModal.displayName = "NewChatModal";

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "90%",
    maxHeight: "80%",
    borderRadius: 10,
    padding: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalSubtitle: {
    marginBottom: 10,
  },
  userList: {
    maxHeight: 400,
  },
  createButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: "#CCCCCC",
  },
  createButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

import React from 'react';
import { View, StyleSheet, Modal, Pressable, TouchableOpacity } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { IconSymbol } from './ui/IconSymbol';

interface MessageActionsProps {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  canEdit: boolean;
  canDelete: boolean;
}

export function MessageActions({
  visible,
  onClose,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: MessageActionsProps) {
  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <ThemedView style={styles.container}>
          {canEdit && (
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => {
                // Call onEdit - it will handle closing the actions modal
                onEdit();
              }}
            >
              <IconSymbol name="pencil" size={20} color="#007AFF" />
              <ThemedText style={styles.actionText}>Edit</ThemedText>
            </TouchableOpacity>
          )}
          {canDelete && (
            <TouchableOpacity
              style={[styles.actionItem, styles.deleteAction]}
              onPress={() => {
                onDelete();
                onClose();
              }}
            >
              <IconSymbol name="trash.fill" size={20} color="#FF3B30" />
              <ThemedText style={[styles.actionText, styles.deleteText]}>
                Delete
              </ThemedText>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.actionItem}
            onPress={onClose}
          >
            <ThemedText style={styles.cancelText}>Cancel</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 8,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 10,
  },
  deleteAction: {
    borderTopWidth: 1,
    borderTopColor: '#E1E1E1',
    marginTop: 4,
  },
  actionText: {
    fontSize: 16,
    color: '#007AFF',
  },
  deleteText: {
    color: '#FF3B30',
  },
  cancelText: {
    fontSize: 16,
    color: '#8F8F8F',
    textAlign: 'center',
    fontWeight: '600',
  },
});


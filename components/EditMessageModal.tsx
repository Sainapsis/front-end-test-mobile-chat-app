import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { IconSymbol } from './ui/IconSymbol';

interface EditMessageModalProps {
  visible: boolean;
  currentText: string;
  onClose: () => void;
  onSave: (newText: string) => void;
  isLoading?: boolean;
}

export function EditMessageModal({
  visible,
  currentText,
  onClose,
  onSave,
  isLoading = false,
}: EditMessageModalProps) {
  const [editedText, setEditedText] = useState('');

  useEffect(() => {
    // Reset and set text when modal becomes visible
    if (visible) {
      setEditedText(currentText || '');
    } else {
      // Clear when modal closes
      setEditedText('');
    }
  }, [visible, currentText]);

  const handleSave = () => {
    const trimmedText = editedText.trim();
    if (trimmedText) {
      // Always save if there's text (even if unchanged, user might want to save)
      onSave(trimmedText);
    }
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.overlay} onPress={onClose} />
        <ThemedView style={styles.modalContent}>
          <View style={styles.header}>
            <ThemedText type="defaultSemiBold" style={styles.title}>
              Edit Message
            </ThemedText>
            <Pressable onPress={onClose} disabled={isLoading}>
              <IconSymbol name="xmark.circle.fill" size={24} color="#8F8F8F" />
            </Pressable>
          </View>
          <TextInput
            style={styles.input}
            value={editedText}
            onChangeText={setEditedText}
            placeholder="Edit your message..."
            multiline
            autoFocus
            editable={!isLoading}
            textAlignVertical="top"
          />
          <View style={styles.actions}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              disabled={isLoading}
            >
              <ThemedText style={styles.cancelButtonText}>Cancel</ThemedText>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.saveButton,
                (!editedText.trim() || isLoading) &&
                  styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={!editedText.trim() || isLoading}
            >
              <ThemedText style={styles.saveButtonText}>
                {isLoading ? 'Saving...' : 'Save'}
              </ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E1E1E1',
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    maxHeight: 200,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F0F0F0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  disabledButton: {
    opacity: 0.5,
  },
  cancelButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});


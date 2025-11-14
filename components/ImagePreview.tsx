import React from 'react';
import { View, StyleSheet, Image, Pressable, Dimensions } from 'react-native';
import { ThemedText } from './ThemedText';
import { IconSymbol } from './ui/IconSymbol';

interface ImagePreviewProps {
  imageUri: string;
  onCancel: () => void;
  onSend: () => void;
  isLoading?: boolean;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const PREVIEW_MAX_WIDTH = SCREEN_WIDTH * 0.8;
const PREVIEW_MAX_HEIGHT = 300;

export function ImagePreview({ imageUri, onCancel, onSend, isLoading = false }: ImagePreviewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.previewContainer}>
        <Image 
          source={{ uri: imageUri }} 
          style={styles.previewImage}
          resizeMode="contain"
        />
        <Pressable
          style={styles.cancelButton}
          onPress={onCancel}
          disabled={isLoading}
        >
          <IconSymbol name="xmark.circle.fill" size={24} color="#FF3B30" />
        </Pressable>
      </View>
      <View style={styles.actionsContainer}>
        <Pressable
          style={[styles.sendButton, isLoading && styles.disabledButton]}
          onPress={onSend}
          disabled={isLoading}
        >
          <ThemedText style={styles.sendButtonText}>
            {isLoading ? 'Sending...' : 'Send'}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#E1E1E1',
    backgroundColor: '#F9F9F9',
  },
  previewContainer: {
    position: 'relative',
    marginBottom: 10,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
  },
  previewImage: {
    width: PREVIEW_MAX_WIDTH,
    height: PREVIEW_MAX_HEIGHT,
    maxWidth: '100%',
  },
  cancelButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    padding: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.5,
  },
});


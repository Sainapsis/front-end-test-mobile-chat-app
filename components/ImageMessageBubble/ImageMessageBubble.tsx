import React, { useState } from 'react';
import { View, Image, ActivityIndicator, Modal, Pressable } from 'react-native';
import { ImageMessageBubbleProps } from './models';
import { styles } from './styles';
import ThemedText from '../ThemedText';
import { IconSymbol } from '../ui/IconSymbol';

function ImageMessageBubble({ message }: ImageMessageBubbleProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const metadata = message.metadata ? (typeof message.metadata === 'string' ? JSON.parse(message.metadata) : message.metadata) : {};
  const { uri, width, height } = metadata;

  const aspectRatio = width && height ? width / height : 1;
  const displayWidth = 200;
  const displayHeight = displayWidth / aspectRatio;

  if (!uri || hasError) {
    return (
      <View style={[styles.errorContainer, { width: displayWidth, height: 150 }]}>
        <IconSymbol name="exclamationmark.triangle.fill" size={30} color="#FF3B30" />
        <ThemedText style={styles.errorText}>Image unavailable</ThemedText>
      </View>
    );
  }

  return (
    <>
      <Pressable onPress={() => setModalVisible(true)}>
        <View style={[styles.container, { width: displayWidth, height: displayHeight }]}>
          <Image
            source={{ uri }}
            style={[styles.image, { width: displayWidth, height: displayHeight }]}
            onLoadStart={() => {
              if (uri && !uri.startsWith('file:')) {
                setIsLoading(true);
              }
            }}
            onLoadEnd={() => setIsLoading(false)}
            onError={() => setHasError(true)}
            resizeMode="cover"
          />
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#000000" />
            </View>
          )}
        </View>
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
        animationType="fade"
      >
        <Pressable style={styles.modalContainer} onPress={() => setModalVisible(false)}>
          <Image
            source={{ uri }}
            style={styles.fullScreenImage}
            resizeMode="contain"
          />
          <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
            <IconSymbol name="xmark.circle.fill" size={30} color="#FFFFFF" />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

export default ImageMessageBubble;

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Image, Dimensions, Pressable } from 'react-native';
import { ThemedText } from './ThemedText';
import { Message } from '@/hooks/useChats';
import { useColorScheme } from '@/hooks/useColorScheme';

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
  onLongPress?: () => void;
  chatParticipants?: string[]; // All participants in the chat (excluding sender)
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const MAX_IMAGE_WIDTH = SCREEN_WIDTH * 0.6;
const MAX_IMAGE_HEIGHT = 300;

export function MessageBubble({ message, isCurrentUser, onLongPress, chatParticipants = [] }: MessageBubbleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Calculate read status for messages sent by current user
  const getReadStatus = () => {
    if (!isCurrentUser || message.isDeleted) return null;
    
    const readBy = message.readBy || [];
    // Get other participants (excluding sender)
    const otherParticipants = chatParticipants.filter(id => id !== message.senderId);
    
    if (otherParticipants.length === 0) return null;
    
    // Check if all other participants have read the message
    const allRead = otherParticipants.every(participantId => readBy.includes(participantId));
    const someRead = otherParticipants.some(participantId => readBy.includes(participantId));
    
    if (allRead) return 'read'; // All recipients have read
    if (someRead) return 'partially_read'; // Some recipients have read
    return 'sent'; // Sent but not read by anyone
  };

  const readStatus = getReadStatus();

  useEffect(() => {
    // Only process if imageUri is valid (not the column name string)
    const isValidImageUri = message.imageUri && 
                            message.imageUri !== 'image_uri' && 
                            message.imageUri.trim() !== '';
    
    if (isValidImageUri) {
      Image.getSize(
        message.imageUri!,
        (width, height) => {
          const aspectRatio = width / height;
          
          let displayWidth = MAX_IMAGE_WIDTH;
          let displayHeight = MAX_IMAGE_WIDTH / aspectRatio;
          
          if (displayHeight > MAX_IMAGE_HEIGHT) {
            displayHeight = MAX_IMAGE_HEIGHT;
            displayWidth = MAX_IMAGE_HEIGHT * aspectRatio;
          }
          
          setImageDimensions({ width: displayWidth, height: displayHeight });
        },
        () => {
          // Fallback to default dimensions if getSize fails
          setImageDimensions({ width: MAX_IMAGE_WIDTH, height: MAX_IMAGE_HEIGHT });
        }
      );
    } else {
      // Clear dimensions if no image
      setImageDimensions(null);
    }
  }, [message.imageUri]);

  // Ensure we don't render images if imageUri is invalid (including the column name string)
  const hasValidImage = message.imageUri && 
                        message.imageUri !== 'image_uri' && 
                        message.imageUri.trim() !== '';

  const isDeleted = message.isDeleted === true;
  const isEdited = message.isEdited === true && !isDeleted;

  return (
    <Pressable
      style={[
        styles.container,
        isCurrentUser ? styles.selfContainer : styles.otherContainer
      ]}
      onLongPress={onLongPress}
      disabled={!onLongPress || isDeleted}
    >
      <View style={[
        styles.bubble,
        isCurrentUser 
          ? [styles.selfBubble, { backgroundColor: isDark ? '#235A4A' : '#DCF8C6' }]
          : [styles.otherBubble, { backgroundColor: isDark ? '#2A2C33' : '#FFFFFF' }],
        isDeleted && styles.deletedBubble
      ]}>
        {hasValidImage && !isDeleted ? (
          <Image 
            source={{ uri: message.imageUri }} 
            style={[
              styles.image,
              imageDimensions && {
                width: imageDimensions.width,
                height: imageDimensions.height,
              }
            ]}
            resizeMode="contain"
          />
        ) : null}
        {message.text ? (
          <ThemedText style={[
            styles.messageText,
            isCurrentUser && !isDark && !isDeleted && styles.selfMessageText,
            hasValidImage && styles.imageText,
            isDeleted && styles.deletedText
          ]}>
            {message.text}
          </ThemedText>
        ) : null}
        <View style={styles.timeContainer}>
          {isEdited && !isDeleted && (
            <ThemedText style={styles.editedIndicator}>edited</ThemedText>
          )}
          <ThemedText style={styles.timeText}>
            {formatTime(message.timestamp)}
          </ThemedText>
          {readStatus && (
            <View style={styles.readStatusContainer}>
              {readStatus === 'read' ? (
                <ThemedText style={styles.readIcon}>✓✓</ThemedText>
              ) : readStatus === 'partially_read' ? (
                <ThemedText style={styles.partialReadIcon}>✓</ThemedText>
              ) : (
                <ThemedText style={styles.sentIcon}>✓</ThemedText>
              )}
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    maxWidth: '80%',
  },
  selfContainer: {
    alignSelf: 'flex-end',
  },
  otherContainer: {
    alignSelf: 'flex-start',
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
    color: '#000000',
  },
  image: {
    maxWidth: MAX_IMAGE_WIDTH,
    maxHeight: MAX_IMAGE_HEIGHT,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F0F0F0',
  },
  imageText: {
    marginTop: 0,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    opacity: 0.7,
  },
  editedIndicator: {
    fontSize: 10,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  readStatusContainer: {
    marginLeft: 2,
  },
  readIcon: {
    fontSize: 12,
    color: '#34C759', // Green for read
    fontWeight: '600',
  },
  partialReadIcon: {
    fontSize: 12,
    color: '#8F8F8F', // Gray for partially read
    fontWeight: '600',
  },
  sentIcon: {
    fontSize: 12,
    color: '#8F8F8F', // Gray for sent
    opacity: 0.6,
  },
  deletedBubble: {
    opacity: 0.6,
  },
  deletedText: {
    fontStyle: 'italic',
    opacity: 0.7,
  },
}); 
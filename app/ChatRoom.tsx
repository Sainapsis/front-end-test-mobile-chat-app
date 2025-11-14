import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  FlatList, 
  TextInput, 
  Pressable, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppContext } from '@/hooks/AppContext';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { MessageBubble } from '@/components/MessageBubble';
import { Avatar } from '@/components/Avatar';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { ImagePreview } from '@/components/ImagePreview';
import { MessageActions } from '@/components/MessageActions';
import { EditMessageModal } from '@/components/EditMessageModal';
import { imageService } from '@/services/imageService';
import { Message } from '@/hooks/useChats';

export default function ChatRoomScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { currentUser, users, chats, sendMessage, editMessage, deleteMessage, markMessagesAsRead, loadMoreMessages } = useAppContext();
  const [messageText, setMessageText] = useState('');
  const [isSendingImage, setIsSendingImage] = useState(false);
  const [previewImageUri, setPreviewImageUri] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showActionsModal, setShowActionsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const scrollOffsetRef = useRef(0);
  const router = useRouter();
  
  const chat = chats.find(c => c.id === chatId);
  
  const chatParticipants = chat?.participants
    .filter(id => id !== currentUser?.id)
    .map(id => users.find(user => user.id === id))
    .filter(Boolean) || [];
  
  const chatName = chatParticipants.length === 1 
    ? chatParticipants[0]?.name 
    : `${chatParticipants[0]?.name || 'Unknown'} & ${chatParticipants.length - 1} other${chatParticipants.length > 1 ? 's' : ''}`;

  const handleSendMessage = async () => {
    if (messageText.trim() && currentUser && chat) {
      await sendMessage(chat.id, messageText.trim(), currentUser.id);
      setMessageText('');
    }
  };

  const handlePickImage = async () => {
    if (!currentUser || !chat) return;
    
    try {
      const processedImage = await imageService.pickAndCompressImage();
      
      if (processedImage) {
        // Show preview instead of sending immediately
        setPreviewImageUri(processedImage.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      console.error('Error picking image:', error);
    }
  };

  const handleCancelPreview = () => {
    setPreviewImageUri(null);
  };

  const handleSendImage = async () => {
    if (!previewImageUri || !currentUser || !chat) return;
    
    try {
      setIsSendingImage(true);
      // Send image with optional text if user has typed something
      await sendMessage(chat.id, messageText.trim(), currentUser.id, previewImageUri);
      setMessageText('');
      setPreviewImageUri(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to send image. Please try again.');
      console.error('Error sending image:', error);
    } finally {
      setIsSendingImage(false);
    }
  };

  const handleLongPressMessage = (message: Message) => {
    if (message.senderId === currentUser?.id && !message.isDeleted) {
      setSelectedMessage(message);
      setShowActionsModal(true);
    }
  };


  const handleSaveEdit = async (newText: string) => {
    if (!selectedMessage || !currentUser || !chat || !newText.trim()) {
      Alert.alert('Error', 'Message cannot be empty.');
      return;
    }
    
    try {
      setIsEditing(true);
      const success = await editMessage(
        selectedMessage.id,
        chat.id,
        newText.trim(),
        currentUser.id
      );
      
      if (success) {
        setShowEditModal(false);
        setSelectedMessage(null);
      } else {
        Alert.alert('Error', 'Failed to edit message. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to edit message. Please try again.');
      console.error('Error editing message:', error);
    } finally {
      setIsEditing(false);
    }
  };

  const handleDeleteMessage = async () => {
    if (!selectedMessage || !currentUser || !chat) return;
    
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const success = await deleteMessage(
                selectedMessage.id,
                chat.id,
                currentUser.id
              );
              
              if (!success) {
                Alert.alert('Error', 'Failed to delete message. Please try again.');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete message. Please try again.');
              console.error('Error deleting message:', error);
            } finally {
              setSelectedMessage(null);
              setShowActionsModal(false);
            }
          },
        },
      ]
    );
  };

  // Scroll to bottom when new messages arrive (but not when loading older messages)
  useEffect(() => {
    if (chat?.messages.length && flatListRef.current && !isLoadingMore) {
      // Only scroll if it's a new message (not pagination)
      const lastMessage = chat.messages[chat.messages.length - 1];
      if (lastMessage && lastMessage.senderId === currentUser?.id) {
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    }
  }, [chat?.messages.length, isLoadingMore, currentUser?.id]);

  // Auto-mark messages as read when viewing the chat
  useEffect(() => {
    if (chat && currentUser) {
      // Get unread messages (messages not sent by current user and not read by current user)
      const unreadMessages = chat.messages.filter(msg => 
        msg.senderId !== currentUser.id && 
        !msg.isDeleted &&
        !(msg.readBy || []).includes(currentUser.id)
      );

      if (unreadMessages.length > 0) {
        // Mark all unread messages as read
        const messageIds = unreadMessages.map(msg => msg.id);
        markMessagesAsRead(chat.id, currentUser.id, messageIds);
      }
    }
  }, [chat?.id, chat?.messages, currentUser?.id, markMessagesAsRead]);

  const handleLoadMore = async () => {
    if (!chat || isLoadingMore || !chat.hasMoreMessages || !chat.oldestMessageTimestamp) {
      return;
    }

    setIsLoadingMore(true);
    try {
      const result = await loadMoreMessages(chat.id, chat.oldestMessageTimestamp);
      // Update hasMoreMessages based on result
      if (!result.hasMore) {
        // Update chat to reflect no more messages
        // This will be handled by the loadMoreMessages function updating state
      }
    } catch (error) {
      console.error('Error loading more messages:', error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    scrollOffsetRef.current = offsetY;
    
    // Load more when scrolling near the top (within 200px)
    if (offsetY < 200 && chat?.hasMoreMessages && !isLoadingMore) {
      handleLoadMore();
    }
  };

  if (!chat || !currentUser) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ThemedText>Chat not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <StatusBar style="auto" />
      <Stack.Screen 
        options={{
          headerTitle: () => (
            <View style={styles.headerContainer}>
              <Avatar 
                user={chatParticipants[0]} 
                size={32} 
                showStatus={false}
              />
              <ThemedText type="defaultSemiBold" numberOfLines={1}>
                {chatName}
              </ThemedText>
            </View>
          ),
          headerLeft: () => (
            <Pressable onPress={() => router.back()}>
              <IconSymbol name="chevron.left" size={24} color="#007AFF" />
            </Pressable>
          ),
        }} 
      />

      <FlatList
        ref={flatListRef}
        data={chat.messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isCurrentUser={item.senderId === currentUser.id}
            onLongPress={() => handleLongPressMessage(item)}
            chatParticipants={chat.participants}
          />
        )}
        contentContainerStyle={styles.messagesContainer}
        ListEmptyComponent={() => (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>No messages yet. Say hello!</ThemedText>
          </ThemedView>
        )}
        ListHeaderComponent={
          isLoadingMore ? (
            <View style={styles.loadingMoreContainer}>
              <ActivityIndicator size="small" color="#007AFF" />
              <ThemedText style={styles.loadingMoreText}>Loading older messages...</ThemedText>
            </View>
          ) : null
        }
        onScroll={handleScroll}
        scrollEventThrottle={400}
        // Virtualization optimizations for better performance
        removeClippedSubviews={true}
        maxToRenderPerBatch={15}
        updateCellsBatchingPeriod={100}
        initialNumToRender={25}
        windowSize={21}
      />

      {previewImageUri ? (
        <ImagePreview
          imageUri={previewImageUri}
          onCancel={handleCancelPreview}
          onSend={handleSendImage}
          isLoading={isSendingImage}
        />
      ) : (
        <ThemedView style={styles.inputContainer}>
          <Pressable
            style={styles.imageButton}
            onPress={handlePickImage}
            disabled={isSendingImage}
          >
            <IconSymbol name="photo" size={24} color="#007AFF" />
          </Pressable>
          <TextInput
            style={styles.input}
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Type a message..."
            multiline
          />
          <Pressable
            style={[styles.sendButton, !messageText.trim() && styles.disabledButton]}
            onPress={handleSendMessage}
            disabled={!messageText.trim()}
          >
            <IconSymbol name="arrow.up.circle.fill" size={32} color="#007AFF" />
          </Pressable>
        </ThemedView>
      )}

      <MessageActions
        visible={showActionsModal}
        onClose={() => {
          setShowActionsModal(false);
          // Only clear selectedMessage if we're not opening edit modal
          // We'll clear it when edit modal closes instead
        }}
        onEdit={() => {
          // Close actions modal and open edit modal immediately
          setShowActionsModal(false);
          // Ensure selectedMessage is preserved and open edit modal
          if (selectedMessage) {
            setShowEditModal(true);
          }
        }}
        onDelete={handleDeleteMessage}
        canEdit={selectedMessage?.senderId === currentUser?.id && !selectedMessage?.isDeleted && !selectedMessage?.imageUri}
        canDelete={selectedMessage?.senderId === currentUser?.id && !selectedMessage?.isDeleted}
      />

      <EditMessageModal
        visible={showEditModal && !!selectedMessage}
        currentText={selectedMessage?.text || ''}
        onClose={() => {
          setShowEditModal(false);
          setSelectedMessage(null);
        }}
        onSave={handleSaveEdit}
        isLoading={isEditing}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  messagesContainer: {
    padding: 10,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  loadingMoreText: {
    fontSize: 12,
    color: '#8F8F8F',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#E1E1E1',
  },
  imageButton: {
    marginRight: 10,
    marginBottom: 5,
    padding: 4,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E1E1E1',
    borderRadius: 20,
    padding: 10,
    maxHeight: 100,
    backgroundColor: '#F9F9F9',
  },
  sendButton: {
    marginLeft: 10,
    marginBottom: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
}); 
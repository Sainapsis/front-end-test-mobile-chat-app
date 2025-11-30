import React, { useState, useEffect, useCallback } from 'react';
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
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { StatusBar } from 'expo-status-bar';
import { useUser } from '@/hooks/useUser';
import { useChats, Message } from '@/hooks/useChats';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { ContextMenuState } from '@/models/ContextMenu';
import {
  Avatar,
  MessageBubble,
  MessageContextMenu,
  ThemedText,
  ThemedView,
  IconSymbol
} from '@/components';

export default function ChatRoomScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { currentUser, users } = useUser();
  const { chats, sendMessage, loadMoreMessages, markAsRead, deleteMessage, editMessage } = useChats(currentUser?.id || null);
  const [messageText, setMessageText] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    message: null,
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const router = useRouter();
  const flatListRef = React.useRef<FlatList>(null);
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  const chat = chats.find(c => c.id === chatId);

  useEffect(() => {
    if (chat?.messages.length && currentUser) {
      const latestMessage = chat.messages[0];
      // If the latest message is from the current user, scroll to bottom
      if (latestMessage.senderId === currentUser.id) {
        // Small timeout to ensure list has updated
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 100);
      }
    }
  }, [chat?.messages, currentUser]);

  useEffect(() => {
    if (chat && currentUser) {
      const hasUnread = chat.messages.some(
        m => m.senderId !== currentUser.id && m.status !== 'read'
      );

      if (hasUnread) {
        markAsRead(chat.id, currentUser.id);
      }
    }
  }, [chat?.messages, chatId, currentUser]);

  const chatParticipants = chat?.participants
    .filter(id => id !== currentUser?.id)
    .map(id => users.find(user => user.id === id))
    .filter(Boolean) || [];

  const chatName = chatParticipants.length === 1
    ? chatParticipants[0]?.name
    : `${chatParticipants[0]?.name || 'Unknown'} & ${chatParticipants.length - 1} other${chatParticipants.length > 1 ? 's' : ''}`;

  const handleEditMessage = useCallback((message: Message) => {
    setEditingMessageId(message.id);
    setMessageText(message.text);
    setContextMenu(prev => ({ ...prev, visible: false }));
  }, []);

  const handleDeleteMessage = useCallback(async (message: Message) => {
    setContextMenu(prev => ({ ...prev, visible: false }));
    Alert.alert(
      'Eliminar mensaje',
      '¿Estás seguro de que quieres eliminar este mensaje?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (chat) {
              await deleteMessage(chat.id, message.id);
            }
          }
        }
      ]
    );
  }, [chat, deleteMessage]);

  const handleMessageLongPress = useCallback((message: Message, position: { x: number, y: number }) => {
    setContextMenu({
      visible: true,
      x: position.x,
      y: position.y,
      message,
    });
  }, []);

  const cancelEdit = () => {
    setEditingMessageId(null);
    setMessageText('');
  };

  const handleImagePick = async () => {
    if (!chat || !currentUser) return;

    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert("Permission to access camera roll is required!");
        return;
      }

      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
      });

      if (pickerResult.canceled) {
        return;
      }

      const asset = pickerResult.assets[0];

      // 1. Compress/Resize
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );

      // 2. Save to persistent storage
      const fileName = `msg_img_${Date.now()}.jpg`;
      const newPath = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.copyAsync({
        from: manipulatedImage.uri,
        to: newPath
      });

      // 3. Send message
      await sendMessage(
        chat.id,
        '📷 Image',
        currentUser.id,
        'image',
        {
          uri: newPath,
          width: manipulatedImage.width,
          height: manipulatedImage.height,
        }
      );

    } catch (error) {
      console.error('Error picking/sending image:', error);
      Alert.alert('Error sending image');
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !currentUser || !chat) return;

    if (editingMessageId) {
      const success = await editMessage(chat.id, editingMessageId, messageText.trim());
      if (success) {
        setEditingMessageId(null);
        setMessageText('');
      }
    } else {
      sendMessage(chat.id, messageText.trim(), currentUser.id);
      setMessageText('');
    }
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || !chat || chat.messages.length < 20) return;

    const oldestMessage = chat.messages[chat.messages.length - 1];
    if (!oldestMessage) return;

    setIsLoadingMore(true);
    try {
      await loadMoreMessages(chat.id, oldestMessage.timestamp);
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (!chat || !currentUser) {
    return (
      <ThemedView style={styles.centerContainer}>
        <ThemedText>Chat not found</ThemedText>
      </ThemedView>
    );
  }

  const renderItem = useCallback(({ item }: { item: Message }) => (
    <MessageBubble
      message={item}
      isCurrentUser={item.senderId === currentUser?.id}
      onLongPress={handleMessageLongPress}
    />
  ), [currentUser?.id, handleMessageLongPress]);

  const keyExtractor = useCallback((item: Message) => item.id, []);

  const inputBackgroundColor = colorScheme === 'dark' ? '#2C2C2E' : '#F9F9F9';
  const inputBorderColor = colorScheme === 'dark' ? '#3A3A3C' : '#E1E1E1';
  const placeholderTextColor = '#8E8E93';

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <StatusBar style="auto" />
      <Stack.Screen
        options={{
          headerStyle: {
            backgroundColor: themeColors.background,
          },
          headerShadowVisible: false,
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
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.messagesContainer}
        inverted
        initialNumToRender={15}
        maxToRenderPerBatch={10}
        windowSize={5} // Reduced for memory optimization
        removeClippedSubviews={true}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5} // Increased for smoother loading
        maintainVisibleContentPosition={{
          minIndexForVisible: 0,
        }}
        ListFooterComponent={isLoadingMore ? <View style={{ padding: 10 }}><ActivityIndicator size="small" /></View> : null}
        ListEmptyComponent={() => (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText>No messages yet. Say hello!</ThemedText>
          </ThemedView>
        )}
      />

      <ThemedView style={[styles.inputContainer, { borderTopColor: inputBorderColor }]}>
        {editingMessageId ? (
          <Pressable
            style={styles.attachButton}
            onPress={cancelEdit}
          >
            <IconSymbol name="xmark.circle.fill" size={30} color="#FF3B30" />
          </Pressable>
        ) : (
          <Pressable
            style={styles.attachButton}
            onPress={handleImagePick}
          >
            <IconSymbol name="plus" size={30} color="#007AFF" />
          </Pressable>
        )}
        <TextInput
          style={[styles.input, {
            backgroundColor: inputBackgroundColor,
            borderColor: inputBorderColor,
            color: themeColors.text
          }]}
          value={messageText}
          onChangeText={setMessageText}
          placeholder={editingMessageId ? "Edit message..." : "Type a message..."}
          placeholderTextColor={placeholderTextColor}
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

      <MessageContextMenu
        visible={contextMenu.visible}
        position={{ x: contextMenu.x, y: contextMenu.y }}
        onEdit={() => contextMenu.message && handleEditMessage(contextMenu.message)}
        onDelete={() => contextMenu.message && handleDeleteMessage(contextMenu.message)}
        onClose={() => setContextMenu(prev => ({ ...prev, visible: false }))}
        canEdit={contextMenu.message?.type === 'text'}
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
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    paddingBottom: 20,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#E1E1E1',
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
  attachButton: {
    marginRight: 10,
    marginBottom: 5,
  },
  sendButton: {
    marginLeft: 10,
    marginBottom: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
}); 
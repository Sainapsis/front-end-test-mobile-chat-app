import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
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
import { MessageType, MessageStatus } from '@/constants/AppConstants';
import { ContextMenuState } from '@/models/ContextMenu';
import {
  Avatar,
  MessageBubble,
  MessageContextMenu,
  ThemedText,
  ThemedView,
  IconSymbol,
  ChatInput
} from '@/components';

export default function ChatRoomScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const { currentUser, users } = useUser();
  const { chats, sendMessage, loadMoreMessages, markAsRead, deleteMessage, editMessage } = useChats(currentUser?.id || null);
  const [initialInputText, setInitialInputText] = useState('');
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

  const chat = useMemo(() => chats.find(c => c.id === chatId), [chats, chatId]);

  useEffect(() => {
    if (chat?.messages.length && currentUser) {
      const latestMessage = chat.messages[0];
      if (latestMessage.senderId === currentUser.id) {
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        }, 100);
      }
    }
  }, [chat?.messages, currentUser]);

  useEffect(() => {
    if (chat && currentUser) {
      const hasUnread = chat.messages.some(
        m => m.senderId !== currentUser.id && m.status !== MessageStatus.READ
      );

      if (hasUnread) {
        markAsRead(chat.id, currentUser.id);
      }
    }
  }, [chat?.messages, chatId, currentUser]);

  const chatParticipants = useMemo(() => {
    return chat?.participants
      .filter(id => id !== currentUser?.id)
      .map(id => users.find(user => user.id === id))
      .filter(Boolean) || [];
  }, [chat?.participants, currentUser?.id, users]);

  const chatName = useMemo(() => {
    if (chatParticipants.length === 1) {
      return chatParticipants[0]?.name;
    }
    return `${chatParticipants[0]?.name || 'Unknown'} & ${chatParticipants.length - 1} other${chatParticipants.length > 1 ? 's' : ''}`;
  }, [chatParticipants]);

  const handleEditMessage = useCallback((message: Message) => {
    setEditingMessageId(message.id);
    setInitialInputText(message.text);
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
            await deleteMessage(chatId, message.id);
          }
        }
      ]
    );
  }, [chatId, deleteMessage]);

  const handleMessageLongPress = useCallback((message: Message, position: { x: number, y: number }) => {
    setContextMenu({
      visible: true,
      x: position.x,
      y: position.y,
      message,
    });
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingMessageId(null);
    setInitialInputText('');
  }, []);

  const handleImagePick = useCallback(async () => {
    if (!chatId || !currentUser) return;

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

      const manipulatedImage = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );

      const fileName = `msg_img_${Date.now()}.jpg`;
      const newPath = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.copyAsync({
        from: manipulatedImage.uri,
        to: newPath
      });

      await sendMessage(
        chatId,
        '📷 Image',
        currentUser.id,
        MessageType.IMAGE,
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
  }, [chatId, currentUser, sendMessage]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim() || !currentUser || !chatId) return;

    if (editingMessageId) {
      const success = await editMessage(chatId, editingMessageId, text.trim());
      if (success) {
        setEditingMessageId(null);
        setInitialInputText('');
      }
    } else {
      sendMessage(chatId, text.trim(), currentUser.id);
    }
  }, [chatId, currentUser, editingMessageId, editMessage, sendMessage]);

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !chat || chat.messages.length < 20) return;

    const oldestMessage = chat.messages[chat.messages.length - 1];
    if (!oldestMessage) return;

    setIsLoadingMore(true);
    try {
      await loadMoreMessages(chatId, oldestMessage.timestamp);
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [chat, isLoadingMore, loadMoreMessages, chatId]);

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

  const headerTitle = useCallback(() => (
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
  ), [chatParticipants, chatName]);

  const headerLeft = useCallback(() => (
    <Pressable onPress={() => router.back()}>
      <IconSymbol name="chevron.left" size={24} color="#007AFF" />
    </Pressable>
  ), [router]);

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
          headerTitle: headerTitle,
          headerLeft: headerLeft,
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
        windowSize={5}
        removeClippedSubviews={true}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        maintainVisibleContentPosition={{
          minIndexForVisible: 0,
        }}
        ListFooterComponent={isLoadingMore ? <View style={{ padding: 10 }}><ActivityIndicator size="small" /></View> : null}
        ListEmptyComponent={() => (
          <ThemedView style={[styles.emptyContainer, { transform: [{ scaleY: -1 }] }]}>
            <ThemedText>No messages yet. Say hello!</ThemedText>
          </ThemedView>
        )}
      />

      <ChatInput
        onSend={handleSendMessage}
        onImagePick={handleImagePick}
        initialText={initialInputText}
        isEditing={!!editingMessageId}
        onCancelEdit={cancelEdit}
      />

      <MessageContextMenu
        visible={contextMenu.visible}
        position={{ x: contextMenu.x, y: contextMenu.y }}
        onEdit={() => contextMenu.message && handleEditMessage(contextMenu.message)}
        onDelete={() => contextMenu.message && handleDeleteMessage(contextMenu.message)}
        onClose={() => setContextMenu(prev => ({ ...prev, visible: false }))}
        canEdit={contextMenu.message?.type === MessageType.TEXT}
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
}); 
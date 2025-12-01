import { ChatService } from '../ChatService';
import { db } from '../../database/db';
import { MessageStatus, MessageType } from '../../constants/AppConstants';

jest.mock('../../database/db', () => ({
  db: {
    select: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    query: {
      chatParticipants: {
        findMany: jest.fn(),
      },
    },
  },
}));

const mockChain = {
  from: jest.fn(),
  where: jest.fn(),
  orderBy: jest.fn(),
  limit: jest.fn(),
  set: jest.fn(),
};

(db.select as jest.Mock).mockReturnValue(mockChain);
(db.update as jest.Mock).mockReturnValue(mockChain);
(db.delete as jest.Mock).mockReturnValue(mockChain);
mockChain.from.mockReturnValue(mockChain);
mockChain.where.mockReturnValue(mockChain);
mockChain.orderBy.mockReturnValue(mockChain);
mockChain.limit.mockReturnValue(mockChain);
mockChain.set.mockReturnValue(mockChain);

describe('ChatService', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (db.select as jest.Mock).mockReturnValue(mockChain);
    (db.update as jest.Mock).mockReturnValue(mockChain);
    (db.delete as jest.Mock).mockReturnValue(mockChain);
    mockChain.from.mockReturnValue(mockChain);
    mockChain.where.mockReturnValue(mockChain);
    mockChain.orderBy.mockReturnValue(mockChain);
    mockChain.limit.mockReturnValue(mockChain);
    mockChain.set.mockReturnValue(mockChain);
  });

  describe('getUserChats', () => {
    it('should return empty array if no chats found', async () => {
      (db.query.chatParticipants.findMany as jest.Mock).mockResolvedValue([]);

      const result = await ChatService.getUserChats('user1');
      expect(result).toEqual([]);
    });

    it('should return transformed chats with messages and participants', async () => {
      const mockData = [
        {
          chat: {
            id: 'chat1',
            participants: [{ userId: 'user1' }, { userId: 'user2' }],
            messages: [
              {
                id: 'msg1',
                senderId: 'user2',
                text: 'Hello',
                timestamp: 1000,
                status: MessageStatus.READ,
                type: MessageType.TEXT,
                metadata: null,
                isDeleted: false,
                isEdited: false,
              },
            ],
          },
        },
      ];

      (db.query.chatParticipants.findMany as jest.Mock).mockResolvedValue(mockData);

      const result = await ChatService.getUserChats('user1');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('chat1');
      expect(result[0].participants).toEqual(['user1', 'user2']);
      expect(result[0].lastMessage?.text).toBe('Hello');
    });

    it('should handle missing chat data gracefully', async () => {
      const mockData = [
        { chat: null },
        {
          chat: {
            id: 'chat2',
            participants: [{ userId: 'user3' }],
            messages: [],
          },
        },
      ];

      (db.query.chatParticipants.findMany as jest.Mock).mockResolvedValue(mockData);

      const result = await ChatService.getUserChats('user1');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('chat2');
    });

    it('should handle errors gracefully', async () => {
      (db.query.chatParticipants.findMany as jest.Mock).mockRejectedValue(new Error('DB Error'));
      await expect(ChatService.getUserChats('user1')).rejects.toThrow('DB Error');
    });
  });

  describe('getMessages', () => {
    it('should return messages for a chat', async () => {
      const mockMessages = [
        {
          id: 'msg1',
          chatId: 'chat1',
          senderId: 'user1',
          text: 'Hello',
          timestamp: 1000,
          status: MessageStatus.SENT,
          type: MessageType.TEXT,
          metadata: null,
          isDeleted: false,
          isEdited: false,
        },
      ];

      mockChain.limit.mockResolvedValue(mockMessages);

      const result = await ChatService.getMessages('chat1');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('msg1');
      expect(result[0].text).toBe('Hello');
    });

    it('should filter by timestamp if provided', async () => {
      mockChain.limit.mockResolvedValue([]);
      await ChatService.getMessages('chat1', 20, 1000);
      expect(mockChain.where).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      mockChain.limit.mockRejectedValue(new Error('DB Error'));
      await expect(ChatService.getMessages('chat1')).rejects.toThrow('DB Error');
    });
  });

  describe('getExistingChatByParticipants', () => {
    it('should return null if participant list is empty', async () => {
      const result = await ChatService.getExistingChatByParticipants([]);
      expect(result).toBeNull();
    });

    it('should return null if no chat contains the first user', async () => {
      mockChain.where.mockResolvedValueOnce([]);

      const result = await ChatService.getExistingChatByParticipants(['user1', 'user2']);
      expect(result).toBeNull();
    });

    it('should return null if chat participants do not match exactly', async () => {
      mockChain.where.mockResolvedValueOnce([{ chatId: 'chat1' }]);

      mockChain.where.mockResolvedValueOnce([
        { userId: 'user1', chatId: 'chat1' },
        { userId: 'user3', chatId: 'chat1' }
      ]);

      const result = await ChatService.getExistingChatByParticipants(['user1', 'user2']);
      expect(result).toBeNull();
    });

    it('should return existing chat if participants match exactly', async () => {
      mockChain.where.mockResolvedValueOnce([{ chatId: 'chat1' }]);

      mockChain.where.mockResolvedValueOnce([
        { userId: 'user1', chatId: 'chat1' },
        { userId: 'user2', chatId: 'chat1' }
      ]);

      mockChain.limit.mockResolvedValueOnce([]);

      const result = await ChatService.getExistingChatByParticipants(['user1', 'user2']);

      expect(result).not.toBeNull();
      expect(result?.id).toBe('chat1');
      expect(result?.participants).toEqual(['user1', 'user2']);
    });

    it('should return existing chat with last message', async () => {
      mockChain.where.mockResolvedValueOnce([{ chatId: 'chat1' }]);

      mockChain.where.mockResolvedValueOnce([
        { userId: 'user1', chatId: 'chat1' },
        { userId: 'user2', chatId: 'chat1' }
      ]);

      const mockMessages = [
        {
          id: 'msg1',
          chatId: 'chat1',
          senderId: 'user1',
          text: 'Hello',
          timestamp: 1000,
          status: MessageStatus.SENT,
          type: MessageType.TEXT,
          metadata: null,
          isDeleted: false,
          isEdited: false,
        }
      ];
      mockChain.limit.mockResolvedValueOnce(mockMessages);

      const result = await ChatService.getExistingChatByParticipants(['user1', 'user2']);

      expect(result).not.toBeNull();
      expect(result?.lastMessage).toBeDefined();
      expect(result?.lastMessage?.text).toBe('Hello');
    });

    it('should handle errors', async () => {
      mockChain.where.mockRejectedValue(new Error('DB Error'));
      await expect(ChatService.getExistingChatByParticipants(['user1'])).rejects.toThrow('DB Error');
    });
  });

  describe('createChat', () => {
    it('should return null if current user is not in participants', async () => {
      const result = await ChatService.createChat('user1', ['user2', 'user3']);
      expect(result).toBeNull();
    });

    it('should return existing chat if it already exists', async () => {
      const mockExistingChat = {
        id: 'existing-chat',
        participants: ['user1', 'user2'],
        messages: [],
      };

      const spy = jest.spyOn(ChatService, 'getExistingChatByParticipants').mockResolvedValueOnce(mockExistingChat as any);

      const result = await ChatService.createChat('user1', ['user1', 'user2']);

      expect(spy).toHaveBeenCalledWith(['user1', 'user2']);
      expect(result).toEqual(mockExistingChat);
      expect(db.insert).not.toHaveBeenCalled();

      spy.mockRestore();
    });

    it('should create new chat if it does not exist', async () => {
      const spy = jest.spyOn(ChatService, 'getExistingChatByParticipants').mockResolvedValueOnce(null);

      const mockValues = { values: jest.fn().mockResolvedValue(undefined) };
      (db.insert as jest.Mock).mockReturnValue(mockValues);

      const result = await ChatService.createChat('user1', ['user1', 'user2']);

      expect(spy).toHaveBeenCalledWith(['user1', 'user2']);
      expect(db.insert).toHaveBeenCalledTimes(3);
      expect(result).not.toBeNull();
      expect(result?.participants).toEqual(['user1', 'user2']);

      spy.mockRestore();
    });

    it('should handle errors', async () => {
      jest.spyOn(ChatService, 'getExistingChatByParticipants').mockRejectedValue(new Error('DB Error'));
      await expect(ChatService.createChat('user1', ['user1', 'user2'])).rejects.toThrow('DB Error');
    });
  });

  describe('sendMessage', () => {
    it('should return null if text is empty for text message', async () => {
      const result = await ChatService.sendMessage('chat1', '   ', 'user1');
      expect(result).toBeNull();
    });

    it('should create and return new message', async () => {
      const mockValues = { values: jest.fn().mockResolvedValue(undefined) };
      (db.insert as jest.Mock).mockReturnValue(mockValues);

      const result = await ChatService.sendMessage('chat1', 'Hello', 'user1');

      expect(db.insert).toHaveBeenCalled();
      expect(result).not.toBeNull();
      expect(result?.text).toBe('Hello');
      expect(result?.senderId).toBe('user1');
    });

    it('should handle errors', async () => {
      const mockValues = { values: jest.fn().mockRejectedValue(new Error('DB Error')) };
      (db.insert as jest.Mock).mockReturnValue(mockValues);

      await expect(ChatService.sendMessage('chat1', 'Hello', 'user1')).rejects.toThrow('DB Error');
    });
  });

  describe('markMessagesAsRead', () => {
    it('should update message status', async () => {
      await ChatService.markMessagesAsRead('chat1', 'user1');
      expect(db.update).toHaveBeenCalled();
      expect(mockChain.set).toHaveBeenCalledWith({ status: MessageStatus.READ });
    });

    it('should handle errors', async () => {
      mockChain.set.mockReturnValue({ where: jest.fn().mockRejectedValue(new Error('DB Error')) });
      await expect(ChatService.markMessagesAsRead('chat1', 'user1')).rejects.toThrow('DB Error');
    });
  });

  describe('deleteMessage', () => {
    it('should soft delete message', async () => {
      await ChatService.deleteMessage('msg1');
      expect(db.update).toHaveBeenCalled();
      expect(mockChain.set).toHaveBeenCalledWith({ isDeleted: true });
    });

    it('should handle errors', async () => {
      mockChain.set.mockReturnValue({ where: jest.fn().mockRejectedValue(new Error('DB Error')) });
      await expect(ChatService.deleteMessage('msg1')).rejects.toThrow('DB Error');
    });
  });

  describe('editMessage', () => {
    it('should update message text and edited status', async () => {
      await ChatService.editMessage('msg1', 'New text');
      expect(db.update).toHaveBeenCalled();
      expect(mockChain.set).toHaveBeenCalledWith({ text: 'New text', isEdited: true });
    });

    it('should handle errors', async () => {
      mockChain.set.mockReturnValue({ where: jest.fn().mockRejectedValue(new Error('DB Error')) });
      await expect(ChatService.editMessage('msg1', 'New text')).rejects.toThrow('DB Error');
    });
  });

  describe('deleteChat', () => {
    it('should delete chat and related data', async () => {
      await ChatService.deleteChat('chat1');
      expect(db.delete).toHaveBeenCalledTimes(3);
    });

    it('should handle errors', async () => {
      (db.delete as jest.Mock).mockReturnValue({ where: jest.fn().mockRejectedValue(new Error('DB Error')) });
      await expect(ChatService.deleteChat('chat1')).rejects.toThrow('DB Error');
    });
  });
});

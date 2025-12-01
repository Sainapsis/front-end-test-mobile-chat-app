import { UserService } from '../UserService';
import { db } from '../../database/db';
import { UserStatus } from '../../constants/AppConstants';

jest.mock('../../database/db', () => ({
  db: {
    select: jest.fn(),
  },
}));

const mockChain = {
  from: jest.fn(),
  where: jest.fn(),
};

(db.select as jest.Mock).mockReturnValue(mockChain);
mockChain.from.mockReturnValue(mockChain);
mockChain.where.mockReturnValue(mockChain);

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (db.select as jest.Mock).mockReturnValue(mockChain);
    mockChain.from.mockReturnValue(mockChain);
    mockChain.where.mockReturnValue(mockChain);
  });

  describe('getUsers', () => {
    it('should return all users', async () => {
      const mockUsers = [
        { id: '1', name: 'User 1', avatar: 'avatar1', status: UserStatus.ONLINE },
        { id: '2', name: 'User 2', avatar: 'avatar2', status: UserStatus.OFFLINE },
      ];

      mockChain.from.mockResolvedValue(mockUsers);

      const result = await UserService.getUsers();
      expect(result).toEqual(mockUsers);
      expect(db.select).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      mockChain.from.mockRejectedValue(new Error('DB Error'));

      await expect(UserService.getUsers()).rejects.toThrow('DB Error');
    });
  });

  describe('getUserById', () => {
    it('should return user if found', async () => {
      const mockUser = { id: '1', name: 'User 1', avatar: 'avatar1', status: UserStatus.ONLINE };
      mockChain.where.mockResolvedValue([mockUser]);

      const result = await UserService.getUserById('1');
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      mockChain.where.mockResolvedValue([]);

      const result = await UserService.getUserById('999');
      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      mockChain.where.mockRejectedValue(new Error('DB Error'));

      await expect(UserService.getUserById('1')).rejects.toThrow('DB Error');
    });
  });
});

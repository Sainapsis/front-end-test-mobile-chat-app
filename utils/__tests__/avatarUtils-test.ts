import { getAvatarColor, getInitials } from '../avatarUtils';

describe('avatarUtils', () => {
  describe('getAvatarColor', () => {
    it('returns default color if no identifier provided', () => {
      expect(getAvatarColor(undefined)).toBe('#C0C0C0');
      expect(getAvatarColor('')).toBe('#C0C0C0');
    });

    it('returns consistent color for same identifier', () => {
      const id = 'user-123';
      const color1 = getAvatarColor(id);
      const color2 = getAvatarColor(id);
      expect(color1).toBe(color2);
    });

    it('returns different colors for different identifiers', () => {
      const color1 = getAvatarColor('user-1');
      const color2 = getAvatarColor('user-2');
      expect(color1).not.toBe(color2);
    });

    it('returns valid hex color', () => {
      const color = getAvatarColor('test');
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });

  describe('getInitials', () => {
    it('returns ? if no name provided', () => {
      expect(getInitials(undefined)).toBe('?');
      expect(getInitials('')).toBe('?');
    });

    it('returns first letter for single name', () => {
      expect(getInitials('John')).toBe('J');
      expect(getInitials('alice')).toBe('A');
    });

    it('returns first and last initials for full name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Alice Bob Charlie')).toBe('AC');
    });

    it('handles extra spaces correctly', () => {
      expect(getInitials('John  Doe')).toBe('JD'); 
    });
  });
});

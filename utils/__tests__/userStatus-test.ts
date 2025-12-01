import { getStatusColor, STATUS_COLORS } from '../userStatus';
import { UserStatus } from '../../constants/AppConstants';

describe('userStatus utils', () => {
  it('returns correct color for online status', () => {
    expect(getStatusColor(UserStatus.ONLINE)).toBe(STATUS_COLORS[UserStatus.ONLINE]);
  });

  it('returns correct color for away status', () => {
    expect(getStatusColor(UserStatus.AWAY)).toBe(STATUS_COLORS[UserStatus.AWAY]);
  });

  it('returns correct color for offline status', () => {
    expect(getStatusColor(UserStatus.OFFLINE)).toBe(STATUS_COLORS[UserStatus.OFFLINE]);
  });

  it('returns online color as fallback for unknown status', () => {
    expect(getStatusColor('unknown')).toBe(STATUS_COLORS[UserStatus.ONLINE]);
  });

  it('returns offline color if status is undefined/empty', () => {
    expect(getStatusColor(undefined)).toBe(STATUS_COLORS[UserStatus.OFFLINE]);
    expect(getStatusColor('')).toBe(STATUS_COLORS[UserStatus.OFFLINE]);
  });
});

import React from 'react';
import renderer from 'react-test-renderer';
import UserListItem from '../UserListItem/UserListItem';
import { UserStatus } from '@/constants/AppConstants';

jest.mock('@/hooks', () => ({
  useColorScheme: () => 'light',
}));

jest.mock('../Avatar', () => 'Avatar');
jest.mock('../ThemedText', () => 'ThemedText');

describe('UserListItem', () => {
  const mockUser = {
    id: '1',
    name: 'Test User',
    avatar: 'test.jpg',
    status: UserStatus.ONLINE,
  };

  it('renders correctly', () => {
    const tree = renderer.create(
      <UserListItem user={mockUser} />
    ).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('renders correctly when selected', () => {
    const tree = renderer.create(
      <UserListItem user={mockUser} isSelected={true} />
    ).toJSON();
    expect(tree).toMatchSnapshot();
  });
});

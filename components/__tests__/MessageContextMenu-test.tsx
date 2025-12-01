import React from 'react';
import renderer from 'react-test-renderer';
import MessageContextMenu from '../MessageContextMenu/MessageContextMenu';

jest.mock('@/hooks', () => ({
  useColorScheme: () => 'light',
  useThemeColor: () => '#11181C',
}));

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  const View = require('react-native').View;
  return {
    ...Reanimated,
    FadeIn: { duration: jest.fn(() => ({})) },
    FadeOut: { duration: jest.fn(() => ({})) },
    ZoomIn: { duration: jest.fn(() => ({})) },
    ZoomOut: { duration: jest.fn(() => ({})) },
    View: View,
  };
});

jest.mock('../ui/IconSymbol', () => ({
  IconSymbol: 'IconSymbol'
}));

describe('MessageContextMenu', () => {
  const mockOnClose = jest.fn();
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();
  const defaultProps = {
    visible: true,
    position: { x: 100, y: 100 },
    onClose: mockOnClose,
    onEdit: mockOnEdit,
    onDelete: mockOnDelete,
    canEdit: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly when visible', () => {
    const tree = renderer.create(<MessageContextMenu {...defaultProps} />).toJSON();
    expect(tree).toMatchSnapshot();
  });

  it('returns null when not visible', () => {
    const tree = renderer.create(<MessageContextMenu {...defaultProps} visible={false} />).toJSON();
    expect(tree).toBeNull();
  });

  it('renders without edit option when canEdit is false', () => {
    const tree = renderer.create(
      <MessageContextMenu {...defaultProps} canEdit={false} />
    ).toJSON();
    expect(tree).toMatchSnapshot();
  });
});

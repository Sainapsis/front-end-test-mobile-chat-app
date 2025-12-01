import React, { useMemo, memo } from 'react';
import { View, Pressable } from 'react-native';
import { UserListItemProps } from './models';
import Avatar from '../Avatar';
import ThemedText from '../ThemedText';
import { styles } from './styles';
import { useColorScheme } from '@/hooks/useColorScheme';

function UserListItem({ user, onSelect, isSelected }: UserListItemProps) {
  const colorScheme = useColorScheme();

  const handlePress = () => {
    if (onSelect) {
      onSelect(user);
    }
  };

  const cardStyle = useMemo(() => ({
    backgroundColor: colorScheme === 'dark' ? '#1E1E1E' : '#FFFFFF',
    shadowColor: colorScheme === 'dark' ? '#000' : '#888',
  }), [colorScheme]);

  return (
    <Pressable
      style={[styles.container, cardStyle, isSelected && styles.selectedContainer]}
      onPress={handlePress}
    >
      <Avatar user={user} size={50} />
      <View style={styles.infoContainer}>
        <ThemedText type="defaultSemiBold">{user.name}</ThemedText>
        <ThemedText style={styles.statusText}>
          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

export default memo(UserListItem);
import React from 'react';
import { View } from 'react-native';
import { styles } from './styles';
import { AvatarProps } from './models';
import ThemedText from '../ThemedText';
import { getStatusColor } from '@/utils/userStatus';
import { getAvatarColor, getInitials } from '@/utils/avatarUtils';


function Avatar({ user, size = 40, showStatus = true }: AvatarProps) {
  const backgroundColor = getAvatarColor(user?.id || user?.name);
  const initials = getInitials(user?.name);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.avatar,
          { width: size, height: size, borderRadius: size / 2, backgroundColor }
        ]}
      >
        <ThemedText style={[
          styles.initials,
          { fontSize: size * 0.4, lineHeight: size * 0.5 }
        ]}>
          {initials}
        </ThemedText>
      </View>
      {showStatus && user?.status && (
        <View
          style={[
            styles.statusIndicator,
            {
              backgroundColor: getStatusColor(user.status),
              width: size / 4,
              height: size / 4,
              borderRadius: size / 8,
              right: 0,
              bottom: 0,
            },
          ]}
        />
      )}
    </View>
  );
}

export default Avatar;
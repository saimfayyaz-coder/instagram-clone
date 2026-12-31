import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/shared/ui';
import { useTheme } from '@/shared/hooks/useTheme';
import { avatarSize, sizes } from '@/shared/theme';

export interface PresenceAvatarProps {
  uri: string | null;
  size: number;
  isActive: boolean;
  onPress?: () => void;
}

// An avatar with Instagram's green dot while the person is active
export const PresenceAvatar: React.FC<PresenceAvatarProps> = ({ uri, size, isActive, onPress }) => {
  const { theme } = useTheme();
  const dot = size >= avatarSize.listItem ? sizes.presenceDot : sizes.presenceDotSm;

  return (
    <View>
      <Avatar uri={uri} size={size} onPress={onPress} />
      {isActive && (
        <View
          style={[
            styles.dot,
            {
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              backgroundColor: theme.colors.online,
              borderColor: theme.colors.bgPrimary,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    bottom: 0,
    end: 0,
    borderWidth: 2,
  },
});

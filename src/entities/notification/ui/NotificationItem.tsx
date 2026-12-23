import React, { memo, useCallback } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Avatar, Row, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { avatarSize, borderRadius, layout, sizes } from '@/shared/theme';
import { ACCESSIBILITY_ROLES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { formatRelativeTime } from '@/shared/lib/formatters';
import { NOTIFICATION_TYPES } from '../model/constants';
import { AppNotification } from '../model/types';

export interface NotificationItemProps {
  notification: AppNotification;
  onPress: (notification: AppNotification) => void;
  onPressSender: (notification: AppNotification) => void;
  // Shown instead of the post thumbnail, e.g. a Follow button
  right?: React.ReactNode;
}

const messageFor = (t: TFunction, notification: AppNotification): string => {
  switch (notification.type) {
    case NOTIFICATION_TYPES.POST_LIKE:
      return t(TRANSLATION_KEYS.NOTIFICATIONS_LIKED);
    case NOTIFICATION_TYPES.POST_COMMENT:
      return t(TRANSLATION_KEYS.NOTIFICATIONS_COMMENTED, { text: notification.comment?.text ?? '' });
    case NOTIFICATION_TYPES.USER_FOLLOW:
      return t(TRANSLATION_KEYS.NOTIFICATIONS_FOLLOWED);
  }
};

export const NotificationItem: React.FC<NotificationItemProps> = memo(
  ({ notification, onPress, onPressSender, right }) => {
    const { t } = useTranslation();
    const { theme } = useTheme();
    const { sender, post } = notification;
    const message = messageFor(t, notification);
    const time = formatRelativeTime(t, notification.createdAt);

    const handlePress = useCallback(() => onPress(notification), [notification, onPress]);
    const handlePressSender = useCallback(
      () => onPressSender(notification),
      [notification, onPressSender],
    );

    return (
      <Touchable
        onPress={handlePress}
        activeOpacity={0.7}
        accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
        accessibilityLabel={`${sender.username} ${message} ${time}`}
        testID={TEST_IDS.NOTIFICATIONS.ROW}
        style={styles.row}
      >
        <Row gap="md">
          <Avatar uri={sender.avatarUrl} size={avatarSize.listItem} onPress={handlePressSender} />
          <Text numberOfLines={3} style={styles.body}>
            <Text weight="semibold" onPress={handlePressSender}>
              {sender.username}
            </Text>
            {` ${message} `}
            <Text color={theme.colors.textSecondary}>{time}</Text>
          </Text>
          {post ? (
            <View style={[styles.thumb, { backgroundColor: theme.colors.bgSecondary }]}>
              {post.thumbUrl ? (
                <Image source={{ uri: post.thumbUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              ) : null}
            </View>
          ) : (
            right && <View>{right}</View>
          )}
        </Row>
      </Touchable>
    );
  },
);

NotificationItem.displayName = 'NotificationItem';

const styles = StyleSheet.create({
  row: {
    paddingVertical: layout.listItemVertical,
  },
  body: {
    flex: 1,
  },
  thumb: {
    width: sizes.thumbMd,
    height: sizes.thumbMd,
    borderRadius: borderRadius.xs,
    overflow: 'hidden',
  },
});

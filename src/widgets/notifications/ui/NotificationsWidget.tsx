import React, { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  AppNotification,
  NOTIFICATION_ROW_KINDS,
  NOTIFICATION_SECTIONS,
  NOTIFICATION_TYPES,
  NOTIFICATIONS_CONFIG,
  NotificationItem,
  NotificationItemSkeleton,
  NotificationListRow,
  NotificationSection,
  useNotifications,
} from '@/entities/notification';
import { FollowButton, useFollowToggle } from '@/features/follow-user';
import { EmptyState, List, ListRenderItemInfo, Text } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { APP_ICONS, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { layout, ms, spacing } from '@/shared/theme';

const SECTION_TITLE_KEYS: Record<NotificationSection, TRANSLATION_KEYS> = {
  [NOTIFICATION_SECTIONS.TODAY]: TRANSLATION_KEYS.NOTIFICATIONS_SECTION_TODAY,
  [NOTIFICATION_SECTIONS.THIS_WEEK]: TRANSLATION_KEYS.NOTIFICATIONS_SECTION_THIS_WEEK,
  [NOTIFICATION_SECTIONS.THIS_MONTH]: TRANSLATION_KEYS.NOTIFICATIONS_SECTION_THIS_MONTH,
  [NOTIFICATION_SECTIONS.EARLIER]: TRANSLATION_KEYS.NOTIFICATIONS_SECTION_EARLIER,
};

export interface NotificationsWidgetProps {
  onPressNotification: (notification: AppNotification) => void;
  onPressSender: (notification: AppNotification) => void;
}

export const NotificationsWidget: React.FC<NotificationsWidgetProps> = ({
  onPressNotification,
  onPressSender,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { rows, isLoading, isError, isLoadingMore, loadMore, refetch } = useNotifications();
  const { toggleFollow } = useFollowToggle();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  const renderRow = useCallback(
    ({ item }: ListRenderItemInfo<NotificationListRow>) => {
      if (item.kind === NOTIFICATION_ROW_KINDS.SECTION) {
        return (
          <Text weight="bold" style={styles.section}>
            {t(SECTION_TITLE_KEYS[item.section])}
          </Text>
        );
      }
      const { notification } = item;
      return (
        <NotificationItem
          notification={notification}
          onPress={onPressNotification}
          onPressSender={onPressSender}
          right={
            notification.type === NOTIFICATION_TYPES.USER_FOLLOW ? (
              <FollowButton
                isFollowing={notification.sender.isFollowing}
                onPress={() => toggleFollow(notification.sender)}
                style={styles.followButton}
                testID={TEST_IDS.NOTIFICATIONS.FOLLOW_BUTTON}
              />
            ) : undefined
          }
        />
      );
    },
    [onPressNotification, onPressSender, t, toggleFollow],
  );

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return (
        <View>
          {Array.from({ length: NOTIFICATIONS_CONFIG.SKELETON_ROWS }, (_, index) => (
            <NotificationItemSkeleton key={index} />
          ))}
        </View>
      );
    }
    if (isError) {
      return (
        <EmptyState
          icon={APP_ICONS.HEART}
          title={t(TRANSLATION_KEYS.NOTIFICATIONS_LOAD_FAILED)}
          actionLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
          onAction={refetch}
        />
      );
    }
    return (
      <EmptyState
        icon={APP_ICONS.HEART}
        title={t(TRANSLATION_KEYS.NOTIFICATIONS_EMPTY_TITLE)}
        subtitle={t(TRANSLATION_KEYS.NOTIFICATIONS_EMPTY_SUBTITLE)}
      />
    );
  }, [isError, isLoading, refetch, t]);

  return (
    <List
      data={rows}
      keyExtractor={item => item.id}
      renderItem={renderRow}
      emptyComponent={renderEmpty()}
      isLoadingMore={isLoadingMore}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      contentContainerStyle={styles.content}
      testID={TEST_IDS.NOTIFICATIONS.LIST}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={theme.colors.textSecondary}
          colors={[theme.colors.actionPrimary]}
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.gutter,
    paddingBottom: layout.screenBottom,
  },
  section: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  followButton: {
    minWidth: ms(104),
  },
});

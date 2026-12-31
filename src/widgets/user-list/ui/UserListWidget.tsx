import React, { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { USER_LIST_CONFIG, UserListItem, UserListItemSkeleton, UserSummary } from '@/entities/user';
import { FollowButton, useFollowToggle } from '@/features/follow-user';
import { EmptyState, List, ListRenderItemInfo } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { AppIconName, TEST_IDS } from '@/shared/constants';
import { layout, ms } from '@/shared/theme';

export interface UserListWidgetProps {
  users: UserSummary[];
  isLoading: boolean;
  isError: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  onRefresh?: () => Promise<unknown> | void;
  onRetry?: () => void;
  onPressUser: (user: UserSummary) => void;
  emptyIcon: AppIconName;
  emptyTitle: string;
  emptySubtitle?: string;
  errorTitle: string;
  retryLabel?: string;
  // Off for picking someone to message
  showFollowButton?: boolean;
}

// People with a Follow button on each row; used by followers, following and search
export const UserListWidget: React.FC<UserListWidgetProps> = ({
  users,
  isLoading,
  isError,
  isLoadingMore = false,
  onLoadMore,
  onRefresh,
  onRetry,
  onPressUser,
  emptyIcon,
  emptyTitle,
  emptySubtitle,
  errorTitle,
  retryLabel,
  showFollowButton = true,
}) => {
  const { theme } = useTheme();
  const { toggleFollow, currentUserId } = useFollowToggle();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await onRefresh?.();
    } finally {
      setIsRefreshing(false);
    }
  }, [onRefresh]);

  const renderUser = useCallback(
    ({ item }: ListRenderItemInfo<UserSummary>) => (
      <UserListItem
        user={item}
        onPress={onPressUser}
        testID={TEST_IDS.USER_LIST.ROW}
        right={
          !showFollowButton || item.id === currentUserId ? undefined : (
            <FollowButton
              isFollowing={item.isFollowing}
              onPress={() => toggleFollow(item)}
              style={styles.followButton}
              testID={TEST_IDS.USER_LIST.FOLLOW_BUTTON}
            />
          )
        }
      />
    ),
    [currentUserId, onPressUser, showFollowButton, toggleFollow],
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View>
          {Array.from({ length: USER_LIST_CONFIG.SKELETON_ROWS }, (_, index) => (
            <UserListItemSkeleton key={index} />
          ))}
        </View>
      );
    }
    if (isError) {
      return (
        <EmptyState
          icon={emptyIcon}
          title={errorTitle}
          actionLabel={onRetry ? retryLabel : undefined}
          onAction={onRetry}
        />
      );
    }
    return <EmptyState icon={emptyIcon} title={emptyTitle} subtitle={emptySubtitle} />;
  };

  return (
    <List
      data={users}
      keyExtractor={item => item.id}
      renderItem={renderUser}
      emptyComponent={renderEmpty()}
      isLoadingMore={isLoadingMore}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.5}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator
      contentContainerStyle={styles.content}
      testID={TEST_IDS.USER_LIST.LIST}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.textSecondary}
            colors={[theme.colors.actionPrimary]}
          />
        ) : undefined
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
  followButton: {
    minWidth: ms(104),
  },
});

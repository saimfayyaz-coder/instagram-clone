import React, { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  BottomSheetModal,
  EmptyState,
  Loader,
  Sheet,
  SheetFooter,
  SheetFooterRenderProps,
  SheetHeader,
  SheetList,
  SheetListRenderItemInfo,
  Text,
} from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { commonStyles } from '@/shared/theme';
import { APP_ICONS, TEST_IDS, SHEET_NAMES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { useAppSelector } from '@/app/store/hooks';
import { findCachedPost } from '@/entities/post';
import { Comment, CommentAuthor, CommentItem, COMMENTS_CONFIG } from '@/entities/comment';
import { CommentComposer } from '@/features/add-comment';
import { useDeleteComment } from '@/features/delete-comment';
import { usePostComments } from '../model/usePostComments';

export interface CommentsSheetProps {
  bottomSheetRef: React.RefObject<BottomSheetModal | null>;
  // The post whose comments are open; null while closed
  postId: string | null;
  onDismiss: () => void;
  onPressAuthor?: (author: CommentAuthor) => void;
}

const keyExtractor = (comment: Comment) => comment.id;

export const CommentsSheet: React.FC<CommentsSheetProps> = ({
  bottomSheetRef,
  postId,
  onDismiss,
  onPressAuthor,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  // Read from the cache, so the count and settings stay live on any screen
  const post = useAppSelector(state => (postId ? findCachedPost(state, postId) : undefined));
  const { comments, isLoading, isError, isLoadingMore, loadMore, retry } = usePostComments(postId);
  const { confirmDelete } = useDeleteComment();
  const commentsDisabled = post?.commentsDisabled ?? false;
  const snapPoints = useMemo(() => [...COMMENTS_CONFIG.SNAP_POINTS], []);

  // The post was deleted while its comments were open
  useEffect(() => {
    if (postId && !post) {
      bottomSheetRef.current?.dismiss();
    }
  }, [bottomSheetRef, post, postId]);

  // The sheet sits above the navigator, so it closes before the profile opens
  const handlePressAuthor = useCallback(
    (comment: Comment) => {
      bottomSheetRef.current?.dismiss();
      onPressAuthor?.(comment.author);
    },
    [bottomSheetRef, onPressAuthor],
  );

  const renderItem = useCallback(
    ({ item }: SheetListRenderItemInfo<Comment>) => (
      <CommentItem
        comment={item}
        onPressAuthor={onPressAuthor ? handlePressAuthor : undefined}
        onDelete={confirmDelete}
      />
    ),
    [confirmDelete, handlePressAuthor, onPressAuthor],
  );

  const emptyComponent = useMemo(() => {
    if (isLoading) {
      return <Loader style={commonStyles.flex1} />;
    }
    if (isError) {
      return (
        <EmptyState
          icon={APP_ICONS.COMMENT}
          title={t(TRANSLATION_KEYS.COMMENTS_LOAD_FAILED)}
          actionLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
          onAction={retry}
          style={commonStyles.flex1}
        />
      );
    }
    if (commentsDisabled) {
      return (
        <EmptyState
          icon={APP_ICONS.COMMENT}
          title={t(TRANSLATION_KEYS.COMMENTS_DISABLED)}
          style={commonStyles.flex1}
        />
      );
    }
    return (
      <EmptyState
        icon={APP_ICONS.COMMENT}
        title={t(TRANSLATION_KEYS.COMMENTS_EMPTY_TITLE)}
        subtitle={t(TRANSLATION_KEYS.COMMENTS_EMPTY_SUBTITLE)}
        style={commonStyles.flex1}
      />
    );
  }, [commentsDisabled, isError, isLoading, retry, t]);

  // With comments off there is no comment box. The post author still sees old comments, so a
  // notice explains why; with no comments the empty state already says it.
  const showDisabledNotice = commentsDisabled && comments.length > 0;
  const renderFooter = useCallback(
    (props: SheetFooterRenderProps) => {
      if (!commentsDisabled) {
        return (
          <SheetFooter {...props}>
            <CommentComposer postId={postId} />
          </SheetFooter>
        );
      }
      if (showDisabledNotice) {
        return (
          <SheetFooter {...props} testID={TEST_IDS.COMMENTS.DISABLED_NOTICE}>
            <Text variant="caption" align="center" color={theme.colors.textSecondary}>
              {t(TRANSLATION_KEYS.COMMENTS_DISABLED)}
            </Text>
          </SheetFooter>
        );
      }
      return null;
    },
    [commentsDisabled, postId, showDisabledNotice, t, theme.colors.textSecondary],
  );

  return (
    <Sheet
      name={SHEET_NAMES.COMMENTS}
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      onDismiss={onDismiss}
      footerComponent={renderFooter}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <View style={styles.container} testID={TEST_IDS.COMMENTS.SHEET}>
        <SheetHeader title={t(TRANSLATION_KEYS.COMMENTS_TITLE)} />
        <SheetList
          data={comments}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          onEndReached={loadMore}
          onEndReachedThreshold={COMMENTS_CONFIG.END_REACHED_THRESHOLD}
          isLoadingMore={isLoadingMore}
          emptyComponent={emptyComponent}
          testID={TEST_IDS.COMMENTS.LIST}
        />
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

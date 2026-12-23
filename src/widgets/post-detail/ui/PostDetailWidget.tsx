import React, { useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  Post,
  PostCard,
  PostCardSkeleton,
  useGetPostQuery,
  useLocalSaveToggles,
} from '@/entities/post';
import { useLikeToggle } from '@/features/like-post';
import { EmptyState } from '@/shared/ui';
import { APP_ICONS, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { commonStyles, layout, spacing } from '@/shared/theme';

export interface PostDetailWidgetProps {
  postId: string;
  autoOpenComments?: boolean;
  onPressAuthor?: (post: Post) => void;
  onPressComment?: (post: Post) => void;
}

export const PostDetailWidget: React.FC<PostDetailWidgetProps> = ({
  postId,
  autoOpenComments = false,
  onPressAuthor,
  onPressComment,
}) => {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useGetPostQuery(postId);
  const loadedPosts = useMemo(() => (data ? [data] : []), [data]);
  const { posts, toggleSave } = useLocalSaveToggles(loadedPosts);
  const { toggleLike } = useLikeToggle();
  const post = posts[0];
  const hasAutoOpened = useRef(false);

  useEffect(() => {
    if (!autoOpenComments || !post || hasAutoOpened.current) return;
    hasAutoOpened.current = true;
    onPressComment?.(post);
  }, [autoOpenComments, onPressComment, post]);

  if (isLoading) {
    return <PostCardSkeleton />;
  }

  if (isError || !post) {
    return (
      <EmptyState
        icon={APP_ICONS.IMAGES}
        title={t(TRANSLATION_KEYS.POST_DETAIL_LOAD_FAILED)}
        actionLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
        onAction={refetch}
        style={commonStyles.flex1}
      />
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      testID={TEST_IDS.POST.DETAIL}
    >
      <PostCard
        post={post}
        onToggleLike={toggleLike}
        onToggleSave={toggleSave}
        onPressAuthor={onPressAuthor}
        onPressComment={onPressComment}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
    paddingBottom: layout.screenBottom,
  },
});

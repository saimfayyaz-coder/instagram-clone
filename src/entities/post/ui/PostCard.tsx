import React, { memo, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  Icon,
  Row,
  Section,
  Stack,
  Text,
  Touchable,
  useRecyclingState,
} from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { hitSlop, spacing } from '@/shared/theme';
import { ACCESSIBILITY_ROLES, APP_ICONS, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { formatRelativeTime } from '@/shared/lib/formatters';
import { Post } from '../model/types';
import { POST_CONFIG } from '../model/constants';
import { PostMediaCarousel } from './PostMediaCarousel';
import { PostActions } from './PostActions';

export interface PostCardProps {
  post: Post;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  // Shows the options button when given
  onPressMore?: (post: Post) => void;
  onPressAuthor?: (post: Post) => void;
  // Opens the comments; the comment button and link only show when given
  onPressComment?: (post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = memo(({ post, onToggleLike, onToggleSave, onPressMore, onPressAuthor, onPressComment }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  // Lists reuse a card for another post; these reset when the post changes
  const [activeIndex, setActiveIndex] = useRecyclingState(0, [post.id]);
  const [isCaptionExpanded, setIsCaptionExpanded] = useRecyclingState(false, [post.id]);

  const handleToggleLike = useCallback(() => onToggleLike(post.id), [onToggleLike, post.id]);
  const handleToggleSave = useCallback(() => onToggleSave(post.id), [onToggleSave, post.id]);

  // Double tap only likes, it never removes a like
  const handleDoubleTap = useCallback(() => {
    if (!post.isLiked) {
      onToggleLike(post.id);
    }
  }, [onToggleLike, post.id, post.isLiked]);

  const handleExpandCaption = useCallback(
    () => setIsCaptionExpanded(true),
    [setIsCaptionExpanded],
  );
  const handlePressMore = useCallback(() => onPressMore?.(post), [onPressMore, post]);
  const handlePressAuthor = useCallback(() => onPressAuthor?.(post), [onPressAuthor, post]);
  const handlePressComment = useCallback(() => onPressComment?.(post), [onPressComment, post]);
  // Comments that are turned off stay hidden, like Instagram
  const showComments = Boolean(onPressComment) && !post.commentsDisabled;

  const isCaptionLong = post.caption.length > POST_CONFIG.CAPTION_PREVIEW_LENGTH;
  const isCaptionCut = isCaptionLong && !isCaptionExpanded;
  const visibleCaption = isCaptionCut
    ? `${post.caption.slice(0, POST_CONFIG.CAPTION_PREVIEW_LENGTH).trimEnd()}… `
    : post.caption;

  return (
    <View style={styles.container} testID={TEST_IDS.FEED.POST}>
      <Section>
        <Row justify="space-between" style={styles.header}>
          <Touchable
            onPress={handlePressAuthor}
            disabled={!onPressAuthor}
            accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
            accessibilityLabel={post.author.username}
            testID={TEST_IDS.FEED.AUTHOR}
            style={styles.author}
          >
            <Row gap="sm">
              <Avatar uri={post.author.avatarUrl} size="sm" />
              <View style={styles.author}>
                <Text weight="semibold" numberOfLines={1}>
                  {post.author.username}
                </Text>
                {post.location ? (
                  <Text variant="caption" color={theme.colors.textPrimary} numberOfLines={1}>
                    {post.location}
                  </Text>
                ) : null}
              </View>
            </Row>
          </Touchable>
          {onPressMore ? (
            <Touchable
              onPress={handlePressMore}
              hitSlop={hitSlop.lg}
              accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
              accessibilityLabel={t(TRANSLATION_KEYS.POST_OPTIONS)}
              testID={TEST_IDS.POST.MORE_BUTTON}
            >
              <Icon type="Ionicons" name={APP_ICONS.MORE} size={20} color={theme.colors.textPrimary} />
            </Touchable>
          ) : (
            <Icon type="Ionicons" name={APP_ICONS.MORE} size={20} color={theme.colors.textPrimary} />
          )}
        </Row>
      </Section>

      {/* Remounts per post, so a reused card starts on the first image with no heart showing */}
      <PostMediaCarousel
        key={post.id}
        images={post.images}
        aspectRatio={post.aspectRatio}
        activeIndex={activeIndex}
        onIndexChange={setActiveIndex}
        onDoubleTap={handleDoubleTap}
      />

      <Section>
        <PostActions
          isLiked={post.isLiked}
          isSaved={post.isSaved}
          likeCount={post.likeCount}
          commentCount={showComments ? post.commentCount : 0}
          imageCount={post.images.length}
          activeIndex={activeIndex}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
          onPressComment={showComments ? handlePressComment : undefined}
        />

        <Stack gap="xs">
          <Text>
            <Text weight="semibold">{post.author.username} </Text>
            {visibleCaption}
            {isCaptionCut && (
              <Text color={theme.colors.textSecondary} onPress={handleExpandCaption}>
                {t(TRANSLATION_KEYS.FEED_MORE)}
              </Text>
            )}
          </Text>

          <Text variant="caption">{formatRelativeTime(t, post.createdAt)}</Text>
        </Stack>
      </Section>
    </View>
  );
});

PostCard.displayName = 'PostCard';

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.lg,
  },
  header: {
    paddingVertical: spacing.sm,
  },
  author: {
    flexShrink: 1,
  },
});

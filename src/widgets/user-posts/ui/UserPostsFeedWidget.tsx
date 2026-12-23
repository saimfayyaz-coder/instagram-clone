import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import {
  Post,
  PostCard,
  PostCardSkeleton,
  useLocalSaveToggles,
  USER_POSTS_CONFIG,
  useUserPosts,
} from '@/entities/post';
import { useLikeToggle } from '@/features/like-post';
import { PostOptionsSheet, useDeletePost } from '@/features/delete-post';
import { List, ListRenderItemInfo } from '@/shared/ui';
import { layout, spacing } from '@/shared/theme';
import { TEST_IDS } from '@/shared/constants';

export interface UserPostsFeedWidgetProps {
  userId: string;
  // The post tapped in the grid; the list opens scrolled to it
  initialPostId: string;
  isOwnPosts: boolean;
  // Called as soon as a delete is confirmed, so the screen can close like Instagram
  onDeleted: () => void;
  onPressComment?: (post: Post) => void;
}

export const UserPostsFeedWidget: React.FC<UserPostsFeedWidgetProps> = ({
  userId,
  initialPostId,
  isOwnPosts,
  onDeleted,
  onPressComment,
}) => {
  const optionsSheetRef = useRef<BottomSheetModal>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  // Kept while the screen closes, so the deleted post doesn't vanish from under the user
  const [closingPosts, setClosingPosts] = useState<Post[] | null>(null);

  const { posts: cachedPosts, isLoading, isLoadingMore, loadMore } = useUserPosts(userId);
  const { posts, toggleSave } = useLocalSaveToggles(cachedPosts);
  const { toggleLike } = useLikeToggle();
  const { confirmDelete } = useDeletePost(userId);

  // Fixed on first render so later pages don't move the starting point
  const [initialIndex] = useState(() =>
    Math.max(0, cachedPosts.findIndex(post => post.id === initialPostId)),
  );

  const handlePressMore = useCallback((post: Post) => {
    setSelectedPost(post);
    optionsSheetRef.current?.present();
  }, []);

  const handleDelete = useCallback(() => {
    if (!selectedPost) return;
    confirmDelete(selectedPost, () => {
      setClosingPosts(posts);
      onDeleted();
    });
  }, [confirmDelete, onDeleted, posts, selectedPost]);

  const renderPost = useCallback(
    ({ item }: ListRenderItemInfo<Post>) => (
      <PostCard
        post={item}
        onToggleLike={toggleLike}
        onToggleSave={toggleSave}
        onPressMore={isOwnPosts ? handlePressMore : undefined}
        onPressComment={onPressComment}
      />
    ),
    [handlePressMore, isOwnPosts, onPressComment, toggleLike, toggleSave],
  );

  if (isLoading) {
    return (
      <View style={styles.skeleton}>
        {Array.from({ length: USER_POSTS_CONFIG.FEED_SKELETON_POSTS }, (_, index) => (
          <PostCardSkeleton key={index} />
        ))}
      </View>
    );
  }

  return (
    <>
      <List
        data={closingPosts ?? posts}
        keyExtractor={item => item.id}
        renderItem={renderPost}
        initialScrollIndex={initialIndex}
        // Keeps the tapped post in place while the cards above it get measured
        maintainVisibleContentPosition
        onEndReached={loadMore}
        onEndReachedThreshold={1}
        isLoadingMore={isLoadingMore}
        contentContainerStyle={styles.content}
        testID={TEST_IDS.POST.USER_POSTS_LIST}
      />

      {isOwnPosts && (
        <PostOptionsSheet bottomSheetRef={optionsSheetRef} onDelete={handleDelete} />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
    paddingBottom: layout.screenBottom,
  },
  skeleton: {
    flex: 1,
    overflow: 'hidden',
  },
});

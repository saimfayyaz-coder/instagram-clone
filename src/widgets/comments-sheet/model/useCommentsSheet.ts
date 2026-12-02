import { useCallback, useRef, useState } from 'react';
import { BottomSheetModal } from '@/shared/ui';
import { Post } from '@/entities/post';

// Opens one post's comments; spread commentsSheetProps into <CommentsSheet>
export const useCommentsSheet = () => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [postId, setPostId] = useState<string | null>(null);

  const openComments = useCallback((post: Post) => {
    setPostId(post.id);
    bottomSheetRef.current?.present();
  }, []);

  const handleDismiss = useCallback(() => setPostId(null), []);

  return {
    openComments,
    commentsSheetProps: { bottomSheetRef, postId, onDismiss: handleDismiss },
  };
};

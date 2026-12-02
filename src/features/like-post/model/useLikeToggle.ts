import { useCallback } from 'react';
import { useAppDispatch } from '@/app/store/hooks';
import { toggleLikeIntent } from './likeSync';

// Likes or unlikes at once on screen; the request goes out once the taps settle
export const useLikeToggle = () => {
  const dispatch = useAppDispatch();

  const toggleLike = useCallback(
    (postId: string) => {
      dispatch(toggleLikeIntent(postId));
    },
    [dispatch],
  );

  return { toggleLike };
};

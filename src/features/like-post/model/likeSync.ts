import type { AppDispatch, RootState } from '@/app/store/store';
import { findCachedPost, removeCachedPost, updateCachedPost } from '@/entities/post';
import { showToast } from '@/shared/lib/toast';
import { parseApiError } from '@/shared/lib/errors';
import { API_ERROR_CODES, TOAST_TYPES } from '@/shared/constants';
import { likeApi } from '../api/likeApi';
import { LIKE_CONFIG } from './constants';

type GetState = () => RootState;

// A post whose like the server hasn't caught up with yet
interface LikeSync {
  // The last state the server agreed to
  confirmed: boolean;
  // What the user wants now, and what the screen shows
  desired: boolean;
  timer: ReturnType<typeof setTimeout> | null;
  inFlight: boolean;
}

// Shared by every screen, so the feed and a profile can't send competing requests for one post
const syncs = new Map<string, LikeSync>();

// Shows a like state on every cached copy of the post.
// Without a count, moves the count one step for each copy that changes.
const showLike = (
  dispatch: AppDispatch,
  getState: GetState,
  postId: string,
  isLiked: boolean,
  likeCount?: number | null,
) =>
  updateCachedPost(dispatch, getState(), postId, post => {
    if (likeCount !== undefined) {
      post.likeCount = likeCount;
    } else if (post.isLiked !== isLiked && post.likeCount !== null) {
      post.likeCount = Math.max(0, post.likeCount + (isLiked ? 1 : -1));
    }
    post.isLiked = isLiked;
  });

const schedule = (postId: string, sync: LikeSync, dispatch: AppDispatch, getState: GetState) => {
  if (sync.timer) clearTimeout(sync.timer);
  sync.timer = setTimeout(() => {
    sync.timer = null;
    flush(postId, dispatch, getState);
  }, LIKE_CONFIG.SYNC_DELAY_MS);
};

// Sends the wanted state if it differs from the server's; one request per post at a time
const flush = async (postId: string, dispatch: AppDispatch, getState: GetState) => {
  const sync = syncs.get(postId);
  if (!sync || sync.inFlight) return;
  if (sync.desired === sync.confirmed) {
    // Liked then unliked inside the window: nothing to send
    syncs.delete(postId);
    return;
  }

  const like = sync.desired;
  sync.inFlight = true;
  try {
    const { data } = await dispatch(likeApi.endpoints.setLike.initiate({ postId, like })).unwrap();
    sync.confirmed = data.isLiked;
    // The server's count includes other people's likes; add the user's own newer tap on top
    const pendingStep = sync.desired === data.isLiked ? 0 : sync.desired ? 1 : -1;
    showLike(
      dispatch,
      getState,
      postId,
      sync.desired,
      data.likeCount === null ? null : Math.max(0, data.likeCount + pendingStep),
    );
  } catch (error) {
    if (sync.timer) clearTimeout(sync.timer);
    syncs.delete(postId);
    const parsed = parseApiError(error);
    if (parsed.code === API_ERROR_CODES.POST_NOT_FOUND) {
      removeCachedPost(dispatch, getState(), postId);
    } else {
      showLike(dispatch, getState, postId, sync.confirmed);
    }
    showToast({ message: parsed.message, type: TOAST_TYPES.ERROR });
    return;
  } finally {
    sync.inFlight = false;
  }

  // The user tapped again while the request ran and that tap's timer already fired
  if (!sync.timer) flush(postId, dispatch, getState);
};

// Shows the like at once and sends it after the taps settle
export const setLikeIntent =
  (postId: string, like: boolean) => (dispatch: AppDispatch, getState: GetState) => {
    const post = findCachedPost(getState(), postId);
    if (!post) return;

    // Also repaints copies a refetch replaced while this like was waiting
    showLike(dispatch, getState, postId, like);

    const sync = syncs.get(postId) ?? {
      confirmed: post.isLiked,
      desired: post.isLiked,
      timer: null,
      inFlight: false,
    };
    if (sync.desired === like) return;

    sync.desired = like;
    syncs.set(postId, sync);
    schedule(postId, sync, dispatch, getState);
  };

// Flips the like the user sees
export const toggleLikeIntent = (postId: string) => (dispatch: AppDispatch, getState: GetState) => {
  const post = findCachedPost(getState(), postId);
  if (post) dispatch(setLikeIntent(postId, !post.isLiked));
};

// On sign-out: waiting likes belong to the old account and must not be sent
export const cancelPendingLikes = () => {
  syncs.forEach(sync => {
    if (sync.timer) clearTimeout(sync.timer);
  });
  syncs.clear();
};

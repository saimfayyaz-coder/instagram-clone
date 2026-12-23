import { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { Post, PostsPage } from '../model/types';
import { postApi } from './postApi';

type ApiState = Parameters<typeof postApi.util.selectCachedArgsForQuery>[0];
type ApiDispatch = ThunkDispatch<ApiState, unknown, UnknownAction>;
type PostListDraft = { pages: PostsPage[] };

// Runs the recipe on every cached post list: the home feed and each loaded profile
const patchEveryPostList = (
  dispatch: ApiDispatch,
  state: ApiState,
  recipe: (draft: PostListDraft) => void,
) => [
  dispatch(postApi.util.updateQueryData('getFeed', undefined, recipe)),
  ...postApi.util
    .selectCachedArgsForQuery(state, 'getUserPosts')
    .map(userId => dispatch(postApi.util.updateQueryData('getUserPosts', userId, recipe))),
];

// Changes every cached copy of one post, so all screens showing it stay the same
export const updateCachedPost = (
  dispatch: ApiDispatch,
  state: ApiState,
  postId: string,
  change: (post: Post) => void,
) => [
  ...patchEveryPostList(dispatch, state, draft =>
    draft.pages.forEach(page =>
      page.posts.forEach(post => {
        if (post.id === postId) change(post);
      }),
    ),
  ),
  ...(postApi.util.selectCachedArgsForQuery(state, 'getPost').includes(postId)
    ? [dispatch(postApi.util.updateQueryData('getPost', postId, change))]
    : []),
];

// Drops a post from every cached list, e.g. once the server says it's gone
export const removeCachedPost = (dispatch: ApiDispatch, state: ApiState, postId: string) =>
  patchEveryPostList(dispatch, state, draft =>
    draft.pages.forEach(page => {
      page.posts = page.posts.filter(post => post.id !== postId);
    }),
  );

// The first cached copy of a post, as the screen shows it now
export const findCachedPost = (state: ApiState, postId: string): Post | undefined => {
  const single = postApi.endpoints.getPost.select(postId)(state).data;
  if (single) return single;
  const lists = [
    postApi.endpoints.getFeed.select(undefined)(state).data,
    ...postApi.util
      .selectCachedArgsForQuery(state, 'getUserPosts')
      .map(userId => postApi.endpoints.getUserPosts.select(userId)(state).data),
  ];
  for (const list of lists) {
    const post = list?.pages.flatMap(page => page.posts).find(item => item.id === postId);
    if (post) return post;
  }
  return undefined;
};

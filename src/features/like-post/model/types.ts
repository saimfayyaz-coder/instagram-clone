export interface LikeState {
  postId: string;
  isLiked: boolean;
  // Null when the author hid the like count from others
  likeCount: number | null;
}

export interface SetLikeArgs {
  postId: string;
  like: boolean;
}

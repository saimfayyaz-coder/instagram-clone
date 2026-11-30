export interface DeleteCommentArgs {
  postId: string;
  commentId: string;
}

export interface DeleteCommentResult {
  commentId: string;
  postId: string;
  commentCount: number;
}

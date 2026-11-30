import { ApiComment, CommentAuthor } from '@/entities/comment';

export interface CreateCommentArgs {
  postId: string;
  text: string;
  // Same id on a retry, so the server returns the first comment instead of a duplicate
  clientRequestId: string;
  // The signed-in user, shown on the comment until the server answers
  author: CommentAuthor;
}

export interface CreateCommentResult {
  comment: ApiComment;
  commentCount: number;
}

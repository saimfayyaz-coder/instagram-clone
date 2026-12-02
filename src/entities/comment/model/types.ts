export interface CommentAuthor {
  id: string;
  username: string;
  avatarUrl: string | null;
}

// Shape returned by the comments API
export interface ApiComment {
  id: string;
  postId: string;
  author: CommentAuthor;
  text: string;
  // The viewer wrote it, or owns the post
  canDelete: boolean;
  createdAt: string;
}

export interface Comment extends ApiComment {
  // Shown before the server has saved it
  isPending: boolean;
}

export interface ApiCommentsPage {
  comments: ApiComment[];
  nextCursor: string | null;
  commentCount: number;
  commentsDisabled: boolean;
}

// One page of a post's comments, newest first
export interface CommentsPage {
  comments: Comment[];
  // Null when there are no more comments
  nextCursor: string | null;
  commentCount: number;
  commentsDisabled: boolean;
}

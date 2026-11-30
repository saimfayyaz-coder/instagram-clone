import { ApiComment, Comment } from '../model/types';

export const mapApiComment = (comment: ApiComment): Comment => ({
  id: comment.id,
  postId: comment.postId,
  author: comment.author,
  text: comment.text,
  canDelete: comment.canDelete,
  createdAt: comment.createdAt,
  isPending: false,
});

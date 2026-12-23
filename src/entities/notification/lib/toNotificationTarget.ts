import { NOTIFICATION_TYPES } from '../model/constants';
import { AppNotification, NotificationTarget } from '../model/types';

// The screen a list row opens, the same one its push opens; null when its post or comment is missing
export const toNotificationTarget = ({
  type,
  sender,
  post,
  comment,
}: AppNotification): NotificationTarget | null => {
  const from = { id: sender.id, username: sender.username };
  switch (type) {
    case NOTIFICATION_TYPES.POST_LIKE:
      return post ? { type, postId: post.id, sender: from } : null;
    case NOTIFICATION_TYPES.POST_COMMENT:
      return post && comment ? { type, postId: post.id, commentId: comment.id, sender: from } : null;
    case NOTIFICATION_TYPES.USER_FOLLOW:
      return { type, sender: from };
  }
};

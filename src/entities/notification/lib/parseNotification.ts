import { NOTIFICATION_TYPES } from '../model/constants';
import { NotificationSender, NotificationTarget } from '../model/types';

const readSender = (data: Record<string, string>): NotificationSender | null =>
  data.senderId && data.senderUsername
    ? { id: data.senderId, username: data.senderUsername }
    : null;

export const parseNotification = (data: Record<string, string>): NotificationTarget | null => {
  const sender = readSender(data);
  if (!sender) return null;

  switch (data.type) {
    case NOTIFICATION_TYPES.POST_LIKE:
      return data.postId ? { type: data.type, postId: data.postId, sender } : null;
    case NOTIFICATION_TYPES.POST_COMMENT:
      return data.postId && data.commentId
        ? { type: data.type, postId: data.postId, commentId: data.commentId, sender }
        : null;
    case NOTIFICATION_TYPES.USER_FOLLOW:
      return { type: data.type, sender };
    case NOTIFICATION_TYPES.DIRECT_MESSAGE:
      return data.conversationId ? { type: data.type, conversationId: data.conversationId, sender } : null;
    default:
      return null;
  }
};

import { NOTIFICATION_TYPES, NotificationTarget } from '@/entities/notification';
import { MAIN_ROUTES } from '@/shared/constants';
import { navigationRef } from '@/shared/lib/navigation';

export const openNotificationTarget = (target: NotificationTarget): void => {
  switch (target.type) {
    case NOTIFICATION_TYPES.USER_FOLLOW:
      navigationRef.navigate(MAIN_ROUTES.USER_PROFILE, {
        userId: target.sender.id,
        username: target.sender.username,
      });
      return;
    case NOTIFICATION_TYPES.POST_LIKE:
      navigationRef.navigate(MAIN_ROUTES.POST_DETAIL, { postId: target.postId });
      return;
    case NOTIFICATION_TYPES.POST_COMMENT:
      navigationRef.navigate(MAIN_ROUTES.POST_DETAIL, { postId: target.postId, openComments: true });
      return;
    case NOTIFICATION_TYPES.DIRECT_MESSAGE:
      navigationRef.navigate(MAIN_ROUTES.CHAT_CONVERSATION, {
        conversationId: target.conversationId,
        userId: target.sender.id,
        username: target.sender.username,
      });
  }
};

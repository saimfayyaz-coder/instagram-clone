import type { UserSummary } from '@/entities/user';
import {
  NOTIFICATION_ROW_KINDS,
  NOTIFICATION_TYPES,
  NotificationSection,
  SavedNotificationType,
} from './constants';

export interface NotificationSender {
  id: string;
  username: string;
}

export type NotificationTarget =
  | { type: typeof NOTIFICATION_TYPES.POST_LIKE; postId: string; sender: NotificationSender }
  | {
      type: typeof NOTIFICATION_TYPES.POST_COMMENT;
      postId: string;
      commentId: string;
      sender: NotificationSender;
    }
  | { type: typeof NOTIFICATION_TYPES.USER_FOLLOW; sender: NotificationSender }
  | {
      type: typeof NOTIFICATION_TYPES.DIRECT_MESSAGE;
      conversationId: string;
      sender: NotificationSender;
    };

export interface NotificationPost {
  id: string;
  thumbUrl: string | null;
}

export interface NotificationComment {
  id: string;
  text: string;
}

export interface AppNotification {
  id: string;
  type: SavedNotificationType;
  isRead: boolean;
  createdAt: string;
  sender: UserSummary;
  post: NotificationPost | null;
  comment: NotificationComment | null;
}

export interface NotificationPage {
  notifications: AppNotification[];
  // Null when there are no more notifications
  nextCursor: string | null;
}

export type NotificationListRow =
  | { kind: typeof NOTIFICATION_ROW_KINDS.SECTION; id: string; section: NotificationSection }
  | { kind: typeof NOTIFICATION_ROW_KINDS.NOTIFICATION; id: string; notification: AppNotification };

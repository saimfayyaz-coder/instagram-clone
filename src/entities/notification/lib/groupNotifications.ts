import {
  NOTIFICATION_ROW_KINDS,
  NOTIFICATION_SECTIONS,
  NOTIFICATIONS_CONFIG,
  NotificationSection,
} from '../model/constants';
import { AppNotification, NotificationListRow } from '../model/types';

const daysBefore = (day: Date, days: number) => {
  const date = new Date(day);
  date.setDate(date.getDate() - days);
  return date;
};

// Newest-first notifications with a heading row before each time section
export const groupNotifications = (
  notifications: AppNotification[],
  now: Date = new Date(),
): NotificationListRow[] => {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const weekStart = daysBefore(today, NOTIFICATIONS_CONFIG.WEEK_DAYS - 1);
  const monthStart = daysBefore(today, NOTIFICATIONS_CONFIG.MONTH_DAYS - 1);

  const sectionOf = (createdAt: string): NotificationSection => {
    const date = new Date(createdAt);
    if (date >= today) return NOTIFICATION_SECTIONS.TODAY;
    if (date >= weekStart) return NOTIFICATION_SECTIONS.THIS_WEEK;
    if (date >= monthStart) return NOTIFICATION_SECTIONS.THIS_MONTH;
    return NOTIFICATION_SECTIONS.EARLIER;
  };

  const rows: NotificationListRow[] = [];
  let current: NotificationSection | null = null;
  notifications.forEach(notification => {
    const section = sectionOf(notification.createdAt);
    if (section !== current) {
      current = section;
      rows.push({ kind: NOTIFICATION_ROW_KINDS.SECTION, id: `section-${section}`, section });
    }
    rows.push({ kind: NOTIFICATION_ROW_KINDS.NOTIFICATION, id: notification.id, notification });
  });
  return rows;
};

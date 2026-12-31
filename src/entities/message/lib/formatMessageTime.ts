import { MESSAGES_CONFIG } from '../model/constants';

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

// The label above a block of messages, like Instagram: "3:45 PM", "Mon 3:45 PM" or "Dec 3, 3:45 PM"
export const formatMessageTime = (createdAt: string, language: string, now: Date = new Date()): string => {
  const date = new Date(createdAt);
  const time = date.toLocaleTimeString(language, { hour: 'numeric', minute: '2-digit' });

  if (isSameDay(date, now)) return time;
  if (now.getTime() - date.getTime() < MESSAGES_CONFIG.WEEKDAY_LABEL_MS) {
    return `${date.toLocaleDateString(language, { weekday: 'short' })} ${time}`;
  }
  return `${date.toLocaleDateString(language, { month: 'short', day: 'numeric' })}, ${time}`;
};

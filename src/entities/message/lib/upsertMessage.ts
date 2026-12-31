import { Message, MessagePage } from '../model/types';

const isSameMessage = (existing: Message, message: Message) =>
  existing.id === message.id ||
  (message.clientRequestId !== null &&
    existing.senderId === message.senderId &&
    existing.clientRequestId === message.clientRequestId);

// Puts a message in the cached pages once: replaces its pending or older copy, or adds it as the newest.
// The send reply and the live event bring the same message, in either order.
export const upsertMessage = (pages: MessagePage[], message: Message): void => {
  if (pages.length === 0) return;
  let isPlaced = false;

  pages.forEach(page => {
    page.messages = page.messages.flatMap(existing => {
      if (!isSameMessage(existing, message)) return [existing];
      if (isPlaced) return [];
      isPlaced = true;
      return [message];
    });
  });

  if (!isPlaced) pages[0].messages.unshift(message);
};

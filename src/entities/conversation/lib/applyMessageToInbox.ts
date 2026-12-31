import { ConversationPage, InboxMessage } from '../model/types';

// Moves the chat to the top with its new last message. False when the chat isn't loaded yet,
// so the caller can refetch the inbox instead.
export const applyMessageToInbox = (
  pages: ConversationPage[],
  message: InboxMessage,
  viewerId: string,
): boolean => {
  const { conversationId, ...lastMessage } = message;
  const fromOther = message.senderId !== viewerId;

  for (const page of pages) {
    const index = page.conversations.findIndex(conversation => conversation.id === conversationId);
    if (index === -1) continue;

    const [conversation] = page.conversations.splice(index, 1);
    conversation.lastMessage = lastMessage;
    conversation.isUnread = fromOther;
    if (fromOther) conversation.user.lastActiveAt = message.createdAt;
    pages[0].conversations.unshift(conversation);
    return true;
  }
  return false;
};

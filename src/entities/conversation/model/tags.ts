export const CONVERSATIONS_TAG = { type: 'Conversation', id: 'LIST' } as const;

export const UNREAD_CONVERSATIONS_TAG = { type: 'Conversation', id: 'UNREAD' } as const;

export const conversationTag = (conversationId: string) =>
  ({ type: 'Conversation', id: conversationId }) as const;

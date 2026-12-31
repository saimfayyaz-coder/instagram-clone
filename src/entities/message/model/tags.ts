export const messagesTag = (conversationId: string) => ({ type: 'Message', id: conversationId }) as const;

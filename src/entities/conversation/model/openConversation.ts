let openConversationId: string | null = null;

// The chat on screen: its messages count as read and its pushes aren't shown
export const setOpenConversationId = (conversationId: string | null): void => {
  openConversationId = conversationId;
};

export const getOpenConversationId = (): string | null => openConversationId;

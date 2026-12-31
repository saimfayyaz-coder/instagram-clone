export interface ChatUser {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  lastActiveAt: string | null;
}

export interface LastMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  // The other person in the chat
  user: ChatUser;
  lastMessage: LastMessage | null;
  isUnread: boolean;
  // My messages up to this time show "Seen"
  otherLastReadAt: string | null;
}

export interface ConversationPage {
  conversations: Conversation[];
  // Null when there are no more chats
  nextCursor: string | null;
}

// A new message as the inbox needs it
export interface InboxMessage extends LastMessage {
  conversationId: string;
}

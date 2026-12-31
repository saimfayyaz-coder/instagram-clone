import {
  BubblePosition,
  MESSAGE_ROW_KINDS,
  MessageReactionEmoji,
  MessageStatus,
  MessageType,
} from './constants';

export interface MessageReaction {
  userId: string;
  emoji: MessageReactionEmoji;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  type: MessageType;
  text: string;
  reactions: MessageReaction[];
  // The sender's retry key; also keeps a sent bubble in place when the saved copy replaces it
  clientRequestId: string | null;
  createdAt: string;
  // Only on my own messages that the server hasn't saved
  status?: MessageStatus;
}

export interface MessagePage {
  // Newest first
  messages: Message[];
  nextCursor: string | null;
}

export type MessageListRow =
  | { kind: typeof MESSAGE_ROW_KINDS.TIME; id: string; createdAt: string }
  | {
      kind: typeof MESSAGE_ROW_KINDS.MESSAGE;
      id: string;
      message: Message;
      position: BubblePosition;
    };

export interface ReactionSummary {
  // Each emoji once, most used first
  emojis: MessageReactionEmoji[];
  count: number;
  mine: MessageReactionEmoji | null;
}

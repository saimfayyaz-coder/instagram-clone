import { Message, MessageReaction } from '@/entities/message';

export interface MessageNewEvent {
  message: Message;
}

export interface MessageReactionEvent {
  conversationId: string;
  messageId: string;
  reactions: MessageReaction[];
}

export interface ConversationReadEvent {
  conversationId: string;
  userId: string;
  readAt: string;
}

export interface TypingEvent {
  conversationId: string;
  userId: string;
}

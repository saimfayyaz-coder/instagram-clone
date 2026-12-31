import { Message } from '@/entities/message';

export interface SendMessageArgs {
  conversationId: string;
  text: string;
  // Same id on a retry, so the server returns the first message instead of a duplicate
  clientRequestId: string;
  senderId: string;
}

export interface SendMessageResult {
  message: Message;
}

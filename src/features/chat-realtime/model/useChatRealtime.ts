import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks';
import { selectIsAuthenticated } from '@/entities/session';
import { selectCurrentUser } from '@/entities/user';
import {
  CONVERSATIONS_TAG,
  UNREAD_CONVERSATIONS_TAG,
  addMessageToInbox,
  conversationApi,
  getOpenConversationId,
  updateCachedConversation,
} from '@/entities/conversation';
import { updateCachedMessages, upsertMessage } from '@/entities/message';
import { refreshNotifications } from '@/entities/notification';
import { baseApi } from '@/shared/api';
import { connectRealtime } from '@/shared/lib/realtime';
import { useGetRealtimeTokenMutation } from '../api/realtimeApi';
import { REALTIME_EVENTS } from './constants';
import { startTyping, stopTyping } from './typingStore';
import { ConversationReadEvent, MessageNewEvent, MessageReactionEvent, TypingEvent } from './types';

// Live chat while signed in: new messages, reactions, "Seen", typing and new notifications.
// The server saves everything first, so a missed event is fixed by refetching on reconnect.
export const useChatRealtime = () => {
  const dispatch = useAppDispatch();
  const isSignedIn = useAppSelector(selectIsAuthenticated);
  const viewerId = useAppSelector(selectCurrentUser)?.id;
  const [getRealtimeToken] = useGetRealtimeTokenMutation();

  useEffect(() => {
    if (!isSignedIn || !viewerId) return;

    const markActive = (conversationId: string, at: string) =>
      dispatch(
        updateCachedConversation(conversationId, conversation => {
          conversation.user.lastActiveAt = at;
        }),
      );

    const onMessage = ({ message }: MessageNewEvent) => {
      dispatch(updateCachedMessages(message.conversationId, pages => upsertMessage(pages, message)));
      dispatch(addMessageToInbox(message, viewerId));
      if (message.senderId === viewerId) return;

      stopTyping(message.conversationId);
      markActive(message.conversationId, message.createdAt);
      if (message.conversationId !== getOpenConversationId()) {
        dispatch(conversationApi.util.invalidateTags([UNREAD_CONVERSATIONS_TAG]));
      }
    };

    const onReaction = ({ conversationId, messageId, reactions }: MessageReactionEvent) =>
      dispatch(
        updateCachedMessages(conversationId, pages =>
          pages.forEach(page => {
            const message = page.messages.find(item => item.id === messageId);
            if (message) message.reactions = reactions;
          }),
        ),
      );

    const onRead = ({ conversationId, userId, readAt }: ConversationReadEvent) => {
      if (userId === viewerId) return;
      dispatch(
        updateCachedConversation(conversationId, conversation => {
          conversation.otherLastReadAt = readAt;
        }),
      );
    };

    const onTyping = ({ conversationId }: TypingEvent) => {
      startTyping(conversationId);
      markActive(conversationId, new Date().toISOString());
    };

    return connectRealtime(viewerId, () => getRealtimeToken().unwrap(), {
      onEvent: (event, data) => {
        switch (event) {
          case REALTIME_EVENTS.MESSAGE_NEW:
            return onMessage(data as MessageNewEvent);
          case REALTIME_EVENTS.MESSAGE_REACTION:
            return onReaction(data as MessageReactionEvent);
          case REALTIME_EVENTS.CONVERSATION_READ:
            return onRead(data as ConversationReadEvent);
          case REALTIME_EVENTS.TYPING:
            return onTyping(data as TypingEvent);
          case REALTIME_EVENTS.NOTIFICATION_NEW:
            return dispatch(refreshNotifications());
        }
      },
      onReconnect: () =>
        dispatch(
          baseApi.util.invalidateTags([CONVERSATIONS_TAG, UNREAD_CONVERSATIONS_TAG, 'Message']),
        ),
    });
  }, [dispatch, getRealtimeToken, isSignedIn, viewerId]);
};

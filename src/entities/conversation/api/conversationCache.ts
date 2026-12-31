import { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { CONVERSATIONS_TAG } from '../model/tags';
import { Conversation, InboxMessage } from '../model/types';
import { applyMessageToInbox } from '../lib/applyMessageToInbox';
import { conversationApi } from './conversationApi';

type ApiState = Parameters<typeof conversationApi.util.selectCachedArgsForQuery>[0];
type ApiDispatch = ThunkDispatch<ApiState, unknown, UnknownAction>;

// Changes one chat wherever it is cached: the chat screen's copy and its inbox row
export const updateCachedConversation =
  (conversationId: string, change: (conversation: Conversation) => void) =>
  (dispatch: ApiDispatch) => {
    dispatch(conversationApi.util.updateQueryData('getConversation', conversationId, change));
    dispatch(
      conversationApi.util.updateQueryData('getConversations', undefined, draft => {
        draft.pages.forEach(page => {
          page.conversations.forEach(conversation => {
            if (conversation.id === conversationId) change(conversation);
          });
        });
      }),
    );
  };

// Moves the chat to the top of the inbox, or reloads the inbox when the chat isn't in it yet
export const addMessageToInbox =
  (message: InboxMessage, viewerId: string) => (dispatch: ApiDispatch) => {
    let isListed = false;
    dispatch(
      conversationApi.util.updateQueryData('getConversations', undefined, draft => {
        isListed = applyMessageToInbox(draft.pages, message, viewerId);
      }),
    );
    if (!isListed) dispatch(conversationApi.util.invalidateTags([CONVERSATIONS_TAG]));
  };

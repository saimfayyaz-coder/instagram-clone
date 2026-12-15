import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppSelector } from '@/app/store/hooks';
import { selectCurrentUser } from '@/entities/user';
import { showToast } from '@/shared/lib/toast';
import { parseApiError } from '@/shared/lib/errors';
import { createClientRequestId } from '@/shared/lib/ids';
import { TOAST_TYPES } from '@/shared/constants';
import { useCreateCommentMutation } from '../api/addCommentApi';

interface FailedComment {
  postId: string;
  text: string;
  clientRequestId: string;
}

// The comment box of one post: clears on send, and gives the text back if sending fails
export const useAddComment = (postId: string | null) => {
  const currentUser = useAppSelector(selectCurrentUser);
  const [createComment] = useCreateCommentMutation();
  const [text, setText] = useState('');
  // Sending the same text again reuses its request id, so a comment the server did save isn't doubled
  const failedRef = useRef<FailedComment | null>(null);
  const openPostIdRef = useRef(postId);

  // A new post starts with an empty box
  useEffect(() => {
    openPostIdRef.current = postId;
    setText('');
  }, [postId]);

  const trimmedText = text.trim();
  const canSubmit = Boolean(postId && currentUser && trimmedText);

  const submit = useCallback(async () => {
    if (!postId || !currentUser || !trimmedText) return;

    const failed = failedRef.current;
    const clientRequestId =
      failed && failed.postId === postId && failed.text === trimmedText
        ? failed.clientRequestId
        : createClientRequestId();
    failedRef.current = null;
    setText('');

    try {
      await createComment({
        postId,
        text: trimmedText,
        clientRequestId,
        author: {
          id: currentUser.id,
          username: currentUser.username,
          avatarUrl: currentUser.avatarUrl ?? null,
        },
      }).unwrap();
    } catch (error) {
      failedRef.current = { postId, text: trimmedText, clientRequestId };
      // Only if the same post is still open and the user hasn't started another comment
      if (openPostIdRef.current === postId) {
        setText(current => current || trimmedText);
      }
      showToast({ message: parseApiError(error).message, type: TOAST_TYPES.ERROR });
    }
  }, [createComment, currentUser, postId, trimmedText]);

  return {
    text,
    setText,
    canSubmit,
    submit,
    avatarUrl: currentUser?.avatarUrl ?? null,
  };
};

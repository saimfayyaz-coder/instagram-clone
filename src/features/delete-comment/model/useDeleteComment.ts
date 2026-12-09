import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Comment } from '@/entities/comment';
import { showAlert } from '@/shared/lib/alert';
import { showToast } from '@/shared/lib/toast';
import { parseApiError } from '@/shared/lib/errors';
import { ALERT_BUTTON_STYLES, TEST_IDS, TOAST_TYPES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { isAlreadyDeletedError, useDeleteCommentMutation } from '../api/deleteCommentApi';

// Asks first, then removes the comment at once
export const useDeleteComment = () => {
  const { t } = useTranslation();
  const [deleteComment] = useDeleteCommentMutation();

  const runDelete = useCallback(
    async (comment: Comment) => {
      try {
        await deleteComment({ postId: comment.postId, commentId: comment.id }).unwrap();
      } catch (error) {
        const parsed = parseApiError(error);
        if (isAlreadyDeletedError(parsed.code)) return;
        showToast({ message: parsed.message, type: TOAST_TYPES.ERROR });
      }
    },
    [deleteComment],
  );

  const confirmDelete = useCallback(
    (comment: Comment) => {
      showAlert({
        title: t(TRANSLATION_KEYS.COMMENTS_DELETE_CONFIRM_TITLE),
        message: t(TRANSLATION_KEYS.COMMENTS_DELETE_CONFIRM_MESSAGE),
        buttons: [
          { text: t(TRANSLATION_KEYS.COMMON_CANCEL), style: ALERT_BUTTON_STYLES.CANCEL },
          {
            text: t(TRANSLATION_KEYS.COMMENTS_DELETE),
            style: ALERT_BUTTON_STYLES.DESTRUCTIVE,
            testID: TEST_IDS.COMMENTS.DELETE_OPTION,
            onPress: () => {
              runDelete(comment);
            },
          },
        ],
      });
    },
    [runDelete, t],
  );

  return { confirmDelete };
};

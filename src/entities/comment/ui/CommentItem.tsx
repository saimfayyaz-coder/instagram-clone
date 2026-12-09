import React, { memo, useCallback, useMemo } from 'react';
import { AccessibilityActionEvent, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Avatar, Row, Stack, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { ACCESSIBILITY_ACTIONS, ACCESSIBILITY_ROLES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { formatRelativeTime } from '@/shared/lib/formatters';
import { Comment } from '../model/types';

export interface CommentItemProps {
  comment: Comment;
  onPressAuthor?: (comment: Comment) => void;
  // Only offered on comments the viewer may delete
  onDelete?: (comment: Comment) => void;
}

// Avatar, "username text", and the time. Holds no state of its own, so a list can reuse it.
export const CommentItem: React.FC<CommentItemProps> = memo(({ comment, onPressAuthor, onDelete }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const canDelete = Boolean(onDelete) && comment.canDelete && !comment.isPending;

  const handlePressAuthor = useCallback(() => onPressAuthor?.(comment), [comment, onPressAuthor]);
  const handleDelete = useCallback(() => onDelete?.(comment), [comment, onDelete]);

  // Long press is invisible to screen readers, so delete is also offered as an action
  const accessibilityActions = useMemo(
    () => (canDelete ? [{ name: ACCESSIBILITY_ACTIONS.DELETE, label: t(TRANSLATION_KEYS.COMMENTS_DELETE) }] : undefined),
    [canDelete, t],
  );
  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      if (event.nativeEvent.actionName === ACCESSIBILITY_ACTIONS.DELETE) handleDelete();
    },
    [handleDelete],
  );

  return (
    <Touchable
      onLongPress={canDelete ? handleDelete : undefined}
      disabled={!canDelete}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={handleAccessibilityAction}
      testID={TEST_IDS.COMMENTS.ROW}
      style={[styles.row, { paddingVertical: theme.spacing.sm }, comment.isPending && styles.pending]}
    >
      <Row gap="md" align="flex-start">
        <Avatar
          uri={comment.author.avatarUrl}
          size="sm"
          onPress={onPressAuthor ? handlePressAuthor : undefined}
        />
        <Stack gap="xs" style={styles.body}>
          <Text>
            <Text
              weight="semibold"
              onPress={onPressAuthor ? handlePressAuthor : undefined}
              accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
            >
              {comment.author.username}
            </Text>
            {` ${comment.text}`}
          </Text>
          <Text variant="caption" color={theme.colors.textSecondary}>
            {comment.isPending
              ? t(TRANSLATION_KEYS.COMMENTS_POSTING)
              : formatRelativeTime(t, comment.createdAt)}
          </Text>
        </Stack>
      </Row>
    </Touchable>
  );
});

CommentItem.displayName = 'CommentItem';

const styles = StyleSheet.create({
  row: {
    width: '100%',
  },
  body: {
    flex: 1,
  },
  pending: {
    opacity: 0.5,
  },
});

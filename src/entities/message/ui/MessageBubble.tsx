import React, { memo, useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  GestureDetector,
  useCompetingGestures,
  useLongPressGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import { Avatar, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { avatarSize, borderRadius, ms, spacing } from '@/shared/theme';
import { TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { BUBBLE_POSITIONS, BubblePosition, MESSAGE_STATUS } from '../model/constants';
import { Message, ReactionSummary } from '../model/types';
import { ReactionBadge } from './ReactionBadge';

export interface BubbleFrame {
  y: number;
  height: number;
}

export interface MessageBubbleProps {
  message: Message;
  position: BubblePosition;
  isMine: boolean;
  // The other person's photo, shown beside the last bubble of their run
  avatarUrl: string | null;
  reactions: ReactionSummary;
  onLongPress: (message: Message, frame: BubbleFrame) => void;
  onDoubleTap: (message: Message) => void;
  onPressReactions: (message: Message) => void;
  onRetry: (message: Message) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = memo(
  ({ message, position, isMine, avatarUrl, reactions, onLongPress, onDoubleTap, onPressReactions, onRetry }) => {
    const { t } = useTranslation();
    const { theme } = useTheme();
    const bubbleRef = useRef<React.ComponentRef<typeof View>>(null);
    const isFailed = message.status === MESSAGE_STATUS.FAILED;
    const isSaved = !message.status;

    const joinsPrevious = position === BUBBLE_POSITIONS.MIDDLE || position === BUBBLE_POSITIONS.LAST;
    const joinsNext = position === BUBBLE_POSITIONS.MIDDLE || position === BUBBLE_POSITIONS.FIRST;
    const showAvatar = !isMine && !joinsNext;

    const handleLongPress = useCallback(() => {
      bubbleRef.current?.measureInWindow((_x, y, _width, height) => onLongPress(message, { y, height }));
    }, [message, onLongPress]);

    const handleDoubleTap = useCallback(() => onDoubleTap(message), [message, onDoubleTap]);

    const longPress = useLongPressGesture({ runOnJS: true, enabled: isSaved, onActivate: handleLongPress });
    const doubleTap = useTapGesture({
      numberOfTaps: 2,
      runOnJS: true,
      enabled: isSaved,
      onActivate: handleDoubleTap,
    });
    const gesture = useCompetingGestures(longPress, doubleTap);

    // The corners on my side stay tight where bubbles of one run meet
    const corners = isMine
      ? {
          borderTopEndRadius: joinsPrevious ? borderRadius.sm : borderRadius.bubble,
          borderBottomEndRadius: joinsNext ? borderRadius.sm : borderRadius.bubble,
        }
      : {
          borderTopStartRadius: joinsPrevious ? borderRadius.sm : borderRadius.bubble,
          borderBottomStartRadius: joinsNext ? borderRadius.sm : borderRadius.bubble,
        };

    return (
      <View
        style={[
          styles.row,
          isMine ? styles.rowMine : styles.rowOther,
          joinsNext ? styles.joined : styles.separate,
        ]}
      >
        {!isMine && (
          <View style={styles.avatarSlot}>{showAvatar && <Avatar uri={avatarUrl} size="xs" />}</View>
        )}
        <View style={[styles.column, isMine ? styles.columnMine : styles.columnOther]}>
          <GestureDetector gesture={gesture}>
            <View
              ref={bubbleRef}
              collapsable={false}
              testID={TEST_IDS.CHAT.MESSAGE}
              style={[
                styles.bubble,
                corners,
                {
                  backgroundColor: isMine ? theme.colors.actionPrimary : theme.colors.bubbleIncoming,
                },
                message.status === MESSAGE_STATUS.PENDING && styles.pending,
              ]}
            >
              <Text color={isMine ? theme.colors.onPrimary : theme.colors.textPrimary}>
                {message.text}
              </Text>
            </View>
          </GestureDetector>
          {reactions.count > 0 && (
            <ReactionBadge summary={reactions} onPress={() => onPressReactions(message)} />
          )}
          {isFailed && (
            <Touchable onPress={() => onRetry(message)} style={styles.failed}>
              <Text variant="caption" color={theme.colors.error}>
                {t(TRANSLATION_KEYS.CHAT_NOT_DELIVERED)}
              </Text>
            </Touchable>
          )}
        </View>
      </View>
    );
  },
);

MessageBubble.displayName = 'MessageBubble';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  rowMine: {
    justifyContent: 'flex-end',
  },
  rowOther: {
    justifyContent: 'flex-start',
  },
  joined: {
    marginBottom: ms(2),
  },
  separate: {
    marginBottom: spacing.sm,
  },
  avatarSlot: {
    width: ms(avatarSize.xs),
    marginEnd: spacing.sm,
  },
  column: {
    maxWidth: '75%',
  },
  columnMine: {
    alignItems: 'flex-end',
  },
  columnOther: {
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: borderRadius.bubble,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pending: {
    opacity: 0.6,
  },
  failed: {
    paddingTop: spacing.xs,
  },
});

import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '@/app/store/hooks';
import { Conversation, useMarkConversationRead } from '@/entities/conversation';
import {
  BubbleFrame,
  DOUBLE_TAP_REACTION,
  MESSAGE_ROW_KINDS,
  Message,
  MessageBubble,
  MessageListRow,
  MessageTimeLabel,
  groupMessages,
  messageKey,
  summarizeReactions,
  useGetMessagesInfiniteQuery,
} from '@/entities/message';
import { selectCurrentUser } from '@/entities/user';
import { useIsTyping } from '@/features/chat-realtime';
import { ReactionPicker, useReactToMessage } from '@/features/react-to-message';
import { MessageComposer, useSendMessage } from '@/features/send-message';
import { EmptyState, List, ListRenderItemInfo, Loader, Text } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { APP_ICONS, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { commonStyles, layout, spacing } from '@/shared/theme';
import { ChatProfileCard } from './ChatProfileCard';
import { TypingBubble } from './TypingBubble';

export interface ChatThreadWidgetProps {
  conversation: Conversation;
  onPressProfile: () => void;
}

interface OpenPicker {
  message: Message;
  frame: BubbleFrame;
}

// One chat: messages from the oldest loaded at the top to the newest at the bottom, and the message box
export const ChatThreadWidget: React.FC<ChatThreadWidgetProps> = ({ conversation, onPressProfile }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const viewerId = useAppSelector(selectCurrentUser)?.id ?? '';
  const isTyping = useIsTyping(conversation.id);
  const { text, setText, canSend, send, retry } = useSendMessage(conversation.id);
  const react = useReactToMessage(viewerId);
  const [picker, setPicker] = useState<OpenPicker | null>(null);
  const keyboard = useReanimatedKeyboardAnimation();
  // The keyboard covers the bottom inset, so the composer sits on whichever is taller
  const composerSpace = useAnimatedStyle(() => ({
    paddingBottom: Math.max(-keyboard.height.value, insets.bottom),
  }));

  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    useGetMessagesInfiniteQuery(conversation.id);

  const newestFirst = useMemo(() => (data ? data.pages.flatMap(page => page.messages) : []), [data]);
  const rows = useMemo(() => groupMessages(newestFirst), [newestFirst]);

  const newest = newestFirst[0];
  const newestIncomingId = newestFirst.find(message => message.senderId !== viewerId)?.id ?? null;
  useMarkConversationRead(conversation.id, newestIncomingId);

  // Instagram shows "Seen" only under my message when it's the last one in the chat
  const { otherLastReadAt } = conversation;
  const seenKey =
    newest &&
    newest.senderId === viewerId &&
    !newest.status &&
    otherLastReadAt &&
    otherLastReadAt >= newest.createdAt
      ? messageKey(newest)
      : null;

  const loadOlder = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const handleLongPress = useCallback(
    (message: Message, frame: BubbleFrame) => setPicker({ message, frame }),
    [],
  );

  const handleDoubleTap = useCallback(
    (message: Message) => {
      const mine = message.reactions.find(reaction => reaction.userId === viewerId);
      if (mine?.emoji !== DOUBLE_TAP_REACTION) react(message, DOUBLE_TAP_REACTION);
    },
    [react, viewerId],
  );

  // Tapping the reactions takes mine off, if I reacted
  const handlePressReactions = useCallback(
    (message: Message) => {
      const mine = message.reactions.find(reaction => reaction.userId === viewerId);
      if (mine) react(message, mine.emoji);
    },
    [react, viewerId],
  );

  const renderRow = useCallback(
    ({ item }: ListRenderItemInfo<MessageListRow>) => {
      if (item.kind === MESSAGE_ROW_KINDS.TIME) {
        return <MessageTimeLabel createdAt={item.createdAt} />;
      }
      return (
        <View>
          <MessageBubble
            message={item.message}
            position={item.position}
            isMine={item.message.senderId === viewerId}
            avatarUrl={conversation.user.avatarUrl}
            reactions={summarizeReactions(item.message.reactions, viewerId)}
            onLongPress={handleLongPress}
            onDoubleTap={handleDoubleTap}
            onPressReactions={handlePressReactions}
            onRetry={retry}
          />
          {item.id === seenKey && (
            <Text variant="caption" align="right" color={theme.colors.textSecondary} style={styles.seen}>
              {t(TRANSLATION_KEYS.CHAT_SEEN)}
            </Text>
          )}
        </View>
      );
    },
    [
      conversation.user.avatarUrl,
      handleDoubleTap,
      handleLongPress,
      handlePressReactions,
      retry,
      seenKey,
      t,
      theme.colors.textSecondary,
      viewerId,
    ],
  );

  const renderTop = () => {
    if (isFetchingNextPage) return <Loader style={styles.olderLoader} />;
    if (hasNextPage || isLoading) return null;
    return <ChatProfileCard user={conversation.user} onPressProfile={onPressProfile} />;
  };

  const renderEmpty = () => {
    if (isLoading) return <Loader style={commonStyles.centerFlex} />;
    if (isError) {
      return (
        <EmptyState
          icon={APP_ICONS.SEND}
          title={t(TRANSLATION_KEYS.CHAT_LOAD_FAILED)}
          actionLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
          onAction={refetch}
        />
      );
    }
    return null;
  };

  const pickerMessage = picker?.message;

  return (
    <View style={commonStyles.flex1}>
      <List
        data={rows}
        keyExtractor={item => item.id}
        renderItem={renderRow}
        extraData={seenKey}
        startAtBottom
        onStartReached={loadOlder}
        onStartReachedThreshold={0.5}
        headerComponent={renderTop()}
        footerComponent={isTyping ? <TypingBubble avatarUrl={conversation.user.avatarUrl} /> : null}
        emptyComponent={renderEmpty()}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.content}
        testID={TEST_IDS.CHAT.THREAD}
      />
      <Animated.View style={composerSpace}>
        <MessageComposer
          conversationId={conversation.id}
          text={text}
          onChangeText={setText}
          canSend={canSend}
          onSend={send}
        />
      </Animated.View>
      <ReactionPicker
        anchorY={picker ? picker.frame.y : null}
        selected={
          pickerMessage?.reactions.find(reaction => reaction.userId === viewerId)?.emoji ?? null
        }
        onSelect={emoji => {
          if (pickerMessage) react(pickerMessage, emoji);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.gutter,
    paddingBottom: spacing.sm,
  },
  olderLoader: {
    paddingVertical: spacing.lg,
  },
  seen: {
    paddingBottom: spacing.sm,
  },
});

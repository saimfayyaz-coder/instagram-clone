import React, { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/store/hooks';
import {
  CONVERSATIONS_CONFIG,
  Conversation,
  ConversationItem,
  ConversationItemSkeleton,
  useConversations,
} from '@/entities/conversation';
import { selectCurrentUser } from '@/entities/user';
import { useTypingChats } from '@/features/chat-realtime';
import { EmptyState, List, ListRenderItemInfo } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { APP_ICONS, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { layout } from '@/shared/theme';

export interface ConversationListWidgetProps {
  onPressConversation: (conversation: Conversation) => void;
  onNewMessage: () => void;
}

// The inbox: chats with the latest activity first
export const ConversationListWidget: React.FC<ConversationListWidgetProps> = ({
  onPressConversation,
  onNewMessage,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const viewerId = useAppSelector(selectCurrentUser)?.id ?? '';
  const typingChats = useTypingChats();
  const { conversations, isLoading, isError, isLoadingMore, loadMore, refetch } = useConversations();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  const renderConversation = useCallback(
    ({ item }: ListRenderItemInfo<Conversation>) => (
      <ConversationItem
        conversation={item}
        viewerId={viewerId}
        isTyping={Boolean(typingChats[item.id])}
        onPress={onPressConversation}
      />
    ),
    [onPressConversation, typingChats, viewerId],
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View>
          {Array.from({ length: CONVERSATIONS_CONFIG.SKELETON_ROWS }, (_, index) => (
            <ConversationItemSkeleton key={index} />
          ))}
        </View>
      );
    }
    if (isError) {
      return (
        <EmptyState
          icon={APP_ICONS.SEND}
          title={t(TRANSLATION_KEYS.CHAT_INBOX_LOAD_FAILED)}
          actionLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
          onAction={refetch}
        />
      );
    }
    return (
      <EmptyState
        icon={APP_ICONS.SEND}
        title={t(TRANSLATION_KEYS.CHAT_EMPTY_TITLE)}
        subtitle={t(TRANSLATION_KEYS.CHAT_EMPTY_SUBTITLE)}
        actionLabel={t(TRANSLATION_KEYS.CHAT_SEND_MESSAGE)}
        onAction={onNewMessage}
      />
    );
  };

  return (
    <List
      data={conversations}
      keyExtractor={item => item.id}
      renderItem={renderConversation}
      extraData={typingChats}
      emptyComponent={renderEmpty()}
      isLoadingMore={isLoadingMore}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      contentContainerStyle={styles.content}
      testID={TEST_IDS.CHAT.INBOX}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={theme.colors.textSecondary}
          colors={[theme.colors.actionPrimary]}
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.gutter,
    paddingBottom: layout.screenBottom,
  },
});

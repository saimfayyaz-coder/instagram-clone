import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { skipToken } from '@reduxjs/toolkit/query';
import { Header, Input, LoadingHudOverlay, Screen, Section } from '@/shared/ui';
import { Conversation } from '@/entities/conversation';
import { UserSummary, USER_SEARCH_CONFIG, useSearchUsersQuery } from '@/entities/user';
import { useStartConversation } from '@/features/start-conversation';
import { UserListWidget } from '@/widgets/user-list';
import { useDebouncedCallback } from '@/shared/hooks';
import { APP_ICONS, MAIN_ROUTES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { MainStackParamList } from '@/shared/types';
import { spacing } from '@/shared/theme';

const NO_USERS: UserSummary[] = [];

// "New message": search people and open a chat with one of them
export const NewMessagePage: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const { debouncedCallback: updateQuery } = useDebouncedCallback(
    (value: string) => setQuery(value.trim()),
    USER_SEARCH_CONFIG.DEBOUNCE_MS,
  );
  const { data, isFetching, isError, refetch } = useSearchUsersQuery(query || skipToken);

  const openChat = useCallback(
    (conversation: Conversation) =>
      navigation.replace(MAIN_ROUTES.CHAT_CONVERSATION, {
        conversationId: conversation.id,
        userId: conversation.user.id,
        username: conversation.user.username,
      }),
    [navigation],
  );
  const { start, isStarting } = useStartConversation(openChat);

  const handleChangeText = useCallback(
    (value: string) => {
      setText(value);
      updateQuery(value);
    },
    [updateQuery],
  );

  const handlePressUser = useCallback((user: UserSummary) => start(user.id), [start]);
  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);
  const hasQuery = query.length > 0;

  return (
    <Screen header={<Header title={t(TRANSLATION_KEYS.CHAT_NEW_MESSAGE)} onBack={handleGoBack} />}>
      <Section style={styles.searchBar}>
        <Input
          value={text}
          onChangeText={handleChangeText}
          placeholder={t(TRANSLATION_KEYS.SEARCH_PLACEHOLDER)}
          maxLength={USER_SEARCH_CONFIG.MAX_LENGTH}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
          testID={TEST_IDS.SEARCH.INPUT}
        />
      </Section>
      <UserListWidget
        users={hasQuery && data ? data : NO_USERS}
        isLoading={hasQuery && isFetching && !data}
        isError={hasQuery && isError}
        onRetry={refetch}
        onPressUser={handlePressUser}
        showFollowButton={false}
        emptyIcon={APP_ICONS.SEARCH}
        emptyTitle={
          hasQuery
            ? t(TRANSLATION_KEYS.SEARCH_NO_RESULTS, { query })
            : t(TRANSLATION_KEYS.SEARCH_PROMPT_TITLE)
        }
        errorTitle={t(TRANSLATION_KEYS.SEARCH_FAILED)}
        retryLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
      />
      <LoadingHudOverlay visible={isStarting} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  searchBar: {
    paddingVertical: spacing.sm,
  },
});

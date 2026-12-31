import React, { useCallback, useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Header, headerActions, Screen } from '@/shared/ui';
import { useAppSelector } from '@/app/store/hooks';
import { Conversation } from '@/entities/conversation';
import { selectCurrentUser } from '@/entities/user';
import { ConversationListWidget } from '@/widgets/conversation-list';
import { MAIN_ROUTES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { MainStackParamList } from '@/shared/types';

// The Messages tab: my username on top, the compose button and the inbox
export const ChatPage: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const currentUser = useAppSelector(selectCurrentUser);

  const handleNewMessage = useCallback(() => navigation.navigate(MAIN_ROUTES.NEW_MESSAGE), [navigation]);

  const handlePressConversation = useCallback(
    ({ id, user }: Conversation) =>
      navigation.navigate(MAIN_ROUTES.CHAT_CONVERSATION, {
        conversationId: id,
        userId: user.id,
        username: user.username,
      }),
    [navigation],
  );

  const rightActions = useMemo(
    () => [
      headerActions.compose(handleNewMessage, {
        accessibilityLabel: t(TRANSLATION_KEYS.CHAT_NEW_MESSAGE),
      }),
    ],
    [handleNewMessage, t],
  );

  return (
    <Screen
      header={
        <Header
          leftTitle={currentUser?.username ?? t(TRANSLATION_KEYS.CHAT_TITLE)}
          rightActions={rightActions}
        />
      }
    >
      <ConversationListWidget
        onPressConversation={handlePressConversation}
        onNewMessage={handleNewMessage}
      />
    </Screen>
  );
};

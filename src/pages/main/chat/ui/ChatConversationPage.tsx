import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { EmptyState, Header, HeaderBackButton, Loader, Row, Screen, Text, Touchable } from '@/shared/ui';
import { setOpenConversationId, useGetConversationQuery } from '@/entities/conversation';
import { PresenceAvatar, formatActiveStatus, isActiveNow } from '@/entities/user';
import { useIsTyping } from '@/features/chat-realtime';
import { ChatThreadWidget } from '@/widgets/chat-thread';
import { useTheme } from '@/shared/hooks';
import { ACCESSIBILITY_ROLES, APP_ICONS, MAIN_ROUTES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { MainStackParamList } from '@/shared/types';
import { avatarSize, commonStyles } from '@/shared/theme';

type ChatConversationRouteProp = RouteProp<MainStackParamList, typeof MAIN_ROUTES.CHAT_CONVERSATION>;

// One chat. Its header shows who it's with and whether they're active or typing.
export const ChatConversationPage: React.FC = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { params } = useRoute<ChatConversationRouteProp>();
  const { data: conversation, isLoading, isError, refetch } = useGetConversationQuery(
    params.conversationId,
  );
  const isTyping = useIsTyping(params.conversationId);

  useFocusEffect(
    useCallback(() => {
      setOpenConversationId(params.conversationId);
      return () => setOpenConversationId(null);
    }, [params.conversationId]),
  );

  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);
  const handleOpenProfile = useCallback(
    () => navigation.navigate(MAIN_ROUTES.USER_PROFILE, { userId: params.userId, username: params.username }),
    [navigation, params.userId, params.username],
  );

  const user = conversation?.user;
  const status = isTyping
    ? t(TRANSLATION_KEYS.CHAT_TYPING)
    : formatActiveStatus(t, user?.lastActiveAt ?? null);

  const header = (
    <Header
      left={
        <Row gap="sm" style={styles.person}>
          <HeaderBackButton onPress={handleGoBack} />
          <Touchable
            onPress={handleOpenProfile}
            accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
            style={styles.person}
          >
            <Row gap="sm">
              <PresenceAvatar
                uri={user?.avatarUrl ?? null}
                size={avatarSize.sm}
                isActive={isActiveNow(user?.lastActiveAt ?? null)}
              />
              <View style={styles.person}>
                <Text weight="bold" numberOfLines={1}>
                  {user?.name || params.username}
                </Text>
                {status && (
                  <Text variant="caption" color={theme.colors.textSecondary} numberOfLines={1}>
                    {status}
                  </Text>
                )}
              </View>
            </Row>
          </Touchable>
        </Row>
      }
      showBottomBorder
    />
  );

  const renderContent = () => {
    if (conversation) {
      return <ChatThreadWidget conversation={conversation} onPressProfile={handleOpenProfile} />;
    }
    if (isLoading) return <Loader style={commonStyles.centerFlex} />;
    return (
      <EmptyState
        icon={APP_ICONS.SEND}
        title={t(TRANSLATION_KEYS.CHAT_LOAD_FAILED)}
        actionLabel={isError ? t(TRANSLATION_KEYS.COMMON_TRY_AGAIN) : undefined}
        onAction={refetch}
      />
    );
  };

  return <Screen header={header}>{renderContent()}</Screen>;
};

const styles = StyleSheet.create({
  person: {
    flexShrink: 1,
  },
});

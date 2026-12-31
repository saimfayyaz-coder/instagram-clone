import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ChatUser } from '@/entities/conversation';
import { Avatar, Button, Stack, Text } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { avatarSize, spacing } from '@/shared/theme';
import { BUTTON_VARIANTS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';

export interface ChatProfileCardProps {
  user: ChatUser;
  onPressProfile: () => void;
}

// Shown above the first message, like Instagram's chat intro
export const ChatProfileCard: React.FC<ChatProfileCardProps> = ({ user, onPressProfile }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <Stack gap="xs" align="center" style={styles.card}>
      <Avatar uri={user.avatarUrl} size={avatarSize.xl} />
      {Boolean(user.name) && (
        <Text variant="subheading" weight="bold">
          {user.name}
        </Text>
      )}
      <Text color={theme.colors.textSecondary}>{user.username}</Text>
      <View style={styles.button}>
        <Button
          title={t(TRANSLATION_KEYS.CHAT_VIEW_PROFILE)}
          variant={BUTTON_VARIANTS.SECONDARY}
          size="sm"
          onPress={onPressProfile}
        />
      </View>
    </Stack>
  );
};

const styles = StyleSheet.create({
  card: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  button: {
    paddingTop: spacing.md,
  },
});

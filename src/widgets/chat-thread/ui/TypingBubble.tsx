import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Avatar, Row, Text } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { borderRadius, spacing } from '@/shared/theme';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';

// The other person's "Typing..." bubble at the bottom of the chat
export const TypingBubble: React.FC<{ avatarUrl: string | null }> = ({ avatarUrl }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <Row gap="sm" style={styles.row}>
      <Avatar uri={avatarUrl} size="xs" />
      <View style={[styles.bubble, { backgroundColor: theme.colors.bubbleIncoming }]}>
        <Text color={theme.colors.textSecondary}>{t(TRANSLATION_KEYS.CHAT_TYPING)}</Text>
      </View>
    </Row>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-end',
    paddingBottom: spacing.sm,
  },
  bubble: {
    borderRadius: borderRadius.bubble,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});

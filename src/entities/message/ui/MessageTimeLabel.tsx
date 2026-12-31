import React from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { spacing } from '@/shared/theme';
import { formatMessageTime } from '../lib/formatMessageTime';

export const MessageTimeLabel: React.FC<{ createdAt: string }> = ({ createdAt }) => {
  const { i18n } = useTranslation();
  const { theme } = useTheme();

  return (
    <Text variant="caption" align="center" color={theme.colors.textSecondary} style={styles.label}>
      {formatMessageTime(createdAt, i18n.language)}
    </Text>
  );
};

const styles = StyleSheet.create({
  label: {
    paddingVertical: spacing.lg,
  },
});

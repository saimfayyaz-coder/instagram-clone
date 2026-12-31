import React from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Row, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { borderRadius, ms, spacing } from '@/shared/theme';
import { ACCESSIBILITY_ROLES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { ReactionSummary } from '../model/types';

export interface ReactionBadgeProps {
  summary: ReactionSummary;
  onPress: () => void;
}

// The emoji pill under a bubble; the count shows once more than one person reacted
export const ReactionBadge: React.FC<ReactionBadgeProps> = ({ summary, onPress }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <Touchable
      onPress={onPress}
      accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
      accessibilityLabel={`${t(TRANSLATION_KEYS.CHAT_REACTIONS)} ${summary.emojis.join(' ')}`}
      testID={TEST_IDS.CHAT.REACTION}
      style={[
        styles.badge,
        { backgroundColor: theme.colors.bubbleIncoming, borderColor: theme.colors.bgPrimary },
      ]}
    >
      <Row gap="xs">
        <Text variant="caption">{summary.emojis.join('')}</Text>
        {summary.count > 1 && (
          <Text variant="caption" color={theme.colors.textSecondary}>
            {summary.count}
          </Text>
        )}
      </Row>
    </Touchable>
  );
};

const styles = StyleSheet.create({
  badge: {
    // Overlaps the bubble's bottom edge, like Instagram
    marginTop: -spacing.sm,
    marginHorizontal: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: ms(2),
    borderRadius: borderRadius.full,
    borderWidth: 2,
  },
});

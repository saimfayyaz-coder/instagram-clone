import React, { useCallback } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { MESSAGES_CONFIG } from '@/entities/message';
import { Row, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { borderRadius, hitSlop, layout, sizes, spacing } from '@/shared/theme';
import { ACCESSIBILITY_ROLES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { useTypingSignal } from '../model/useTypingSignal';

export interface MessageComposerProps {
  conversationId: string;
  text: string;
  onChangeText: (text: string) => void;
  canSend: boolean;
  onSend: () => void;
}

// Instagram's pill-shaped "Message..." box; "Send" shows once there is text
export const MessageComposer: React.FC<MessageComposerProps> = ({
  conversationId,
  text,
  onChangeText,
  canSend,
  onSend,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const signalTyping = useTypingSignal(conversationId);

  const handleChangeText = useCallback(
    (value: string) => {
      onChangeText(value);
      if (value.trim()) signalTyping();
    },
    [onChangeText, signalTyping],
  );

  return (
    <Row
      gap="sm"
      style={[styles.pill, { backgroundColor: theme.colors.bubbleIncoming }]}
    >
      <TextInput
        value={text}
        onChangeText={handleChangeText}
        placeholder={t(TRANSLATION_KEYS.CHAT_PLACEHOLDER)}
        placeholderTextColor={theme.colors.textSecondary}
        accessibilityLabel={t(TRANSLATION_KEYS.CHAT_PLACEHOLDER)}
        maxLength={MESSAGES_CONFIG.MAX_LENGTH}
        multiline
        style={[
          styles.input,
          {
            color: theme.colors.textPrimary,
            fontFamily: theme.typography.fontFamilies.regular,
            fontSize: theme.typography.fontSizes.md,
          },
        ]}
        testID={TEST_IDS.CHAT.INPUT}
      />
      {canSend && (
        <Touchable
          onPress={onSend}
          hitSlop={hitSlop.md}
          accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
          testID={TEST_IDS.CHAT.SEND}
        >
          <Text weight="semibold" color={theme.colors.actionPrimary}>
            {t(TRANSLATION_KEYS.CHAT_SEND)}
          </Text>
        </Touchable>
      )}
    </Row>
  );
};

const styles = StyleSheet.create({
  pill: {
    marginHorizontal: layout.gutter,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.bubble,
  },
  input: {
    flex: 1,
    maxHeight: sizes.composerMaxHeight,
    paddingVertical: spacing.sm,
  },
});

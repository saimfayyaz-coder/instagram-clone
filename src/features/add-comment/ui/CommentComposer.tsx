import React from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Avatar, BottomSheetTextInput, Row, Stack, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { hitSlop, sizes } from '@/shared/theme';
import { ACCESSIBILITY_ROLES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { COMMENTS_CONFIG } from '@/entities/comment';
import { useAddComment } from '../model/useAddComment';

export interface CommentComposerProps {
  postId: string | null;
}

// Avatar, a growing text box and "Post". Lives inside a Sheet footer so it stays above the keyboard.
export const CommentComposer: React.FC<CommentComposerProps> = ({ postId }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { text, setText, canSubmit, submit, avatarUrl } = useAddComment(postId);

  const showCounter = text.length >= COMMENTS_CONFIG.COUNTER_FROM;

  return (
    <Stack gap="xs">
      <Row gap="md">
        <Avatar uri={avatarUrl} size="sm" />
        <BottomSheetTextInput
          value={text}
          onChangeText={setText}
          placeholder={t(TRANSLATION_KEYS.COMMENTS_PLACEHOLDER)}
          placeholderTextColor={theme.colors.textSecondary}
          accessibilityLabel={t(TRANSLATION_KEYS.COMMENTS_PLACEHOLDER)}
          maxLength={COMMENTS_CONFIG.MAX_LENGTH}
          multiline
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontFamilies.regular,
              fontSize: theme.typography.fontSizes.md,
              paddingVertical: theme.spacing.sm,
            },
          ]}
          testID={TEST_IDS.COMMENTS.INPUT}
        />
        <Touchable
          onPress={submit}
          disabled={!canSubmit}
          hitSlop={hitSlop.md}
          accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
          accessibilityState={{ disabled: !canSubmit }}
          testID={TEST_IDS.COMMENTS.SUBMIT_BUTTON}
        >
          <Text
            weight="semibold"
            color={canSubmit ? theme.colors.actionPrimary : theme.colors.actionPrimaryDisabled}
          >
            {t(TRANSLATION_KEYS.COMMENTS_POST)}
          </Text>
        </Touchable>
      </Row>
      {showCounter && (
        <Text variant="caption" align="right" color={theme.colors.textSecondary}>
          {t(TRANSLATION_KEYS.COMMENTS_COUNTER, {
            value: text.length,
            max: COMMENTS_CONFIG.MAX_LENGTH,
          })}
        </Text>
      )}
    </Stack>
  );
};

const styles = StyleSheet.create({
  input: {
    flex: 1,
    maxHeight: sizes.composerMaxHeight,
  },
});

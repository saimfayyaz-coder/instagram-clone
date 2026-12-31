import React from 'react';
import { Modal, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MESSAGE_REACTIONS, MessageReactionEmoji } from '@/entities/message';
import { Row, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { borderRadius, ms, spacing } from '@/shared/theme';
import { ACCESSIBILITY_ROLES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';

export interface ReactionPickerProps {
  // Where the pressed bubble is on screen; null hides the picker
  anchorY: number | null;
  selected: MessageReactionEmoji | null;
  onSelect: (emoji: MessageReactionEmoji) => void;
  onClose: () => void;
}

// The emoji bar that opens above a long-pressed message
export const ReactionPicker: React.FC<ReactionPickerProps> = ({ anchorY, selected, onSelect, onClose }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const top = Math.max((anchorY ?? 0) - styles.bar.height - spacing.sm, insets.top + spacing.sm);

  return (
    <Modal visible={anchorY !== null} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.backdropOverlay }]}
        onPress={onClose}
      />
      <Row
        justify="space-around"
        accessibilityLabel={t(TRANSLATION_KEYS.CHAT_REACT)}
        style={[styles.bar, { top, backgroundColor: theme.colors.dialogBg }]}
      >
        {MESSAGE_REACTIONS.map(emoji => (
          <Touchable
            key={emoji}
            onPress={() => onSelect(emoji)}
            accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
            accessibilityLabel={emoji}
            style={[styles.emoji, emoji === selected && { backgroundColor: theme.colors.bubbleIncoming }]}
          >
            <Text style={styles.emojiText}>{emoji}</Text>
          </Touchable>
        ))}
      </Row>
    </Modal>
  );
};

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    start: spacing.lg,
    end: spacing.lg,
    height: ms(56),
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
  },
  emoji: {
    padding: spacing.xs,
    borderRadius: borderRadius.full,
  },
  emojiText: {
    fontSize: ms(28),
    lineHeight: ms(36),
  },
});

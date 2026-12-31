import React, { memo, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PresenceAvatar, isActiveNow } from '@/entities/user';
import { Row, Text, Touchable } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { avatarSize, layout, sizes } from '@/shared/theme';
import { ACCESSIBILITY_ROLES, TEST_IDS } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { formatRelativeTime } from '@/shared/lib/formatters';
import { Conversation } from '../model/types';

export interface ConversationItemProps {
  conversation: Conversation;
  viewerId: string;
  isTyping: boolean;
  onPress: (conversation: Conversation) => void;
}

// An inbox row: avatar, username and "last message · 2h", bold with a blue dot while unread
export const ConversationItem: React.FC<ConversationItemProps> = memo(
  ({ conversation, viewerId, isTyping, onPress }) => {
    const { t } = useTranslation();
    const { theme } = useTheme();
    const { user, lastMessage, isUnread } = conversation;

    const handlePress = useCallback(() => onPress(conversation), [conversation, onPress]);

    let preview = '';
    if (isTyping) {
      preview = t(TRANSLATION_KEYS.CHAT_TYPING);
    } else if (lastMessage) {
      const text =
        lastMessage.senderId === viewerId
          ? t(TRANSLATION_KEYS.CHAT_YOU, { text: lastMessage.text })
          : lastMessage.text;
      preview = t(TRANSLATION_KEYS.CHAT_PREVIEW_WITH_TIME, {
        text,
        time: formatRelativeTime(t, lastMessage.createdAt),
      });
    }

    return (
      <Touchable
        onPress={handlePress}
        activeOpacity={0.7}
        accessibilityRole={ACCESSIBILITY_ROLES.BUTTON}
        accessibilityLabel={`${user.username} ${preview}`}
        testID={TEST_IDS.CHAT.INBOX_ROW}
        style={styles.row}
      >
        <Row gap="md">
          <PresenceAvatar
            uri={user.avatarUrl}
            size={avatarSize.md}
            isActive={isActiveNow(user.lastActiveAt)}
          />
          <View style={styles.text}>
            <Text weight={isUnread ? 'bold' : 'regular'} numberOfLines={1}>
              {user.name || user.username}
            </Text>
            <Text
              variant="caption"
              weight={isUnread ? 'bold' : 'regular'}
              color={isUnread ? theme.colors.textPrimary : theme.colors.textSecondary}
              numberOfLines={1}
            >
              {preview}
            </Text>
          </View>
          {isUnread && <View style={[styles.dot, { backgroundColor: theme.colors.actionPrimary }]} />}
        </Row>
      </Touchable>
    );
  },
);

ConversationItem.displayName = 'ConversationItem';

const styles = StyleSheet.create({
  row: {
    paddingVertical: layout.listItemVertical / 2,
  },
  text: {
    flex: 1,
  },
  dot: {
    width: sizes.unreadDot,
    height: sizes.unreadDot,
    borderRadius: sizes.unreadDot / 2,
  },
});

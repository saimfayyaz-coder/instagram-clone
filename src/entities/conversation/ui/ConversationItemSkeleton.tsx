import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Row, Skeleton } from '@/shared/ui';
import { avatarSize, layout, ms, sizes, spacing } from '@/shared/theme';

// Gray stand-in for a ConversationItem while the inbox loads
export const ConversationItemSkeleton: React.FC = () => (
  <Row gap="md" style={styles.row}>
    <Skeleton width={ms(avatarSize.md)} height={ms(avatarSize.md)} circle />
    <View style={styles.text}>
      <Skeleton width="40%" height={sizes.skeletonLine} />
      <Skeleton width="65%" height={sizes.skeletonLine} />
    </View>
  </Row>
);

const styles = StyleSheet.create({
  row: {
    paddingVertical: layout.listItemVertical / 2,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Row, Skeleton } from '@/shared/ui';
import { avatarSize, layout, ms, sizes, spacing } from '@/shared/theme';

// Gray stand-in for a NotificationItem while the list loads
export const NotificationItemSkeleton: React.FC = () => (
  <Row gap="md" style={styles.row}>
    <Skeleton width={ms(avatarSize.listItem)} height={ms(avatarSize.listItem)} circle />
    <View style={styles.text}>
      <Skeleton width="80%" height={sizes.skeletonLine} />
      <Skeleton width="45%" height={sizes.skeletonLine} />
    </View>
    <Skeleton width={sizes.thumbMd} height={sizes.thumbMd} />
  </Row>
);

const styles = StyleSheet.create({
  row: {
    paddingVertical: layout.listItemVertical,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});

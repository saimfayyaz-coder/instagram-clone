import React from 'react';
import {
  RefreshControlProps,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { spacing } from '@/shared/theme';
import { ListFooter } from './ListFooter';

export interface ListRenderItemInfo<T> {
  item: T;
  index: number;
}

export interface ListProps<T> {
  data: readonly T[];
  renderItem: (info: ListRenderItemInfo<T>) => React.ReactElement | null;
  keyExtractor: (item: T, index: number) => string;
  // Anything outside `data` that changes how rows look
  extraData?: unknown;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  // Shows a spinner under the last row while the next page loads
  isLoadingMore?: boolean;
  // Shown under the last row when no page is loading (e.g. "all caught up")
  footerComponent?: React.ReactElement | null;
  // Shown when `data` is empty (loading, error or empty state)
  emptyComponent?: React.ReactElement | null;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  initialScrollIndex?: number;
  // Keeps the rows on screen in place when rows above them change or load. Off by default
  // (like FlatList) so new rows at the top, e.g. after a refresh, show up instead of hiding above.
  maintainVisibleContentPosition?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps'];
  keyboardDismissMode?: ScrollViewProps['keyboardDismissMode'];
  showsVerticalScrollIndicator?: boolean;
  testID?: string;
}

// A vertical list of rows (feeds, people lists). Built on FlashList, which recycles row views
// while scrolling instead of creating new ones; rows with local state must reset it per item
// with useRecyclingState.
export const List = <T,>({
  data,
  renderItem,
  keyExtractor,
  extraData,
  onEndReached,
  onEndReachedThreshold,
  isLoadingMore,
  footerComponent,
  emptyComponent,
  refreshControl,
  initialScrollIndex,
  maintainVisibleContentPosition = false,
  contentContainerStyle,
  keyboardShouldPersistTaps,
  keyboardDismissMode,
  showsVerticalScrollIndicator = false,
  testID,
}: ListProps<T>) => (
  <FlashList
    data={data}
    renderItem={renderItem}
    keyExtractor={keyExtractor}
    extraData={extraData}
    onEndReached={onEndReached}
    onEndReachedThreshold={onEndReachedThreshold}
    ListFooterComponent={
      <ListFooter isLoadingMore={isLoadingMore} style={styles.footer} fallback={footerComponent} />
    }
    ListEmptyComponent={emptyComponent}
    refreshControl={refreshControl}
    initialScrollIndex={initialScrollIndex}
    maintainVisibleContentPosition={{ disabled: !maintainVisibleContentPosition }}
    contentContainerStyle={contentContainerStyle}
    keyboardShouldPersistTaps={keyboardShouldPersistTaps}
    keyboardDismissMode={keyboardDismissMode}
    showsVerticalScrollIndicator={showsVerticalScrollIndicator}
    testID={testID}
  />
);

const styles = StyleSheet.create({
  footer: {
    paddingVertical: spacing.xl,
  },
});

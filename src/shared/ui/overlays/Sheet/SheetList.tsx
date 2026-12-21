import React from 'react';
import { StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useBottomSheetScrollableCreator } from '@gorhom/bottom-sheet';
import { ListFooter } from '@/shared/ui/list/ListFooter';
import { useTheme } from '@/shared/hooks/useTheme';

export interface SheetListRenderItemInfo<T> {
  item: T;
  index: number;
}

export interface SheetListProps<T> {
  data: readonly T[];
  renderItem: (info: SheetListRenderItemInfo<T>) => React.ReactElement | null;
  keyExtractor: (item: T, index: number) => string;
  // Anything outside `data` that changes how rows look
  extraData?: unknown;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  // Shows a spinner under the last row while the next page loads
  isLoadingMore?: boolean;
  // Shown when `data` is empty (loading, error or empty state)
  emptyComponent?: React.ReactElement | null;
  // Horizontal padding; defaults to theme.layout.sheetGutter
  gutter?: number;
  // Space under the last row; defaults to theme.spacing.lg
  paddingBottom?: number;
  testID?: string;
}

// A long list inside a Sheet. Built on FlashList; the sheet's scroll creator lets scrolling and
// dragging the sheet work together, and keeps the last row clear of a SheetFooter.
export const SheetList = <T,>({
  data,
  renderItem,
  keyExtractor,
  extraData,
  onEndReached,
  onEndReachedThreshold,
  isLoadingMore,
  emptyComponent,
  gutter,
  paddingBottom,
  testID,
}: SheetListProps<T>) => {
  const { theme } = useTheme();
  const renderScrollComponent = useBottomSheetScrollableCreator({
    enableFooterMarginAdjustment: true,
  });

  return (
    <FlashList
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      extraData={extraData}
      renderScrollComponent={renderScrollComponent}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      ListFooterComponent={
        <ListFooter
          isLoadingMore={isLoadingMore}
          style={{ paddingVertical: theme.spacing.lg }}
        />
      }
      ListEmptyComponent={emptyComponent}
      contentContainerStyle={{
        ...styles.content,
        paddingHorizontal: gutter ?? theme.layout.sheetGutter,
        paddingBottom: paddingBottom ?? theme.spacing.lg,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      testID={testID}
    />
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
});

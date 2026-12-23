import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { Loader } from '@/shared/ui/primitives/Loader';

export interface ListFooterProps {
  isLoadingMore?: boolean;
  style?: StyleProp<ViewStyle>;
  // Shown when no page is loading
  fallback?: React.ReactElement | null;
}

// Footer shared by List and SheetList: a spinner while the next page loads
export const ListFooter: React.FC<ListFooterProps> = ({ isLoadingMore, style, fallback = null }) =>
  isLoadingMore ? <Loader style={style} /> : fallback;

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheetFooter, BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardState } from 'react-native-keyboard-controller';
import { useTheme } from '@/shared/hooks/useTheme';

export interface SheetFooterProps extends BottomSheetFooterProps {
  children: React.ReactNode;
  testID?: string;
}

// Bar pinned to the bottom of a Sheet (and above the keyboard), e.g. a comment box.
// Use it inside the Sheet's footerComponent and pass the footer props through.
export const SheetFooter: React.FC<SheetFooterProps> = ({
  children,
  animatedFooterPosition,
  testID,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  // The home indicator gap is only needed while the keyboard is closed
  const isKeyboardVisible = useKeyboardState(state => state.isVisible);

  return (
    <BottomSheetFooter animatedFooterPosition={animatedFooterPosition}>
      <View
        testID={testID}
        style={[
          styles.container,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.divider,
            paddingHorizontal: theme.layout.sheetGutter,
            paddingTop: theme.spacing.sm,
            paddingBottom: (isKeyboardVisible ? 0 : insets.bottom) + theme.spacing.sm,
          },
        ]}
      >
        {children}
      </View>
    </BottomSheetFooter>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

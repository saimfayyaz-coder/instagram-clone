import React, { forwardRef, useMemo, useCallback, useRef } from 'react';
import { StyleSheet, StyleProp, ViewStyle } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetBackdropProps,
  BottomSheetModalProps,
  ANIMATION_CONFIGS,
} from '@gorhom/bottom-sheet';
import { useReducedMotion, ReduceMotion } from 'react-native-reanimated';
import { useTheme } from '@/shared/hooks/useTheme';
import { ms } from '@/shared/theme';
import { SheetName } from '@/shared/constants';
import { BREADCRUMB_CATEGORIES, monitoring } from '@/shared/lib/monitoring';

export interface SheetProps {
  // Shown in monitoring breadcrumbs when the sheet opens and closes
  name: SheetName;
  children: React.ReactNode;
  // Omit to size the sheet to its content
  snapPoints?: (string | number)[];
  index?: number;
  enableDynamicSizing?: boolean;
  enablePanDownToClose?: boolean;
  showBackdrop?: boolean;
  onDismiss?: () => void;
  onChange?: (index: number) => void;
  backgroundStyle?: StyleProp<ViewStyle>;
  handleIndicatorStyle?: StyleProp<ViewStyle>;
  // Stays pinned to the bottom of the sheet, e.g. a comment box (render it in SheetFooter)
  footerComponent?: BottomSheetModalProps['footerComponent'];
  // How the sheet moves when a text input inside it opens the keyboard
  keyboardBehavior?: BottomSheetModalProps['keyboardBehavior'];
  keyboardBlurBehavior?: BottomSheetModalProps['keyboardBlurBehavior'];
  android_keyboardInputMode?: BottomSheetModalProps['android_keyboardInputMode'];
}

// Themed modal bottom sheet. Open/close it through a BottomSheetModal ref
// (ref.current?.present() / dismiss()). Wrap static content in SheetContent.
export const Sheet = forwardRef<BottomSheetModal, SheetProps>(
  (
    {
      name,
      children,
      snapPoints,
      index = 0,
      enableDynamicSizing,
      enablePanDownToClose = true,
      showBackdrop = true,
      onDismiss,
      onChange,
      backgroundStyle,
      handleIndicatorStyle,
      footerComponent,
      keyboardBehavior,
      keyboardBlurBehavior,
      android_keyboardInputMode,
    },
    ref
  ) => {
    const { theme } = useTheme();
    const reducedMotion = useReducedMotion();

    const resolvedSnapPoints = useMemo(
      () => (snapPoints && snapPoints.length > 0 ? snapPoints : undefined),
      [snapPoints]
    );

    const isDynamicSizing = enableDynamicSizing ?? (resolvedSnapPoints === undefined);

    // onChange fires on every snap change; only the first one after opening is an "opened" step
    const isOpen = useRef(false);

    const handleDismiss = useCallback(() => {
      isOpen.current = false;
      monitoring.addBreadcrumb({ category: BREADCRUMB_CATEGORIES.SHEET, message: `${name} closed` });
      onDismiss?.();
    }, [name, onDismiss]);

    const handleChange = useCallback(
      (sheetIndex: number) => {
        if (sheetIndex >= 0 && !isOpen.current) {
          isOpen.current = true;
          monitoring.addBreadcrumb({ category: BREADCRUMB_CATEGORIES.SHEET, message: `${name} opened` });
        }
        onChange?.(sheetIndex);
      },
      [name, onChange]
    );

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => {
        if (!showBackdrop) return null;
        return (
          <BottomSheetBackdrop
            {...props}
            opacity={0.5}
            enableTouchThrough={false}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            style={[
              { backgroundColor: theme.colors.backdropColor },
              StyleSheet.absoluteFill,
            ]}
          />
        );
      },
      [showBackdrop, theme.colors.backdropColor]
    );

    return (
      <BottomSheetModal
        ref={ref}
        {...(resolvedSnapPoints ? { snapPoints: resolvedSnapPoints } : {})}
        index={index}
        animateOnMount={!reducedMotion}
        animationConfigs={{
          ...ANIMATION_CONFIGS,
          reduceMotion: ReduceMotion.Never,
        }}
        enableDismissOnClose
        enableDynamicSizing={isDynamicSizing}
        enablePanDownToClose={enablePanDownToClose}
        handleIndicatorStyle={[
          styles.handleBar,
          { backgroundColor: theme.colors.bottomSheetHandleBar },
          handleIndicatorStyle,
        ]}
        backgroundStyle={[
          styles.background,
          { backgroundColor: theme.colors.surface },
          backgroundStyle,
        ]}
        onChange={handleChange}
        onDismiss={handleDismiss}
        backdropComponent={renderBackdrop}
        footerComponent={footerComponent}
        keyboardBehavior={keyboardBehavior}
        keyboardBlurBehavior={keyboardBlurBehavior}
        android_keyboardInputMode={android_keyboardInputMode}
      >
        {children}
      </BottomSheetModal>
    );
  }
);

Sheet.displayName = 'Sheet';

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: ms(20),
    borderTopRightRadius: ms(20),
  },
  handleBar: {
    width: ms(36),
    height: ms(4),
    borderRadius: ms(2),
    marginTop: ms(8),
  },
});

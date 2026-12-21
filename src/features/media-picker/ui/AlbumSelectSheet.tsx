import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Sheet, SheetHeader, SheetList, ListItem, Icon } from '@/shared/ui';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/shared/hooks';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { ms, commonStyles, iconSize, layout, spacing } from '@/shared/theme';
import { APP_ICONS, GALLERY_CONFIG, SHEET_NAMES } from '@/shared/constants';
import { MediaAlbum } from '@/shared/types';

export interface AlbumSelectSheetProps {
  bottomSheetRef: React.RefObject<BottomSheetModal | null>;
  albums: MediaAlbum[];
  selectedAlbum: string;
  onSelectAlbum: (albumTitle: string) => void;
}

export const AlbumSelectSheet: React.FC<AlbumSelectSheetProps> = ({
  bottomSheetRef,
  albums,
  selectedAlbum,
  onSelectAlbum,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const snapPoints = useMemo(() => ['85%'], []);

  const handleSelect = useCallback(
    (title: string) => {
      onSelectAlbum(title);
      bottomSheetRef.current?.dismiss();
    },
    [onSelectAlbum, bottomSheetRef],
  );

  const renderItem = useCallback(
    ({ item }: { item: MediaAlbum }) => (
      <ListItem
        title={
          item.title === GALLERY_CONFIG.RECENTS_ALBUM_TITLE
            ? t(TRANSLATION_KEYS.MEDIA_PICKER_RECENTS)
            : item.title
        }
        subtitle={item.count === undefined ? undefined : item.count.toLocaleString()}
        selected={item.title === selectedAlbum}
        onPress={() => handleSelect(item.title)}
        left={
          <View
            style={[
              commonStyles.center,
              styles.albumIconBox,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Icon
              type="Ionicons"
              name={APP_ICONS.IMAGES}
              size={iconSize.md}
              color={theme.colors.textPrimary}
            />
          </View>
        }
      />
    ),
    [selectedAlbum, theme, handleSelect, t],
  );

  const keyExtractor = useCallback((item: MediaAlbum) => item.title, []);

  return (
    <Sheet
      name={SHEET_NAMES.ALBUM_SELECT}
      ref={bottomSheetRef as any}
      snapPoints={snapPoints}
      enablePanDownToClose
    >
      <View style={[commonStyles.flex1, styles.container]}>
        <SheetHeader title={t(TRANSLATION_KEYS.MEDIA_PICKER_ALBUMS)} />

        <SheetList
          data={albums}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          extraData={selectedAlbum}
          // The container already pads the sides, header included
          gutter={0}
          paddingBottom={spacing.xxl}
        />
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: layout.sheetGutter,
  },
  albumIconBox: {
    width: ms(48),
    height: ms(48),
    borderRadius: ms(8),
    borderWidth: 1,
  },
});

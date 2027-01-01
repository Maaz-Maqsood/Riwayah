import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AnimatedPressable } from './AnimatedPressable';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { SavedHadithFolder } from '../types';

export function SavedHadithFolderCard({
  folder,
  hadithCount,
  onPress,
}: {
  folder: SavedHadithFolder;
  hadithCount: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${folder.name} folder, ${hadithCount} hadiths`}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.index}>
        <AppIcon name="folder" size={18} color={colors.green} />
      </View>
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.name}>
          {folder.name}
        </Text>
        <Text style={styles.meta}>
          {hadithCount} {hadithCount === 1 ? 'hadith' : 'hadiths'}
        </Text>
      </View>
      <AppIcon name="chevron-right" size={18} color={colors.muted} />
    </AnimatedPressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      minHeight: 88,
      borderRadius: 16,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.line,
      paddingHorizontal: 16,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
    },
    index: {
      width: 38,
      height: 45,
      borderRadius: 12,
      backgroundColor: colors.paleGreen,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    details: { flex: 1 },
    name: { color: colors.ink, fontSize: 15, fontWeight: '700' },
    meta: { color: colors.muted, fontSize: 11, marginTop: 5 },
  });
}

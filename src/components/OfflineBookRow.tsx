import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AnimatedPressable } from './AnimatedPressable';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { HadithBook } from '../types';

export function OfflineBookRow({
  book,
  downloadedCount,
  availableCount,
  onPress,
}: {
  book: HadithBook;
  downloadedCount: number;
  availableCount: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Manage downloads for ${book.name}`}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.bookIcon}>
        <AppIcon name="book-open" size={18} color={colors.green} />
      </View>
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.name}>
          {book.name}
        </Text>
        <Text style={styles.meta}>
          {downloadedCount} downloaded · {availableCount} available
        </Text>
      </View>
      <AppIcon name="chevron-right" size={18} color={colors.muted} />
    </AnimatedPressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      minHeight: 84,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginBottom: 8,
    },
    bookIcon: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      backgroundColor: colors.paleGreen,
      marginRight: 11,
    },
    details: { flex: 1 },
    name: { color: colors.ink, fontSize: 15, fontWeight: '700' },
    meta: { color: colors.muted, fontSize: 11, marginTop: 5 },
  });
}

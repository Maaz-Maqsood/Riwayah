import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { HadithBook, HadithEdition } from '../types';

export function EditionDownloadRow({
  book,
  edition,
  downloaded,
  downloading,
  disabled,
  error,
  onOpen,
  onDownload,
}: {
  book: HadithBook;
  edition: HadithEdition;
  downloaded: boolean;
  downloading: boolean;
  disabled: boolean;
  error?: string;
  onOpen: () => void;
  onDownload: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.details}>
          <Text numberOfLines={2} style={styles.bookName}>
            {book.name}
          </Text>
          <Text numberOfLines={1} style={styles.editionName}>
            {edition.language} · {edition.author}
          </Text>
        </View>
        {downloaded ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Read downloaded ${edition.language} edition of ${book.name}`}
            onPress={onOpen}
            style={styles.openButton}
          >
            <AppIcon name="check" size={14} color={colors.green} />
            <Text style={styles.openLabel}>READ</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Download ${edition.language} edition of ${book.name}`}
            accessibilityState={{ disabled: disabled || downloading }}
            disabled={disabled || downloading}
            onPress={onDownload}
            style={({ pressed }) => [
              styles.downloadButton,
              (disabled || downloading) && styles.buttonDisabled,
              pressed && styles.buttonPressed,
            ]}
          >
            {downloading ? (
              <ActivityIndicator size="small" color={colors.onGreen} />
            ) : (
              <AppIcon name="download" size={14} color={colors.onGreen} />
            )}
            <Text style={styles.downloadLabel}>
              {downloading ? 'SAVING' : 'DOWNLOAD'}
            </Text>
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      paddingHorizontal: 13,
      paddingVertical: 12,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginBottom: 8,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    details: { flex: 1 },
    bookName: { color: colors.ink, fontSize: 14, fontWeight: '700' },
    editionName: { color: colors.muted, fontSize: 11, marginTop: 5 },
    openButton: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 9,
      borderRadius: 10,
      backgroundColor: colors.paleGreen,
    },
    openLabel: { color: colors.green, fontSize: 10, fontWeight: '800' },
    downloadButton: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 9,
      borderRadius: 10,
      backgroundColor: colors.greenDark,
    },
    buttonDisabled: { opacity: 0.6 },
    buttonPressed: { opacity: 0.76 },
    downloadLabel: { color: colors.onGreen, fontSize: 10, fontWeight: '800' },
    error: { color: colors.error, fontSize: 11, lineHeight: 16, marginTop: 8 },
  });
}

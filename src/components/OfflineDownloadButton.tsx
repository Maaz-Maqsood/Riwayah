import { useMemo } from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';

export function OfflineDownloadButton({
  downloaded,
  downloading,
  disabled,
  onPress,
}: {
  downloaded: boolean;
  downloading: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const accessibilityLabel = downloaded
    ? 'Book saved for offline reading'
    : downloading
      ? 'Saving book for offline reading'
      : 'Download book for offline reading';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: disabled || downloading || downloaded }}
      disabled={disabled || downloading || downloaded}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        downloaded && styles.downloaded,
        pressed && styles.pressed,
      ]}
    >
      {downloading ? (
        <ActivityIndicator size="small" color={colors.green} />
      ) : (
        <AppIcon
          name={downloaded ? 'check' : 'download'}
          size={14}
          color={colors.green}
        />
      )}
      <Text style={styles.label}>
        {downloading ? 'Saving' : downloaded ? 'Offline' : 'Download'}
      </Text>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    button: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 9,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginLeft: 8,
    },
    downloaded: {
      borderColor: colors.paleGreen,
      backgroundColor: colors.paleGreen,
    },
    pressed: { opacity: 0.72 },
    label: { color: colors.green, fontSize: 10, fontWeight: '800' },
  });
}

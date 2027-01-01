import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { GlobalLanguageSelector } from './GlobalLanguageSelector';
import { SettingsButton } from './SettingsButton';
import { useTheme, type ThemeColors } from '../theme';
import type { PreferredLanguage } from '../types';

export function TopBar({
  language,
  availableLanguages,
  onSelectLanguage,
  showBack,
  onBack,
  onBackupRestored,
}: {
  language: PreferredLanguage;
  availableLanguages?: PreferredLanguage[];
  onSelectLanguage: (language: PreferredLanguage) => void;
  showBack: boolean;
  onBack: () => void;
  onBackupRestored: () => Promise<void>;
}) {
  const { colors, theme } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, showBack),
    [colors, showBack],
  );

  return (
    <View style={styles.topBar}>
      {showBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={8}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <AppIcon name="arrow-left" size={19} color={colors.green} />
        </Pressable>
      )}
      <View style={styles.brandMark}>
        <AppIcon
          name="book-open"
          size={20}
          color={theme === 'highContrast' ? colors.white : colors.gold}
          strokeWidth={1.7}
        />
      </View>
      <View style={styles.brandCopy}>
        <Text style={styles.brandName}>RIWAYAH</Text>
        {!showBack && (
          <Text style={styles.brandSub}>A quiet place to read</Text>
        )}
      </View>
      <View style={styles.actions}>
        <GlobalLanguageSelector
          selected={language}
          available={availableLanguages}
          onSelect={onSelectLanguage}
        />
        <SettingsButton onBackupRestored={onBackupRestored} />
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors, showBack: boolean) {
  return StyleSheet.create({
    topBar: {
      height: 72,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.paper,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginRight: 4,
    },
    backButtonPressed: { opacity: 0.72 },
    brandMark: {
      width: 36,
      height: 36,
      borderRadius: 14,
      backgroundColor: colors.greenDark,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.16,
      shadowRadius: 8,
      elevation: 3,
    },
    brandCopy: { marginLeft: showBack ? 6 : 10, flexShrink: 1 },
    brandName: {
      color: colors.ink,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 2,
    },
    brandSub: { color: colors.muted, fontSize: 10, marginTop: 3 },
    actions: { marginLeft: 'auto', flexDirection: 'row', gap: 6 },
  });
}

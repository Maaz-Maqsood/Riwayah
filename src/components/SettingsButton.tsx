import { useMemo, useState } from 'react';
import {
  Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { BackupRestorePanel } from './BackupRestorePanel';
import { HijriDateAdjustment } from './HijriDateAdjustment';
import { useTheme, readerFontSizes, themeOptions } from '../theme';
import type { ReaderFontSize, ThemeColors, ThemeId } from '../theme';
import { fontLanguages, fontOptions } from '../utils/fontOptions';
import type { FontLanguage } from '../utils/fontOptions';

export function SettingsButton({
  onBackupRestored,
}: {
  onBackupRestored: () => Promise<void>;
}) {
  const [visible, setVisible] = useState(false);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open settings"
        onPress={() => setVisible(true)}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
      >
        <AppIcon name="settings" size={18} color={colors.green} />
      </Pressable>
      <SettingsModal
        visible={visible}
        onClose={() => setVisible(false)}
        onBackupRestored={onBackupRestored}
      />
    </>
  );
}

function SettingsModal({
  visible,
  onClose,
  onBackupRestored,
}: {
  visible: boolean;
  onClose: () => void;
  onBackupRestored: () => Promise<void>;
}) {
  const [settingsPage, setSettingsPage] = useState<'main' | 'fonts' | 'backup'>(
    'main',
  );
  const {
    colors,
    theme,
    setTheme,
    readerFontSize,
    setReaderFontSize,
    reduceMotion,
    setReduceMotion,
    showHadithGrades,
    setShowHadithGrades,
    fontSelection,
    setFontSelection,
    hijriDateOffset,
    setHijriDateOffset,
    applyRestoredSettings,
    settingsError,
  } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const selectedTheme = themeOptions.find((option) => option.id === theme);
  const fontSummary = fontLanguages
    .map(
      (language) =>
        fontOptions[language].find(
          (option) => option.id === fontSelection[language],
        )?.name ?? '',
    )
    .filter(Boolean)
    .join(' · ');
  const fontSettingsOpen = settingsPage === 'fonts';
  const backupSettingsOpen = settingsPage === 'backup';
  const handleRequestClose = () => {
    if (settingsPage !== 'main') {
      setSettingsPage('main');
    } else {
      onClose();
    }
  };
  const closeSettings = () => {
    setSettingsPage('main');
    onClose();
  };

  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={handleRequestClose}
      transparent
      visible={visible}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            {settingsPage !== 'main' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to settings"
                onPress={() => setSettingsPage('main')}
                style={styles.fontBackButton}
              >
                <AppIcon name="arrow-left" size={18} color={colors.muted} />
              </Pressable>
            ) : null}
            <View>
              <Text style={styles.eyebrow}>
                {fontSettingsOpen
                  ? 'PERSONALIZE READING'
                  : backupSettingsOpen
                    ? 'BACK UP YOUR DATA'
                      : 'MAKE IT YOURS'}
              </Text>
              <Text style={styles.title}>
                {fontSettingsOpen
                  ? 'Reading fonts'
                  : backupSettingsOpen
                    ? 'Backup & restore'
                      : 'Settings'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close settings"
              onPress={closeSettings}
              style={styles.closeButton}
            >
              <AppIcon name="close" size={18} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {fontSettingsOpen ? (
              <View style={styles.fontSettingsContent}>
                <Text style={styles.sectionDescription}>
                  Choose language fonts. The English font also styles the app
                  interface.
                </Text>
                {fontLanguages.map((language) => (
                  <FontLanguagePicker
                    key={language}
                    language={language}
                    selectedId={fontSelection[language]}
                    onSelect={(fontId) => setFontSelection(language, fontId)}
                    colors={colors}
                  />
                ))}
              </View>
            ) : backupSettingsOpen ? (
              <BackupRestorePanel
                onRestoreComplete={async (backup) => {
                  applyRestoredSettings(backup.appSettings);
                  await onBackupRestored();
                }}
              />
            ) : (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Color theme</Text>
                  <Text style={styles.sectionDescription}>
                    {selectedTheme?.description}
                  </Text>
                  <View style={styles.themeGrid}>
                    {themeOptions.map((option) => (
                      <ThemeChoice
                        key={option.id}
                        option={option}
                        selected={theme === option.id}
                        onSelect={setTheme}
                      />
                    ))}
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>App text size</Text>
                  <Text style={styles.sectionDescription}>
                    Adjust text size across the app, including hadith.
                  </Text>
                  <View style={styles.fontOptions}>
                    {readerFontSizes.map((size) => (
                      <FontSizeChoice
                        key={size}
                        size={size}
                        selected={readerFontSize === size}
                        onSelect={setReaderFontSize}
                        colors={colors}
                      />
                    ))}
                  </View>
                  <Text style={styles.previewLabel}>PREVIEW</Text>
                  <Text
                    style={[
                      styles.preview,
                      {
                        fontSize: 16,
                        lineHeight: 26,
                      },
                    ]}
                  >
                    The best of you are those who learn the Qur&apos;an and teach it.
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open reading font settings"
                  accessibilityHint="Choose fonts for Urdu, Arabic, Hindi, and English."
                  onPress={() => setSettingsPage('fonts')}
                  style={({ pressed }) => [
                    styles.settingsPageButton,
                    pressed && styles.settingsPageButtonPressed,
                  ]}
                >
                  <View style={styles.settingsPageCopy}>
                    <Text style={styles.settingsPageTitle}>Reading fonts</Text>
                    <Text style={styles.settingsPageDescription}>
                      Choose language fonts and the app interface typeface.
                    </Text>
                    <Text numberOfLines={1} style={styles.settingsPageSummary}>
                      {fontSummary}
                    </Text>
                  </View>
                  <AppIcon
                    name="chevron-right"
                    size={18}
                    color={colors.muted}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open backup and restore"
                  accessibilityHint="Export or restore app settings and saved hadith."
                  onPress={() => setSettingsPage('backup')}
                  style={({ pressed }) => [
                    styles.settingsPageButton,
                    styles.settingsPageButtonSecondary,
                    pressed && styles.settingsPageButtonPressed,
                  ]}
                >
                  <View style={styles.settingsPageCopy}>
                    <Text style={styles.settingsPageTitle}>
                      Backup & restore
                    </Text>
                    <Text style={styles.settingsPageDescription}>
                      Keep a portable copy of settings and saved hadith.
                    </Text>
                    <Text numberOfLines={1} style={styles.settingsPageSummary}>
                      Settings · Saved hadith
                    </Text>
                  </View>
                  <AppIcon
                    name="chevron-right"
                    size={18}
                    color={colors.muted}
                  />
                </Pressable>

                <View style={styles.section}>
                  <HijriDateAdjustment
                    offset={hijriDateOffset}
                    onChange={setHijriDateOffset}
                    colors={colors}
                  />
                </View>

                <View style={styles.section}>
                  <PreferenceSwitch
                    title="Show hadith grades"
                    description="Display available authenticity grades in the reader."
                    value={showHadithGrades}
                    onValueChange={setShowHadithGrades}
                    colors={colors}
                  />
                  <View style={styles.settingDivider} />
                  <PreferenceSwitch
                    title="Reduce animations"
                    description="Use simpler transitions and press feedback."
                    value={reduceMotion}
                    onValueChange={setReduceMotion}
                    colors={colors}
                  />
                </View>
              </>
            )}

            {settingsError ? (
              <View accessibilityLiveRegion="polite" style={styles.error}>
                <AppIcon name="circle-alert" size={15} color={colors.error} />
                <Text style={styles.errorText}>{settingsError}</Text>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function FontLanguagePicker({
  language,
  selectedId,
  onSelect,
  colors,
}: {
  language: FontLanguage;
  selectedId: string;
  onSelect: (fontId: string) => void;
  colors: ThemeColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);
  const label =
    language === 'urdu'
      ? 'Urdu'
      : language === 'arabic'
        ? 'Arabic'
        : language === 'hindi'
          ? 'Hindi'
          : 'English';

  return (
    <View style={styles.fontLanguage}>
      <Text style={styles.fontLanguageLabel}>{label}</Text>
      <ScrollView
        horizontal
        contentContainerStyle={styles.fontFamilyOptions}
        showsHorizontalScrollIndicator={false}
      >
        {fontOptions[language].map((option) => {
          const selected = selectedId === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityLabel={`${option.name} for ${label}`}
              accessibilityState={{ checked: selected }}
              onPress={() => onSelect(option.id)}
              style={[
                styles.fontFamilyChoice,
                selected && styles.fontFamilyChoiceSelected,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.fontFamilyName,
                  selected && styles.fontFamilyNameSelected,
                ]}
              >
                {option.name}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.fontFamilyPreview,
                  option.family ? { fontFamily: option.family } : undefined,
                ]}
              >
                {option.preview}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ThemeChoice({
  option,
  selected,
  onSelect,
}: {
  option: (typeof themeOptions)[number];
  selected: boolean;
  onSelect: (theme: ThemeId) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${option.label} theme`}
      onPress={() => onSelect(option.id)}
      style={[styles.themeChoice, selected && styles.themeChoiceSelected]}
    >
      <View style={[styles.themeSwatch, { backgroundColor: option.colors.paper }]}>
        <View
          style={[
            styles.swatchCard,
            {
              backgroundColor: option.colors.white,
              borderColor: option.colors.line,
            },
          ]}
        >
          <View
            style={[
              styles.swatchLine,
              { backgroundColor: option.colors.green },
            ]}
          />
          <View
            style={[
              styles.swatchLineShort,
              { backgroundColor: option.colors.muted },
            ]}
          />
        </View>
        {selected ? (
          <View style={[styles.selectedBadge, { backgroundColor: option.colors.green }]}>
            <AppIcon name="check" size={11} color={option.colors.paper} />
          </View>
        ) : null}
      </View>
      <Text style={[styles.themeLabel, selected && styles.themeLabelSelected]}>
        {option.label}
      </Text>
    </Pressable>
  );
}

function FontSizeChoice({
  size,
  selected,
  onSelect,
  colors,
}: {
  size: ReaderFontSize;
  selected: boolean;
  onSelect: (size: ReaderFontSize) => void;
  colors: ThemeColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${size} point hadith text`}
      onPress={() => onSelect(size)}
      style={[styles.fontChoice, selected && styles.fontChoiceSelected]}
    >
      <Text
        style={[
          styles.fontChoiceLabel,
          selected && styles.fontChoiceLabelSelected,
        ]}
      >
        {size}
      </Text>
    </Pressable>
  );
}

function PreferenceSwitch({
  title,
  description,
  value,
  onValueChange,
  colors,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  colors: ThemeColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.switchRow}>
      <View style={styles.switchCopy}>
        <Text style={styles.switchTitle}>{title}</Text>
        <Text style={styles.switchDescription}>{description}</Text>
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.line, true: colors.paleGreen }}
        thumbColor={value ? colors.green : colors.muted}
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    button: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    buttonPressed: { opacity: 0.72 },
    modalBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: '#00000088',
    },
    sheet: {
      maxHeight: '92%',
      backgroundColor: colors.paper,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      paddingTop: 22,
      paddingBottom: 18,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 22,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
    fontBackButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginRight: 12,
    },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.7,
    },
    title: { color: colors.ink, fontSize: 24, fontWeight: '700', marginTop: 4 },
    closeButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.line,
    },
    content: { paddingHorizontal: 21, paddingBottom: 16 },
    fontSettingsContent: { paddingTop: 20, paddingBottom: 20 },
    settingsPageButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 15,
      paddingVertical: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginTop: 20,
    },
    settingsPageButtonSecondary: { marginTop: 10 },
    settingsPageButtonPressed: { opacity: 0.75 },
    settingsPageCopy: { flex: 1 },
    settingsPageTitle: {
      color: colors.ink,
      fontSize: 15,
      fontWeight: '700',
    },
    settingsPageDescription: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 3,
    },
    settingsPageSummary: {
      color: colors.green,
      fontSize: 11,
      fontWeight: '700',
      marginTop: 7,
    },
    section: {
      paddingTop: 20,
      paddingBottom: 19,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
    sectionTitle: { color: colors.ink, fontSize: 15, fontWeight: '700' },
    sectionDescription: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 4,
      marginBottom: 13,
    },
    themeGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 9,
    },
    themeChoice: {
      width: '31%',
      alignItems: 'center',
      padding: 5,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: 'transparent',
    },
    themeChoiceSelected: {
      borderColor: colors.green,
      backgroundColor: colors.white,
    },
    themeSwatch: {
      width: '100%',
      height: 51,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      overflow: 'hidden',
    },
    swatchCard: {
      width: 49,
      height: 34,
      paddingHorizontal: 7,
      justifyContent: 'center',
      gap: 5,
      borderWidth: 1,
      borderRadius: 7,
    },
    swatchLine: { width: '70%', height: 4, borderRadius: 3 },
    swatchLineShort: { width: '45%', height: 3, borderRadius: 3 },
    selectedBadge: {
      position: 'absolute',
      right: 5,
      top: 5,
      width: 18,
      height: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 9,
    },
    themeLabel: { color: colors.muted, fontSize: 11, marginTop: 5 },
    themeLabelSelected: { color: colors.ink, fontWeight: '700' },
    fontOptions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 6,
    },
    fontLanguage: { marginTop: 13 },
    fontLanguageLabel: {
      color: colors.ink,
      fontSize: 12,
      fontWeight: '700',
      marginBottom: 7,
    },
    fontFamilyOptions: { gap: 8, paddingRight: 4 },
    fontFamilyChoice: {
      width: 142,
      minHeight: 55,
      justifyContent: 'center',
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    fontFamilyChoiceSelected: {
      borderColor: colors.green,
      backgroundColor: colors.paleGreen,
    },
    fontFamilyName: { color: colors.muted, fontSize: 11, fontWeight: '600' },
    fontFamilyNameSelected: { color: colors.green, fontWeight: '800' },
    fontFamilyPreview: {
      color: colors.ink,
      fontSize: 16,
      marginTop: 3,
      textAlign: 'left',
    },
    fontChoice: {
      flex: 1,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    fontChoiceSelected: {
      borderColor: colors.green,
      backgroundColor: colors.paleGreen,
    },
    fontChoiceLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
    fontChoiceLabelSelected: { color: colors.green, fontWeight: '800' },
    previewLabel: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.3,
      marginTop: 17,
      marginBottom: 5,
    },
    preview: { color: colors.ink },
    switchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 55,
    },
    switchCopy: { flex: 1 },
    switchTitle: { color: colors.ink, fontSize: 14, fontWeight: '700' },
    switchDescription: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 3,
    },
    settingDivider: { height: 1, backgroundColor: colors.line, marginVertical: 9 },
    error: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      marginTop: 14,
      borderRadius: 12,
      backgroundColor: colors.white,
    },
    errorText: { flex: 1, color: colors.error, fontSize: 12, lineHeight: 18 },
  });
}

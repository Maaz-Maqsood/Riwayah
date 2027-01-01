import { useMemo, useState } from 'react';
import {
  Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { PreferredLanguage } from '../types';
import { PREFERRED_LANGUAGES } from '../utils/languages';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

export function GlobalLanguageSelector({
  selected,
  available,
  onSelect,
}: {
  selected: PreferredLanguage;
  available?: PreferredLanguage[];
  onSelect: (language: PreferredLanguage) => void;
}) {
  const [open, setOpen] = useState(false);
  const { colors, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const selectedOption = PREFERRED_LANGUAGES.find(
    (language) => language.key === selected,
  );
  const options = available
    ? PREFERRED_LANGUAGES.filter((language) => available.includes(language.key))
    : PREFERRED_LANGUAGES;

  const chooseLanguage = (language: PreferredLanguage) => {
    onSelect(language);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Language: ${selectedOption?.label ?? selected}`}
        onPress={() => setOpen(true)}
        style={styles.trigger}
      >
        <AppIcon name="languages" size={15} color={colors.green} />
        <Text style={styles.triggerText}>{selectedOption?.short ?? 'EN'}</Text>
        <AppIcon name="chevron-down" size={14} color={colors.muted} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close language selector"
            onPress={() => setOpen(false)}
            style={styles.scrim}
          />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.eyebrow}>READ IN YOUR LANGUAGE</Text>
            <Text style={styles.title}>Choose a translation</Text>
            <Text style={styles.description}>
              Your choice applies across every collection.
            </Text>
            <View style={styles.options}>
              {options.map((option) => {
                const active = option.key === selected;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    key={option.key}
                    onPress={() => chooseLanguage(option.key)}
                    style={[styles.option, active && styles.optionActive]}
                  >
                    <View>
                      <Text
                        style={[
                          styles.nativeLabel,
                          option.key === 'urdu' && styles.urdu,
                          option.key === 'arabic' &&
                            styles.arabic,
                          option.key === 'hindi' &&
                            styles.hindi,
                          getLanguageFont(option.key, fontSelection)
                            ? {
                                fontFamily: getLanguageFont(
                                  option.key,
                                  fontSelection,
                                ),
                              }
                            : undefined,
                          active && styles.nativeLabelActive,
                        ]}
                      >
                        {option.script}
                      </Text>
                      <Text style={styles.englishLabel}>{option.label}</Text>
                    </View>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active && <View style={styles.radioDot} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.footer}>
              Editions vary by collection. Only available translations are shown.
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
}

function getLanguageFont(
  language: PreferredLanguage,
  fontSelection: Record<'arabic' | 'urdu' | 'english' | 'hindi', string>,
) {
  const fontLanguage = language === 'roman-urdu' ? 'English' : language;
  return getHadithFontFamily(fontLanguage, fontSelection);
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    trigger: {
      minHeight: 44,
      minWidth: 64,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 9,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    triggerText: {
      color: colors.ink,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.6,
    },
    modalRoot: { flex: 1, justifyContent: 'flex-end' },
    scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.52)' },
    sheet: {
      paddingHorizontal: 22,
      paddingTop: 10,
      paddingBottom: 34,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      backgroundColor: colors.paper,
      borderWidth: 1,
      borderColor: colors.line,
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 3,
      backgroundColor: colors.line,
      alignSelf: 'center',
      marginBottom: 22,
    },
    eyebrow: {
      color: colors.green,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1.7,
    },
    title: { color: colors.ink, fontSize: 24, fontWeight: '700', marginTop: 8 },
    description: { color: colors.muted, fontSize: 13, marginTop: 6 },
    options: { marginTop: 20, gap: 8 },
    option: {
      minHeight: 68,
      paddingHorizontal: 14,
      paddingVertical: 9,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 15,
      backgroundColor: colors.white,
    },
    optionActive: { borderColor: colors.green, backgroundColor: colors.paleGreen },
    nativeLabel: { color: colors.ink, fontSize: 17, fontWeight: '600' },
    nativeLabelActive: { color: colors.green },
    urdu: { fontFamily: 'Beaconhouse Nastaliq', fontSize: 21, lineHeight: 30 },
    arabic: { fontSize: 22, lineHeight: 32 },
    hindi: { fontSize: 18, lineHeight: 28 },
    englishLabel: { color: colors.muted, fontSize: 11, marginTop: 3 },
    radio: {
      width: 19,
      height: 19,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.line,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioActive: { borderColor: colors.green },
    radioDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
      backgroundColor: colors.green,
    },
    footer: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 16,
      marginTop: 20,
      textAlign: 'center',
    },
  });
}

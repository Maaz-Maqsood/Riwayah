import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { HadithRecord } from '../types';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

export function HadithCard({
  hadith,
  direction,
  language,
  saved,
  saveDisabled,
  onOpen,
  onToggleSave,
}: {
  hadith: HadithRecord;
  direction: 'rtl' | 'ltr';
  language: string;
  saved: boolean;
  saveDisabled: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}) {
  const { colors, showHadithGrades, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const grade = hadith.grades?.[0]?.grade;
  const fontFamily = getHadithFontFamily(language, fontSelection);
  const normalizedLanguage = language.toLowerCase();
  const isArabic = normalizedLanguage.includes('arabic');
  const isUrdu =
    normalizedLanguage.includes('urdu') &&
    !normalizedLanguage.includes('roman');

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open hadith ${hadith.hadithnumber}`}
          onPress={onOpen}
          style={styles.cardMetadata}
        >
          <View style={styles.numberBadge}>
            <Text style={styles.numberText}>
              {hadith.hadithnumber.toLocaleString()}
            </Text>
          </View>
          {showHadithGrades && grade ? (
            <View style={styles.gradeBadge}>
              <View style={styles.gradeDot} />
              <Text style={styles.gradeText}>{grade}</Text>
            </View>
          ) : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove saved hadith' : 'Save hadith'}
          accessibilityState={{ selected: saved, disabled: saveDisabled }}
          disabled={saveDisabled}
          onPress={onToggleSave}
          hitSlop={10}
          style={styles.saveButton}
        >
          <AppIcon
            name="bookmark"
            size={18}
            color={saved ? colors.green : colors.muted}
            fill={saved ? colors.green : 'none'}
          />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Read full hadith ${hadith.hadithnumber}`}
        onPress={onOpen}
        style={styles.openContent}
      >
        <Text
          style={[
            styles.text,
            direction === 'rtl' && styles.textRtl,
            fontFamily ? { fontFamily } : undefined,
            {
              fontSize: isArabic ? 23 : isUrdu ? 21 : direction === 'rtl' ? 20 : 15,
              lineHeight: isArabic ? 43 : isUrdu ? 46 : direction === 'rtl' ? 38 : 25,
            },
          ]}
        >
          {hadith.text}
        </Text>
        <View style={styles.divider} />
        <View style={styles.cardBottom}>
          <Text style={styles.referenceText}>
            {hadith.reference?.book !== undefined
              ? `BOOK ${hadith.reference.book}`
              : 'HADITH'}
            {hadith.arabicnumber !== undefined
              ? `  ·  NO. ${hadith.arabicnumber}`
              : ''}
          </Text>
          <View style={styles.readMore}>
            <Text style={styles.sourceText}>READ FULL HADITH</Text>
            <AppIcon name="arrow-right" size={13} color={colors.muted} />
          </View>
        </View>
      </Pressable>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.white,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      paddingHorizontal: 17,
      paddingTop: 15,
      paddingBottom: 13,
      marginBottom: 11,
    },
    cardTop: { flexDirection: 'row', alignItems: 'center' },
    cardMetadata: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    numberBadge: {
      minWidth: 35,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      backgroundColor: colors.paleGreen,
      paddingHorizontal: 7,
    },
    numberText: { color: colors.green, fontSize: 10, fontWeight: '800' },
    gradeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.soft,
      borderRadius: 7,
      paddingHorizontal: 7,
      paddingVertical: 5,
    },
    gradeDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.gold,
      marginRight: 5,
    },
    gradeText: { color: colors.gold, fontSize: 8, fontWeight: '700' },
    saveButton: {
      width: 32,
      height: 30,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 'auto',
    },
    openContent: { flex: 1 },
    text: {
      color: colors.ink,
      fontSize: 15,
      lineHeight: 25,
      marginTop: 15,
    },
    textRtl: {
      textAlign: 'right',
      writingDirection: 'rtl',
      fontSize: 20,
      lineHeight: 38,
    },
    divider: {
      height: 1,
      backgroundColor: colors.line,
      marginTop: 14,
      marginBottom: 10,
    },
    cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
    readMore: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    referenceText: {
      color: colors.muted,
      fontSize: 8,
      fontWeight: '700',
      letterSpacing: 0.7,
    },
    sourceText: {
      color: colors.muted,
      fontSize: 7,
      fontWeight: '700',
      letterSpacing: 1.1,
    },
  });
}

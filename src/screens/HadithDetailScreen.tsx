import { useMemo, useState } from 'react';
import {
  Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { AppIcon } from '../components/AppIcon';
import { TranslationComparison } from '../components/TranslationComparison';
import { HadithImageShareModal } from '../components/HadithImageShareModal';
import { copyTextToClipboard } from '../services/copyTextToClipboard';
import { shareHadithText } from '../services/shareHadithText';
import { useTheme, type ThemeColors } from '../theme';
import type { HadithBook, HadithEdition, HadithRecord } from '../types';
import { formatHadithShareText } from '../utils/formatHadithShareText';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

export function HadithDetailScreen({
  book,
  edition,
  hadith,
  saved,
  previousHadith,
  nextHadith,
  totalHadithCount,
  savedHadithsLoading,
  onNavigate,
  onToggleSave,
}: {
  book: HadithBook;
  edition: HadithEdition | null;
  hadith: HadithRecord;
  saved: boolean;
  previousHadith: HadithRecord | null;
  nextHadith: HadithRecord | null;
  totalHadithCount: number;
  savedHadithsLoading: boolean;
  onNavigate: (hadith: HadithRecord) => void;
  onToggleSave: () => void;
}) {
  const {
    colors,
    showHadithGrades,
    fontSelection,
  } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const grade = hadith.grades?.[0]?.grade;
  const language = edition?.language ?? '';
  const normalizedLanguage = language.toLowerCase();
  const fontFamily = getHadithFontFamily(language, fontSelection);
  const isArabic = normalizedLanguage.includes('arabic');
  const isUrdu =
    normalizedLanguage.includes('urdu') &&
    !normalizedLanguage.includes('roman');
  const isRightToLeft = edition?.direction === 'rtl';
  const [feedback, setFeedback] = useState<{
    status: 'success' | 'error';
    message: string;
  } | null>(null);
  const [imageShareVisible, setImageShareVisible] = useState(false);
  const shareTitle = `${book.name} · Hadith ${hadith.hadithnumber}`;
  const shareText = useMemo(
    () => formatHadithShareText(book, edition, hadith),
    [book, edition, hadith],
  );

  const copyHadith = async () => {
    setFeedback(null);
    try {
      const copied = await copyTextToClipboard(shareText);
      if (!copied) {
        setFeedback({
          status: 'error',
          message: 'Clipboard access was denied by the browser.',
        });
        return;
      }
      setFeedback({
        status: 'success',
        message: 'Hadith and reference copied.',
      });
    } catch (cause) {
      setFeedback({
        status: 'error',
        message:
          cause instanceof Error
            ? `Could not copy hadith: ${cause.message}`
            : 'Could not copy hadith to the clipboard.',
      });
    }
  };

  const shareHadith = async () => {
    setFeedback(null);
    try {
      const shared = await shareHadithText(shareText, shareTitle);
      if (shared) {
        setFeedback({ status: 'success', message: 'Share sheet opened.' });
      }
    } catch (cause) {
      setFeedback({
        status: 'error',
        message:
          cause instanceof Error
            ? `Could not share hadith: ${cause.message}`
            : 'Could not share hadith.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.detailHeading}>
            <Text style={styles.eyebrow}>FULL NARRATION</Text>
            <Text style={styles.bookName}>{book.name}</Text>
          </View>
          <View style={styles.cardTop}>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={saved ? 'Remove saved hadith' : 'Save hadith'}
              accessibilityState={{
                selected: saved,
                disabled: savedHadithsLoading,
              }}
              disabled={savedHadithsLoading}
              onPress={onToggleSave}
              hitSlop={10}
              style={styles.saveButton}
            >
              <AppIcon
                name="bookmark"
                size={20}
                color={saved ? colors.green : colors.muted}
                fill={saved ? colors.green : 'none'}
              />
            </Pressable>
          </View>

          <Text
            selectable
            style={[
              styles.hadithText,
              isRightToLeft && styles.textRtl,
              isArabic && styles.arabicText,
              isUrdu && styles.urduText,
              {
                ...(fontFamily ? { fontFamily } : {}),
                fontSize: isArabic ? 27 : isUrdu ? 24 : isRightToLeft ? 22 : 17,
                lineHeight: isArabic ? 50 : isUrdu ? 54 : isRightToLeft ? 42 : 29,
              },
            ]}
          >
            {hadith.text}
          </Text>

          <TranslationComparison
            book={book}
            edition={edition}
            hadith={hadith}
          />

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copy hadith and reference"
              onPress={copyHadith}
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.actionPressed,
              ]}
            >
              <AppIcon name="copy" size={16} color={colors.green} />
              <Text style={styles.copyLabel}>Copy</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share hadith"
              onPress={shareHadith}
              style={({ pressed }) => [
                styles.actionButton,
                styles.shareButton,
                pressed && styles.actionPressed,
              ]}
            >
              <AppIcon name="share" size={16} color={colors.onGreen} />
              <Text style={styles.shareLabel}>Share</Text>
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share hadith as an image"
            onPress={() => {
              setFeedback(null);
              setImageShareVisible(true);
            }}
            style={({ pressed }) => [
              styles.imageShareButton,
              pressed && styles.actionPressed,
            ]}
          >
            <AppIcon name="image" size={17} color={colors.green} />
            <Text style={styles.copyLabel}>Share as image</Text>
          </Pressable>
          {feedback ? (
            <View
              accessibilityLiveRegion="polite"
              style={[
                styles.feedback,
                feedback.status === 'error' && styles.feedbackError,
              ]}
            >
              <AppIcon
                name={feedback.status === 'error' ? 'circle-alert' : 'check'}
                size={14}
                color={
                  feedback.status === 'error' ? colors.error : colors.green
                }
              />
              <Text
                style={[
                  styles.feedbackText,
                  feedback.status === 'error' && styles.feedbackTextError,
                ]}
              >
                {feedback.message}
              </Text>
            </View>
          ) : null}

          <View style={styles.divider} />

          <View style={styles.referenceBlock}>
            <Text style={styles.referenceLabel}>COLLECTION</Text>
            <Text style={styles.referenceValue}>{book.name}</Text>
            {edition ? (
              <Text style={styles.editionValue}>
                {edition.language} · {edition.author}
              </Text>
            ) : null}
            {hadith.reference?.book !== undefined ? (
              <Text style={styles.referenceValue}>
                Book {hadith.reference.book}
              </Text>
            ) : null}
            {hadith.arabicnumber !== undefined ? (
              <Text style={styles.editionValue}>
                Arabic number {hadith.arabicnumber}
              </Text>
            ) : null}
          </View>

          <Text style={styles.attribution}>TEXT PROVIDED BY JAMIUL ILM</Text>
        </View>
      </ScrollView>
      <View style={styles.pager}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous hadith"
          accessibilityState={{ disabled: previousHadith === null }}
          disabled={previousHadith === null}
          onPress={() => previousHadith && onNavigate(previousHadith)}
          style={({ pressed }) => [
            styles.pagerButton,
            previousHadith === null && styles.pagerButtonDisabled,
            pressed && styles.pagerButtonPressed,
          ]}
        >
          <AppIcon
            name="arrow-left"
            size={18}
            color={previousHadith ? colors.green : colors.muted}
          />
        </Pressable>
        <View
          accessibilityRole="text"
          accessibilityLabel={`Hadith ${hadith.hadithnumber} of ${totalHadithCount}`}
          style={styles.pagerCount}
        >
          <View style={styles.pagerNumbers}>
            <Text style={styles.pagerCurrent}>
              {hadith.hadithnumber.toLocaleString()}
            </Text>
            <Text style={styles.pagerTotal}>
              of {totalHadithCount.toLocaleString()}
            </Text>
          </View>
          <Text style={styles.pagerLabel}>HADITH NUMBER</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next hadith"
          accessibilityState={{ disabled: nextHadith === null }}
          disabled={nextHadith === null}
          onPress={() => nextHadith && onNavigate(nextHadith)}
          style={({ pressed }) => [
            styles.pagerButton,
            nextHadith === null && styles.pagerButtonDisabled,
            pressed && styles.pagerButtonPressed,
          ]}
        >
          <AppIcon
            name="arrow-right"
            size={18}
            color={nextHadith ? colors.green : colors.muted}
          />
        </Pressable>
      </View>
      {imageShareVisible ? (
        <HadithImageShareModal
          visible
          book={book}
          edition={edition}
          hadith={hadith}
          onClose={() => setImageShareVisible(false)}
          onShared={() =>
            setFeedback({
              status: 'success',
              message: 'Hadith image is ready to share.',
            })
          }
          onError={(cause) =>
            setFeedback({
              status: 'error',
              message:
                cause instanceof Error
                  ? `Could not share hadith image: ${cause.message}`
                  : 'Could not share hadith image.',
            })
          }
        />
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    pager: {
      minHeight: 72,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      borderTopWidth: 1,
      borderTopColor: colors.line,
      backgroundColor: colors.paper,
    },
    pagerButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.line,
    },
    pagerButtonDisabled: { opacity: 0.45 },
    pagerButtonPressed: { opacity: 0.72 },
    pagerCount: { flex: 1, alignItems: 'center' },
    pagerNumbers: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 5,
    },
    pagerCurrent: { color: colors.ink, fontSize: 16, fontWeight: '800' },
    pagerTotal: { color: colors.muted, fontSize: 12, fontWeight: '600' },
    pagerLabel: {
      color: colors.muted,
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1.1,
      marginTop: 2,
    },
    detailHeading: { marginBottom: 18 },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.4,
    },
    bookName: { color: colors.ink, fontSize: 18, fontWeight: '700', marginTop: 5 },
    scroll: { flex: 1 },
    content: { padding: 16, paddingBottom: 28 },
    card: {
      paddingHorizontal: 20,
      paddingTop: 19,
      paddingBottom: 18,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 22,
      backgroundColor: colors.white,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 2,
    },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    numberBadge: {
      minWidth: 42,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      paddingHorizontal: 9,
      backgroundColor: colors.paleGreen,
    },
    numberText: { color: colors.green, fontSize: 12, fontWeight: '800' },
    gradeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 9,
      backgroundColor: colors.soft,
    },
    gradeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.gold,
      marginRight: 6,
    },
    gradeText: { color: colors.gold, fontSize: 9, fontWeight: '700' },
    saveButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 'auto',
    },
    hadithText: {
      color: colors.ink,
      fontSize: 17,
      lineHeight: 29,
      marginTop: 22,
    },
    textRtl: {
      textAlign: 'right',
      writingDirection: 'rtl',
      fontSize: 22,
      lineHeight: 42,
    },
    arabicText: { fontFamily: 'Amiri', fontSize: 27, lineHeight: 50 },
    urduText: {
      fontFamily: 'Beaconhouse Nastaliq',
      fontSize: 24,
      lineHeight: 54,
    },
    actions: { flexDirection: 'row', gap: 10, marginTop: 22 },
    actionButton: {
      flex: 1,
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.soft,
    },
    imageShareButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 9,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.soft,
    },
    actionPressed: { opacity: 0.75 },
    copyLabel: { color: colors.green, fontSize: 12, fontWeight: '700' },
    shareButton: {
      backgroundColor: colors.greenDark,
      borderColor: colors.greenDark,
    },
    shareLabel: { color: colors.onGreen, fontSize: 12, fontWeight: '700' },
    feedback: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 10,
      paddingHorizontal: 10,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: colors.paleGreen,
    },
    feedbackError: { backgroundColor: colors.soft },
    feedbackText: { flex: 1, color: colors.green, fontSize: 11, lineHeight: 17 },
    feedbackTextError: { color: colors.error },
    divider: {
      height: 1,
      backgroundColor: colors.line,
      marginTop: 23,
      marginBottom: 17,
    },
    referenceBlock: { gap: 6 },
    referenceLabel: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.2,
      marginBottom: 2,
    },
    referenceValue: { color: colors.ink, fontSize: 13, fontWeight: '700' },
    editionValue: { color: colors.muted, fontSize: 11, lineHeight: 17 },
    attribution: {
      color: colors.muted,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
      marginTop: 22,
    },
  });
}

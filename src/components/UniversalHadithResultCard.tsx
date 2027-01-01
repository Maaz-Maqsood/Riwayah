import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { HadithImageShareModal } from './HadithImageShareModal';
import { copyTextToClipboard } from '../services/copyTextToClipboard';
import { shareHadithText } from '../services/shareHadithText';
import { useTheme, type ThemeColors } from '../theme';
import type { UniversalHadithResult } from '../types';
import { formatHadithShareText } from '../utils/formatHadithShareText';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

export function UniversalHadithResultCard({
  result,
}: {
  result: UniversalHadithResult;
}) {
  const [expanded, setExpanded] = useState(false);
  const [imageShareVisible, setImageShareVisible] = useState(false);
  const [feedback, setFeedback] = useState<{
    status: 'success' | 'error';
    message: string;
  } | null>(null);
  const { colors, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const fontFamily = getHadithFontFamily(
    result.edition.language,
    fontSelection,
  );
  const normalizedLanguage = result.edition.language.toLowerCase();
  const isArabic = normalizedLanguage.includes('arabic');
  const isUrdu =
    normalizedLanguage.includes('urdu') && !normalizedLanguage.includes('roman');
  const isRightToLeft = result.edition.direction === 'rtl';
  const shareTitle = `${result.book.name} · Hadith ${result.hadith.hadithnumber}`;
  const shareText = useMemo(
    () => formatHadithShareText(result.book, result.edition, result.hadith),
    [result.book, result.edition, result.hadith],
  );

  const copyHadith = async () => {
    setFeedback(null);
    try {
      const copied = await copyTextToClipboard(shareText);
      if (!copied) {
        setFeedback({
          status: 'error',
          message: 'Clipboard access was denied.',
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
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.headerCopy}>
          <Text numberOfLines={1} style={styles.bookName}>
            {result.book.name}
          </Text>
          <Text style={styles.editionName}>{result.edition.language}</Text>
        </View>
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>
            #{result.hadith.hadithnumber.toLocaleString()}
          </Text>
        </View>
      </View>
      <Text
        numberOfLines={expanded ? undefined : 4}
        style={[
          styles.hadithText,
          isRightToLeft && styles.textRtl,
          fontFamily ? { fontFamily } : undefined,
          {
            fontSize: isArabic ? 23 : isUrdu ? 21 : isRightToLeft ? 20 : 15,
            lineHeight: isArabic ? 43 : isUrdu ? 46 : isRightToLeft ? 38 : 25,
          },
        ]}
      >
        {result.hadith.text}
      </Text>
      <View style={styles.cardFooter}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            expanded
              ? `Collapse hadith ${result.hadith.hadithnumber}`
              : `Read full hadith ${result.hadith.hadithnumber}`
          }
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((current) => !current)}
          style={({ pressed }) => [
            styles.readButton,
            pressed && styles.readButtonPressed,
          ]}
        >
          <Text style={styles.readButtonText}>
            {expanded ? 'Show less' : 'Read full hadith'}
          </Text>
          <AppIcon
            name={expanded ? 'chevron-down' : 'arrow-right'}
            size={14}
            color={colors.green}
          />
        </Pressable>
        <View style={styles.actionButtons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Copy hadith and reference"
            onPress={copyHadith}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.readButtonPressed,
            ]}
          >
            <AppIcon name="copy" size={14} color={colors.green} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share hadith"
            onPress={shareHadith}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.readButtonPressed,
            ]}
          >
            <AppIcon name="share" size={14} color={colors.green} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share hadith as an image"
            onPress={() => {
              setFeedback(null);
              setImageShareVisible(true);
            }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.readButtonPressed,
            ]}
          >
            <AppIcon name="image" size={15} color={colors.green} />
          </Pressable>
        </View>
      </View>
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
            size={13}
            color={feedback.status === 'error' ? colors.error : colors.green}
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
      {imageShareVisible ? (
        <HadithImageShareModal
          visible
          book={result.book}
          edition={result.edition}
          hadith={result.hadith}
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
    card: {
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      marginBottom: 10,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    headerCopy: { flex: 1 },
    bookName: { color: colors.ink, fontSize: 14, fontWeight: '700' },
    editionName: { color: colors.muted, fontSize: 11, marginTop: 4 },
    numberBadge: {
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 8,
      backgroundColor: colors.paleGreen,
    },
    numberText: { color: colors.green,     fontSize: 10, fontWeight: '800' },
    hadithText: {
      color: colors.ink,
      marginTop: 12,
    },
    textRtl: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    readButton: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 5,
      marginTop: 7,
    },
    readButtonPressed: { opacity: 0.65 },
    readButtonText: { color: colors.green, fontSize: 12, fontWeight: '700' },
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    actionButtons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 7,
    },
    actionButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: colors.soft,
    },
    feedback: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginTop: 8,
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 9,
      backgroundColor: colors.paleGreen,
    },
    feedbackError: { backgroundColor: colors.soft },
    feedbackText: { flex: 1, color: colors.green, fontSize: 11, lineHeight: 17 },
    feedbackTextError: { color: colors.error },
  });
}

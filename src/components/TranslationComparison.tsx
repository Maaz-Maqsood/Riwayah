import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { fetchHadithByNumber } from '../services/fetchHadithByNumber';
import { useTheme, type ThemeColors } from '../theme';
import type {
  HadithBook,
  HadithEdition,
  HadithRecord,
} from '../types';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

type Translation = {
  edition: HadithEdition;
  hadith: HadithRecord;
};

type TranslationState = {
  key: string;
  retryCount: number;
  translations: Translation[];
  failures: string[];
};

export function TranslationComparison({
  book,
  edition,
  hadith,
}: {
  book: HadithBook;
  edition: HadithEdition | null;
  hadith: HadithRecord;
}) {
  const [expanded, setExpanded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<TranslationState | null>(null);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const requestKey = `${book.id}:${hadith.hadithnumber}:${edition?.name ?? ''}`;
  const stateMatches =
    state?.key === requestKey && state.retryCount === retryCount;

  useEffect(() => {
    if (!expanded || stateMatches) return;
    let active = true;

    const loadTranslations = async () => {
      const responses = await Promise.all(
        book.editions.map(async (availableEdition) => {
          if (availableEdition.name === edition?.name) {
            return { translation: { edition: availableEdition, hadith } };
          }

          try {
            const translatedHadith = await fetchHadithByNumber(
              availableEdition,
              hadith.hadithnumber,
            );
            return translatedHadith
              ? {
                  translation: {
                    edition: availableEdition,
                    hadith: translatedHadith,
                  },
                }
              : { translation: null };
          } catch (cause) {
            return {
              translation: null,
              failure: `${availableEdition.language}: ${
                cause instanceof Error
                  ? cause.message
                  : 'Unknown API error.'
              }`,
            };
          }
        }),
      );

      if (!active) return;
      setState({
        key: requestKey,
        retryCount,
        translations: responses.flatMap((response) =>
          response.translation ? [response.translation] : [],
        ),
        failures: responses.flatMap((response) =>
          response.failure ? [response.failure] : [],
        ),
      });
    };

    void loadTranslations();
    return () => {
      active = false;
    };
  }, [
    book.editions,
    edition?.name,
    expanded,
    hadith,
    requestKey,
    retryCount,
    stateMatches,
  ]);

  const currentTranslations = stateMatches ? state.translations : [];
  const currentFailures = stateMatches ? state.failures : [];
  const loading = expanded && !stateMatches;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          expanded ? 'Hide translation comparison' : 'Compare translations'
        }
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        style={({ pressed }) => [
          styles.toggle,
          pressed && styles.togglePressed,
        ]}
      >
        <View style={styles.toggleCopy}>
          <Text style={styles.title}>Compare translations</Text>
          <Text style={styles.subtitle}>
            View this hadith in available editions
          </Text>
        </View>
        {loading ? (
          <Text style={styles.loadingLabel}>Loading</Text>
        ) : (
          <AppIcon
            name={expanded ? 'chevron-down' : 'chevron-right'}
            size={18}
            color={colors.green}
          />
        )}
      </Pressable>

      {expanded ? (
        <View style={styles.translations}>
          {loading ? (
            <Text style={styles.status}>Loading translations…</Text>
          ) : currentTranslations.length > 0 ? (
            currentTranslations.map((translation) => (
              <TranslationItem
                key={translation.edition.name}
                translation={translation}
                colors={colors}
              />
            ))
          ) : (
            <Text style={styles.status}>
              No translation editions contain this hadith.
            </Text>
          )}

          {currentFailures.length > 0 ? (
            <View style={styles.failure}>
              <Text style={styles.failureText}>
                Could not load {currentFailures.length} edition
                {currentFailures.length === 1 ? '' : 's'}:{' '}
                {currentFailures.join(' · ')}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setRetryCount((count) => count + 1)}
                style={styles.retry}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function TranslationItem({
  translation,
  colors,
}: {
  translation: Translation;
  colors: ThemeColors;
}) {
  const { fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const language = translation.edition.language.toLowerCase();
  const isArabic = language.includes('arabic');
  const isUrdu = language.includes('urdu') && !language.includes('roman');
  const isRightToLeft = translation.edition.direction === 'rtl';
  const fontFamily = getHadithFontFamily(
    translation.edition.language,
    fontSelection,
  );

  return (
    <View style={styles.translationItem}>
      <Text style={styles.translationLabel}>
        {translation.edition.language} · {translation.edition.author}
      </Text>
      <Text
        selectable
        style={[
          styles.translationText,
          isRightToLeft && styles.textRtl,
          fontFamily ? { fontFamily } : undefined,
          {
            fontSize: isArabic ? 23 : isUrdu ? 21 : isRightToLeft ? 20 : 15,
            lineHeight: isArabic ? 43 : isUrdu ? 46 : isRightToLeft ? 38 : 25,
          },
        ]}
      >
        {translation.hadith.text}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      marginTop: 20,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.soft,
      overflow: 'hidden',
    },
    toggle: {
      minHeight: 62,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 13,
      paddingVertical: 10,
    },
    togglePressed: { opacity: 0.72 },
    toggleCopy: { flex: 1 },
    title: { color: colors.ink, fontSize: 14, fontWeight: '700' },
    subtitle: { color: colors.muted, fontSize: 11, marginTop: 5 },
    loadingLabel: { color: colors.muted, fontSize: 11, fontWeight: '600' },
    translations: {
      paddingHorizontal: 13,
      paddingBottom: 13,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    status: { color: colors.muted, fontSize: 12, paddingVertical: 14 },
    translationItem: { paddingTop: 13 },
    translationLabel: {
      color: colors.green,
      fontSize: 11,
      lineHeight: 17,
      fontWeight: '700',
    },
    translationText: { color: colors.ink, marginTop: 6 },
    textRtl: { textAlign: 'right', writingDirection: 'rtl' },
    failure: {
      paddingTop: 12,
      marginTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    failureText: { color: colors.error, fontSize: 11, lineHeight: 17 },
    retry: {
      alignSelf: 'flex-start',
      minHeight: 44,
      justifyContent: 'center',
      marginTop: 5,
      paddingHorizontal: 8,
    },
    retryText: { color: colors.green, fontSize: 12, fontWeight: '700' },
  });
}

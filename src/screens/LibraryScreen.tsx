import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { AppIcon } from '../components/AppIcon';
import { CollectionCard } from '../components/CollectionCard';
import { HomeHadithSearch } from '../components/HomeHadithSearch';
import { LoadingPanel } from '../components/LoadingPanel';
import { NoticePanel } from '../components/NoticePanel';
import { SearchField } from '../components/SearchField';
import { useTheme, type ThemeColors } from '../theme';
import type { HadithBook } from '../types';
import type { UniversalHadithSearchState } from '../hooks/useUniversalHadithSearch';
import { getHadithFontFamily } from '../utils/getHadithFontFamily';

export function LibraryScreen({
  books,
  visibleBooks,
  loading,
  error,
  usingOfflineCatalog,
  search,
  onChangeSearch,
  onRetry,
  onOpenBook,
  universalSearch,
  onSearchUniversalHadith,
  onClearUniversalSearch,
  hijriDate,
  hijriDateLoading,
  hijriDateError,
  onRetryHijriDate,
}: {
  books: HadithBook[];
  visibleBooks: HadithBook[];
  loading: boolean;
  error: string;
  usingOfflineCatalog: boolean;
  search: string;
  onChangeSearch: (value: string) => void;
  onRetry: () => void;
  onOpenBook: (book: HadithBook) => void;
  universalSearch: UniversalHadithSearchState;
  onSearchUniversalHadith: (hadithNumber: number) => void;
  onClearUniversalSearch: () => void;
  hijriDate: string | null;
  hijriDateLoading: boolean;
  hijriDateError: string;
  onRetryHijriDate: () => void;
}) {
  const { colors, fontSelection, theme } = useTheme();
  const highContrast = theme === 'highContrast';
  const arabicFontFamily = getHadithFontFamily('Arabic', fontSelection);
  const styles = useMemo(
    () => createStyles(colors, highContrast),
    [colors, highContrast],
  );

  return (
    <ScrollView
      style={styles.content}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={styles.eyebrow}>THE PROPHETIC TRADITION</Text>
          {hijriDateError && !hijriDate ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${hijriDateError} Tap to retry.`}
              onPress={onRetryHijriDate}
              style={styles.hijriPill}
            >
              <Text style={styles.hijriDate}>
                {hijriDate
                  ? `${hijriDate} · Retry`
                  : 'Date unavailable · Retry'}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole={hijriDateError ? 'button' : undefined}
              accessibilityLabel={
                hijriDateError
                  ? `${hijriDate}. ${hijriDateError} Tap to retry.`
                  : hijriDate
                    ? `Hijri date ${hijriDate}`
                    : 'Loading Hijri date'
              }
              disabled={!hijriDateError}
              onPress={onRetryHijriDate}
              style={styles.hijriPill}
            >
              <Text numberOfLines={1} style={styles.hijriDate}>
                {hijriDate ?? (hijriDateLoading ? '…' : 'Date unavailable')}
              </Text>
            </Pressable>
          )}
        </View>
        <Text style={styles.heroTitle}>Wisdom for{'\n'}every day.</Text>
        <Text style={styles.heroDescription}>
          Explore trusted collections. Read at your pace, in the language that
          feels like home.
        </Text>
        <View style={styles.heroFoot}>
          <Text
            style={[
              styles.arabicBismillah,
              arabicFontFamily ? { fontFamily: arabicFontFamily } : undefined,
            ]}
          >
            بِسْمِ اللَّهِ
          </Text>
          <View style={styles.heroRule} />
          <Text style={styles.heroCaption}>
            KNOWLEDGE · REFLECTION · PRACTICE
          </Text>
        </View>
        <View style={styles.heroOrnament} pointerEvents="none">
          <AppIcon
            name="sparkles"
            size={92}
            color={highContrast ? colors.white : 'rgba(232, 209, 157, 0.26)'}
            strokeWidth={1}
          />
        </View>
      </View>

      <HomeHadithSearch
        bookCount={books.length}
        catalogLoading={loading}
        searchState={universalSearch}
        onSearch={onSearchUniversalHadith}
        onClearSearch={onClearUniversalSearch}
      />

      {universalSearch.query === null ? (
        <>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionEyebrow}>EXPLORE THE COLLECTIONS</Text>
              <Text style={styles.sectionTitle}>Choose a book</Text>
            </View>
            <Text style={styles.collectionCount}>
              {books.length > 0 ? `${books.length} BOOKS` : 'LIBRARY'}
            </Text>
          </View>

          <SearchField
            label="Search hadith collections"
            placeholder="Find a collection"
            value={search}
            onChangeText={onChangeSearch}
          />

          {usingOfflineCatalog ? (
            <View style={styles.offlineNotice}>
              <AppIcon name="download" size={13} color={colors.green} />
              <Text style={styles.offlineNoticeText}>
                Offline library · downloaded editions only
              </Text>
            </View>
          ) : null}

          {loading ? (
            <LoadingPanel label="Opening the library…" />
          ) : error ? (
            <NoticePanel
              title="Library unavailable"
              message={error}
              actionLabel="Try again"
              onAction={onRetry}
            />
          ) : (
            <View style={styles.bookList}>
              {visibleBooks.map((book, index) => (
                <CollectionCard
                  key={book.id}
                  book={book}
                  index={index}
                  onPress={() => onOpenBook(book)}
                />
              ))}
              {visibleBooks.length === 0 && (
                <Text style={styles.emptyText}>
                  No collections match that name.
                </Text>
              )}
            </View>
          )}
        </>
      ) : null}
      <Text style={styles.attribution}>
        Hadith texts provided by Jamiul Ilm · jamiulilm.com
      </Text>
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors, highContrast: boolean) {
  return StyleSheet.create({
    content: { flex: 1 },
    contentContainer: { paddingBottom: 24 },
    hero: {
      marginHorizontal: 16,
      marginTop: 12,
      marginBottom: 24,
      paddingHorizontal: 22,
      paddingTop: 24,
      paddingBottom: 22,
      borderRadius: 24,
      backgroundColor: colors.greenDark,
      overflow: 'hidden',
    },
    eyebrow: {
      color: highContrast ? colors.white : '#C6D9C8',
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1.8,
      flexShrink: 1,
    },
    heroTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      zIndex: 1,
    },
    hijriDate: {
      color: highContrast ? colors.white : '#E4C681',
      fontSize: 11,
      fontWeight: '700',
      maxWidth: 156,
      textAlign: 'center',
    },
    hijriPill: {
      minHeight: 40,
      maxWidth: 180,
      justifyContent: 'center',
    },
    heroTitle: {
      color: highContrast ? colors.white : '#FFFDF6',
      fontSize: 35,
      lineHeight: 40,
      fontWeight: '600',
      letterSpacing: -1,
      marginTop: 16,
      maxWidth: 250,
    },
    heroDescription: {
      color: highContrast ? colors.white : '#D5E1D8',
      fontSize: 14,
      lineHeight: 21,
      marginTop: 12,
      maxWidth: 300,
    },
    heroFoot: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
    arabicBismillah: {
      color: highContrast ? colors.white : '#E4C681',
      fontSize: 20,
      fontFamily: 'Amiri',
    },
    heroRule: {
      width: 1,
      height: 23,
      backgroundColor: highContrast ? colors.white : 'rgba(255,255,255,0.28)',
      marginHorizontal: 12,
    },
    heroCaption: {
      color: highContrast ? colors.white : '#CFDCD1',
      fontSize: 9,
      letterSpacing: 1,
      fontWeight: '700',
      flexShrink: 1,
    },
    heroOrnament: {
      position: 'absolute',
      right: -14,
      top: 44,
      width: 170,
      height: 170,
      borderRadius: 85,
      borderWidth: 1,
      borderColor: highContrast ? colors.white : 'rgba(232, 209, 157, 0.18)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionHeading: {
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    sectionEyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    sectionTitle: {
      color: colors.ink,
      fontSize: 24,
      fontWeight: '600',
      marginTop: 5,
      letterSpacing: -0.5,
    },
    collectionCount: {
      color: colors.muted,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: 3,
    },
    bookList: { paddingHorizontal: 16, gap: 8 },
    offlineNotice: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 12,
      paddingHorizontal: 16,
    },
    offlineNoticeText: { color: colors.green, fontSize: 11, fontWeight: '700' },
    emptyText: {
      textAlign: 'center',
      color: colors.muted,
      padding: 25,
      fontSize: 13,
    },
    attribution: {
      textAlign: 'center',
      color: colors.muted,
      fontSize: 10,
      marginTop: 22,
    },
  });
}

import { useMemo } from 'react';
import {
  FlatList, Keyboard, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { ChapterRow } from '../components/ChapterRow';
import { HadithCard } from '../components/HadithCard';
import { LoadingPanel } from '../components/LoadingPanel';
import { NoticePanel } from '../components/NoticePanel';
import { OfflineDownloadButton } from '../components/OfflineDownloadButton';
import { SearchField } from '../components/SearchField';
import { HadithDetailScreen } from './HadithDetailScreen';
import { useTheme, type ThemeColors } from '../theme';
import type {
  Chapter,
  HadithBook,
  HadithEdition,
  HadithEditionData,
  HadithRecord,
} from '../types';

export function ReaderScreen({
  book,
  edition,
  data,
  loading,
  error,
  search,
  selectedSection,
  chapters,
  hadiths,
  selectedHadith,
  isOfflineDownloaded,
  savingOffline,
  offlineError,
  savedHadithsLoading,
  savedHadithsReady,
  savedHadithsError,
  onRetrySavedHadiths,
  onSelectChapter,
  onChangeSearch,
  onRetry,
  onOpenHadith,
  onDownloadOffline,
  isSaved,
  onToggleSaved,
}: {
  book: HadithBook | null;
  edition: HadithEdition | null;
  data: HadithEditionData | null;
  loading: boolean;
  error: string;
  search: string;
  selectedSection: string | null;
  chapters: Chapter[];
  hadiths: HadithRecord[];
  selectedHadith: HadithRecord | null;
  isOfflineDownloaded: boolean;
  savingOffline: boolean;
  offlineError: string;
  savedHadithsLoading: boolean;
  savedHadithsReady: boolean;
  savedHadithsError: string;
  onRetrySavedHadiths: () => void;
  onSelectChapter: (section: string) => void;
  onChangeSearch: (value: string) => void;
  onRetry: () => void;
  onOpenHadith: (hadith: HadithRecord) => void;
  onDownloadOffline: () => void;
  isSaved: (hadith: HadithRecord) => boolean;
  onToggleSaved: (hadith: HadithRecord) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!book) {
    return (
      <View style={styles.emptyReader}>
        <Text style={styles.emptyReaderTitle}>Choose a book to begin</Text>
        <Text style={styles.messageBody}>
          Browse the library to open a complete collection.
        </Text>
      </View>
    );
  }

  const selectedChapter = chapters.find(
    (chapter) => chapter.id === selectedSection,
  );
  const isChapterBrowser = selectedSection === null && search.trim() === '';
  const isSearching = selectedSection === null && search.trim() !== '';
  const selectedHadithIndex =
    selectedHadith && data
      ? data.hadiths.findIndex(
          (hadith) => hadith.hadithnumber === selectedHadith.hadithnumber,
        )
      : -1;

  return (
    <View style={styles.readerContent}>
      <View style={styles.readerHeading}>
        <View style={styles.readerTitleWrap}>
          <Text style={styles.readerEyebrow}>NOW READING</Text>
          <Text numberOfLines={1} style={styles.readerTitle}>
            {book.name}
          </Text>
        </View>
        <View style={styles.readerCount}>
          <Text style={styles.readerCountText}>
            {data?.hadiths.length ? data.hadiths.length.toLocaleString() : '…'}
          </Text>
        </View>
        <OfflineDownloadButton
          downloaded={isOfflineDownloaded}
          downloading={savingOffline}
          disabled={loading || !data}
          onPress={onDownloadOffline}
        />
      </View>
      {offlineError ? (
        <Text accessibilityLiveRegion="polite" style={styles.offlineError}>
          {offlineError}
        </Text>
      ) : null}
      {savedHadithsError ? (
        <NoticePanel
          title="Saved hadiths are unavailable"
          message={savedHadithsError}
          actionLabel={savedHadithsLoading ? undefined : 'Try again'}
          onAction={onRetrySavedHadiths}
        />
      ) : null}

      {loading ? (
        <LoadingPanel
          label="Preparing your book…"
          hint="The complete edition is downloaded once when opened."
        />
      ) : error ? (
        <NoticePanel
          title="Could not open this edition"
          message={error}
          actionLabel="Try again"
          onAction={onRetry}
        />
      ) : selectedHadith ? (
        <HadithDetailScreen
          key={selectedHadith.hadithnumber}
          book={book}
          edition={edition}
          hadith={selectedHadith}
          saved={isSaved(selectedHadith)}
          previousHadith={
            selectedHadithIndex > 0
              ? data?.hadiths[selectedHadithIndex - 1] ?? null
              : null
          }
          nextHadith={
            selectedHadithIndex >= 0
              ? data?.hadiths[selectedHadithIndex + 1] ?? null
              : null
          }
          totalHadithCount={data?.hadiths.length ?? 0}
          savedHadithsLoading={savedHadithsLoading || !savedHadithsReady}
          onNavigate={onOpenHadith}
          onToggleSave={() => onToggleSaved(selectedHadith)}
        />
      ) : isChapterBrowser ? (
        <>
          <SearchField
            label={`Search ${book.name}`}
            placeholder="Search text or hadith number"
            value={search}
            onChangeText={onChangeSearch}
            onSubmitEditing={Keyboard.dismiss}
            variant="reader"
          />
          <View style={styles.chapterHeading}>
            <Text style={styles.chapterEyebrow}>READ AT YOUR OWN PACE</Text>
            <Text style={styles.chapterTitle}>Choose a chapter</Text>
            <Text style={styles.chapterSubtitle}>
              {chapters.length} chapters
              {data
                ? `  ·  ${data.hadiths.length.toLocaleString()} narrations`
                : ''}
            </Text>
          </View>
          {chapters.length > 0 ? (
            <FlatList
              data={chapters}
              keyExtractor={(chapter) => chapter.id}
              contentContainerStyle={styles.chapterList}
              renderItem={({ item, index }) => (
                <ChapterRow
                  chapter={item}
                  index={index}
                  onPress={() => onSelectChapter(item.id)}
                />
              )}
            />
          ) : (
            <NoticePanel
              title="Chapters are unavailable"
              message="Try searching for a phrase or hadith number instead."
            />
          )}
        </>
      ) : (
        <>
          <SearchField
            label={`Search ${book.name}`}
            placeholder="Search text or hadith number"
            value={search}
            onChangeText={onChangeSearch}
            onSubmitEditing={Keyboard.dismiss}
            variant="reader"
          />
          <View style={styles.readingHeading}>
            <Text numberOfLines={2} style={styles.readingTitle}>
              {isSearching ? 'Search results' : selectedChapter?.name}
            </Text>
            <Text style={styles.readingMeta}>
              {hadiths.length.toLocaleString()}
              {isSearching ? ' matches' : ' narrations'}
              {edition ? `  ·  ${edition.language}` : ''}
            </Text>
          </View>
          <FlatList
            data={hadiths}
            keyExtractor={(item) =>
              `${edition?.name ?? 'edition'}-${item.hadithnumber}`
            }
            contentContainerStyle={styles.hadithList}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={6}
            maxToRenderPerBatch={8}
            windowSize={7}
            ListEmptyComponent={
              <View style={styles.emptyResults}>
                <Text style={styles.emptyResultsTitle}>No narrations found</Text>
                <Text style={styles.messageBody}>
                  Try another phrase or hadith number.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <HadithCard
                hadith={item}
                direction={edition?.direction ?? 'ltr'}
                language={edition?.language ?? ''}
                saved={isSaved(item)}
                saveDisabled={savedHadithsLoading || !savedHadithsReady}
                onOpen={() => onOpenHadith(item)}
                onToggleSave={() => onToggleSaved(item)}
              />
            )}
          />
        </>
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  readerContent: { flex: 1 },
  readerHeading: {
    minHeight: 66,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  readerTitleWrap: { flex: 1 },
  readerEyebrow: {
    color: colors.green,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  readerTitle: { color: colors.ink, fontSize: 15, fontWeight: '700', marginTop: 3 },
  readerCount: {
    minWidth: 45,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 7,
    backgroundColor: colors.paleGreen,
    borderRadius: 9,
  },
  readerCountText: { color: colors.green, fontSize: 11, fontWeight: '800' },
  offlineError: {
    color: colors.error,
    fontSize: 10,
    lineHeight: 15,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  chapterHeading: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 13,
  },
  chapterEyebrow: {
    color: colors.green,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.7,
  },
  chapterTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '700',
    marginTop: 5,
    letterSpacing: -0.5,
  },
  chapterSubtitle: { color: colors.muted, fontSize: 11, marginTop: 5 },
  chapterList: { paddingHorizontal: 16, paddingBottom: 20, gap: 9 },
  readingHeading: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    backgroundColor: colors.soft,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  readingTitle: { color: colors.ink, fontSize: 15, fontWeight: '700', marginTop: 4 },
  readingMeta: { color: colors.muted, fontSize: 9, marginTop: 4 },
  hadithList: { paddingHorizontal: 15, paddingTop: 12, paddingBottom: 18 },
  emptyResults: { alignItems: 'center', paddingTop: 55, paddingHorizontal: 24 },
  emptyResultsTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyReader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  emptyReaderTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  messageBody: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  });
}

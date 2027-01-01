import { useMemo } from 'react';
import {
  ActivityIndicator, FlatList, SectionList, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { EditionDownloadRow } from '../components/EditionDownloadRow';
import { OfflineBookRow } from '../components/OfflineBookRow';
import { useOfflineEditions } from '../hooks/useOfflineEditions';
import { useTheme, type ThemeColors } from '../theme';
import type {
  HadithBook,
  HadithEdition,
  OfflineEditionSummary,
} from '../types';

type EditionItem = {
  key: string;
  book: HadithBook;
  edition: HadithEdition;
  downloaded: boolean;
};

type EditionSection = {
  key: 'downloaded' | 'available';
  title: string;
  data: EditionItem[];
};

export function DownloadsScreen({
  books,
  catalogLoading,
  catalogError,
  usingOfflineCatalog,
  selectedBookId,
  onSelectBook,
  onOpenEdition,
  onEditionDownloaded,
}: {
  books: HadithBook[];
  catalogLoading: boolean;
  catalogError: string;
  usingOfflineCatalog: boolean;
  selectedBookId: string | null;
  onSelectBook: (bookId: string) => void;
  onOpenEdition: (book: HadithBook, edition: HadithEdition) => void;
  onEditionDownloaded: (book: HadithBook, edition: HadithEdition) => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const inventory = useOfflineEditions(onEditionDownloaded);
  const bookList = useMemo(
    () => mergeDownloadedBooks(books, inventory.downloadedEditions),
    [books, inventory.downloadedEditions],
  );
  const downloadedKeys = useMemo(
    () => new Set(inventory.downloadedEditions.map((item) => item.key)),
    [inventory.downloadedEditions],
  );
  const selectedBook =
    bookList.find((book) => book.id === selectedBookId) ?? null;
  const sections = useMemo(
    () => createBookSections(selectedBook, inventory.downloadedEditions),
    [inventory.downloadedEditions, selectedBook],
  );

  const intro = (
    <View style={styles.header}>
      <Text style={styles.eyebrow}>YOUR OFFLINE LIBRARY</Text>
      <Text style={styles.title}>Downloaded editions</Text>
      <Text style={styles.intro}>
        Choose a book to see its downloaded and available editions.
      </Text>
      {inventory.error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {inventory.error}
        </Text>
      ) : null}
    </View>
  );

  if (!selectedBook) {
    return (
      <FlatList
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        data={bookList}
        keyExtractor={(book) => book.id}
        ListHeaderComponent={intro}
        ListEmptyComponent={
          catalogLoading || inventory.loading ? (
            <View style={styles.empty}>
              <ActivityIndicator size="small" color={colors.green} />
              <Text style={styles.emptyText}>Loading books…</Text>
            </View>
          ) : catalogError ? (
            <Text style={styles.emptyText}>{catalogError}</Text>
          ) : (
            <Text style={styles.emptyText}>No books are available yet.</Text>
          )
        }
        renderItem={({ item }) => {
          const downloadedCount = inventory.downloadedEditions.filter(
            (saved) => saved.book.id === item.id,
          ).length;
          const availableCount = item.editions.filter(
            (edition) => !downloadedKeys.has(`${item.id}:${edition.name}`),
          ).length;
          return (
            <OfflineBookRow
              book={item}
              downloadedCount={downloadedCount}
              availableCount={availableCount}
              onPress={() => onSelectBook(item.id)}
            />
          );
        }}
      />
    );
  }

  return (
    <SectionList
      style={styles.content}
      contentContainerStyle={styles.contentContainer}
      sections={sections}
      keyExtractor={(item) => item.key}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.eyebrow}>BOOK DOWNLOADS</Text>
          <Text style={styles.title}>{selectedBook.name}</Text>
          <Text style={styles.intro}>
            Download another language or open an edition already saved here.
          </Text>
          {inventory.error ? (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {inventory.error}
            </Text>
          ) : null}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionTitle}>{section.title}</Text>
      )}
      renderSectionFooter={({ section }) =>
        renderEmptySection({
          section,
          inventoryLoading: inventory.loading,
          catalogLoading,
          usingOfflineCatalog,
          catalogError,
          styles,
          colors,
        })
      }
      renderItem={({ item }) => {
        const downloadError =
          inventory.downloadError?.key === item.key
            ? inventory.downloadError.message
            : undefined;
        return (
          <EditionDownloadRow
            book={item.book}
            edition={item.edition}
            downloaded={item.downloaded}
            downloading={inventory.downloadingKey === item.key}
            disabled={
              inventory.loading ||
              inventory.downloadingKey !== null ||
              (catalogLoading && !item.downloaded)
            }
            error={downloadError}
            onOpen={() => onOpenEdition(item.book, item.edition)}
            onDownload={() =>
              void inventory.downloadEdition(item.book, item.edition)
            }
          />
        );
      }}
    />
  );
}

function mergeDownloadedBooks(
  books: HadithBook[],
  editions: OfflineEditionSummary[],
): HadithBook[] {
  const merged = new Map(books.map((book) => [book.id, book]));
  for (const saved of editions) {
    const book = merged.get(saved.book.id);
    if (!book) {
      merged.set(saved.book.id, saved.book);
    } else if (
      !book.editions.some((edition) => edition.name === saved.edition.name)
    ) {
      merged.set(saved.book.id, {
        ...book,
        editions: [...book.editions, saved.edition],
      });
    }
  }
  return Array.from(merged.values());
}

function createBookSections(
  book: HadithBook | null,
  downloadedEditions: OfflineEditionSummary[],
): EditionSection[] {
  if (!book) return [];
  const downloaded = downloadedEditions
    .filter((item) => item.book.id === book.id)
    .map(
      (item): EditionItem => ({
        key: item.key,
        book: item.book,
        edition: item.edition,
        downloaded: true,
      }),
    );
  const downloadedKeys = new Set(downloaded.map((item) => item.key));
  const available = book.editions
    .filter(
      (edition) => !downloadedKeys.has(`${book.id}:${edition.name}`),
    )
    .map(
      (edition): EditionItem => ({
        key: `${book.id}:${edition.name}`,
        book,
        edition,
        downloaded: false,
      }),
    );

  return [
    {
      key: 'downloaded',
      title: `DOWNLOADED · ${downloaded.length}`,
      data: downloaded,
    },
    {
      key: 'available',
      title: `AVAILABLE TO DOWNLOAD · ${available.length}`,
      data: available,
    },
  ];
}

function renderEmptySection({
  section,
  inventoryLoading,
  catalogLoading,
  usingOfflineCatalog,
  catalogError,
  styles,
  colors,
}: {
  section: EditionSection;
  inventoryLoading: boolean;
  catalogLoading: boolean;
  usingOfflineCatalog: boolean;
  catalogError: string;
  styles: ReturnType<typeof createStyles>;
  colors: ThemeColors;
}) {
  if (section.data.length > 0) return null;
  if (inventoryLoading || (section.key === 'available' && catalogLoading)) {
    return (
      <View style={styles.loadingHint}>
        <ActivityIndicator size="small" color={colors.green} />
        <Text style={styles.emptyHint}>
          {section.key === 'downloaded'
            ? 'Loading saved editions…'
            : 'Finding available editions…'}
        </Text>
      </View>
    );
  }
  if (section.key === 'downloaded') {
    return (
      <Text style={styles.emptyHint}>
        No editions saved yet. Download one from the available list.
      </Text>
    );
  }
  if (usingOfflineCatalog) {
    return (
      <Text style={styles.emptyHint}>
        Connect to the internet to browse editions that are not downloaded yet.
      </Text>
    );
  }
  if (catalogError) {
    return (
      <Text style={styles.emptyHint}>
        Available editions could not be loaded: {catalogError}
      </Text>
    );
  }
  return (
    <Text style={styles.emptyHint}>
      All available editions have been downloaded.
    </Text>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: { flex: 1 },
    contentContainer: { paddingHorizontal: 16, paddingBottom: 28 },
    header: { paddingTop: 24, paddingBottom: 12 },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.8,
    },
    title: {
      color: colors.ink,
      fontSize: 25,
      fontWeight: '700',
      marginTop: 4,
      letterSpacing: -0.5,
    },
    intro: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
    sectionTitle: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.3,
      marginTop: 18,
      marginBottom: 10,
    },
    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 28,
    },
    emptyText: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      textAlign: 'center',
      marginTop: 8,
    },
    emptyHint: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      paddingHorizontal: 4,
      paddingBottom: 5,
    },
    loadingHint: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingBottom: 5,
    },
    error: { color: colors.error, fontSize: 12, lineHeight: 18, marginTop: 8 },
  });
}

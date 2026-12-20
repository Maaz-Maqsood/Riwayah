import { useCallback, useMemo, useRef, useState } from 'react';
import { fetchEdition } from '../services/fetchEdition';
import {
  getOfflineEdition,
  saveOfflineEdition,
} from '../services/offlineEditionStorage';
import type {
  HadithBook,
  HadithEdition,
  HadithEditionData,
  HadithRecord,
  PreferredLanguage,
} from '../types';
import { filterHadiths } from '../utils/filterHadiths';
import { findEditionForLanguage } from '../utils/findEditionForLanguage';
import { getBookLanguages } from '../utils/getBookLanguages';
import { getChapters } from '../utils/getChapters';
import { getPreferredLanguage } from '../utils/getPreferredLanguage';

type ReaderPosition = {
  search: string;
  selectedSection: string | null;
  selectedHadith: HadithRecord | null;
};

export function useHadithReader() {
  const [preferredLanguage, setPreferredLanguage] =
    useState<PreferredLanguage>('english');
  const [selectedBook, setSelectedBook] = useState<HadithBook | null>(null);
  const [selectedEdition, setSelectedEdition] = useState<HadithEdition | null>(
    null,
  );
  const [editionData, setEditionData] = useState<HadithEditionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [selectedHadith, setSelectedHadith] = useState<HadithRecord | null>(
    null,
  );
  const [isOfflineDownloaded, setIsOfflineDownloaded] = useState(false);
  const [savingOffline, setSavingOffline] = useState(false);
  const [offlineError, setOfflineError] = useState('');
  const requestId = useRef(0);

  const loadEdition = useCallback(
    async (
      book: HadithBook,
      edition: HadithEdition,
      initialSearch = '',
      position?: ReaderPosition,
    ) => {
      const currentRequest = requestId.current + 1;
      requestId.current = currentRequest;
      setPreferredLanguage(getPreferredLanguage(edition.language));
      setSelectedBook(book);
      setSelectedEdition(edition);
      setEditionData(null);
      setError('');
      setLoading(true);
      setIsOfflineDownloaded(false);
      setSavingOffline(false);
      setOfflineError('');
      setSearch(position?.search ?? initialSearch);
      setSelectedSection(position?.selectedSection ?? null);
      if (!position) setSelectedHadith(null);

      let cacheError: unknown;
      try {
        const cachedData = await getOfflineEdition(book.id, edition.name);
        if (cachedData) {
          if (requestId.current === currentRequest) {
            setEditionData(cachedData);
            setIsOfflineDownloaded(true);
            setLoading(false);
            if (position) {
              const cachedHadith = position.selectedHadith
                ? cachedData.hadiths.find(
                    (hadith) =>
                      hadith.hadithnumber ===
                      position.selectedHadith?.hadithnumber,
                  ) ?? null
                : null;
              setSelectedHadith((current) =>
                current?.hadithnumber ===
                position.selectedHadith?.hadithnumber
                  ? cachedHadith
                  : current,
              );
            }
          }
          return;
        }
      } catch (cause) {
        cacheError = cause;
      }

      try {
        const result = await fetchEdition(edition);
        if (requestId.current === currentRequest) {
          setEditionData(result);
          if (position) {
            const translatedHadith = position.selectedHadith
              ? result.hadiths.find(
                  (hadith) =>
                    hadith.hadithnumber ===
                    position.selectedHadith?.hadithnumber,
                ) ?? null
              : null;
            setSelectedHadith((current) =>
              current?.hadithnumber ===
              position.selectedHadith?.hadithnumber
                ? translatedHadith
                : current,
            );
          }
        }
      } catch (cause) {
        if (requestId.current === currentRequest) {
          const networkMessage =
            cause instanceof Error
              ? cause.message
              : 'Could not load this edition.';
          const cacheMessage =
            cacheError instanceof Error
              ? cacheError.message
              : cacheError
                ? 'Unknown offline storage error.'
                : '';
          setError(
            cacheMessage
              ? `${networkMessage} The offline copy could not be read: ${cacheMessage}`
              : networkMessage,
          );
        }
      } finally {
        if (requestId.current === currentRequest) setLoading(false);
      }
    },
    [],
  );

  const downloadForOffline = useCallback(async () => {
    if (!selectedBook || !selectedEdition || !editionData) {
      setOfflineError('Open a book and wait for it to finish loading first.');
      return;
    }

    const book = selectedBook;
    const edition = selectedEdition;
    const data = editionData;
    setSavingOffline(true);
    setOfflineError('');

    try {
      await saveOfflineEdition(book, edition, data);
      if (
        selectedBook.id === book.id &&
        selectedEdition.name === edition.name
      ) {
        setIsOfflineDownloaded(true);
      }
    } catch (cause) {
      setOfflineError(
        cause instanceof Error
          ? `Could not save this book offline: ${cause.message}`
          : 'Could not save this book offline.',
      );
    } finally {
      setSavingOffline(false);
    }
  }, [editionData, selectedBook, selectedEdition]);

  const markOfflineDownloaded = useCallback(
    (book: HadithBook, edition: HadithEdition) => {
      if (
        selectedBook?.id === book.id &&
        selectedEdition?.name === edition.name
      ) {
        setIsOfflineDownloaded(true);
      }
    },
    [selectedBook, selectedEdition],
  );

  const openBook = useCallback(
    (book: HadithBook, initialSearch = '') => {
      const edition =
        findEditionForLanguage(book, preferredLanguage) ??
        findEditionForLanguage(book, 'english') ??
        book.editions[0];
      if (edition && !getBookLanguages(book).includes(preferredLanguage)) {
        setPreferredLanguage(getPreferredLanguage(edition.language));
      }
      if (edition) void loadEdition(book, edition, initialSearch);
    },
    [loadEdition, preferredLanguage],
  );
  const searchBook = useCallback(
    (book: HadithBook, query: string) => openBook(book, query.trim()),
    [openBook],
  );

  const selectLanguage = useCallback(
    (language: PreferredLanguage) => {
      if (!selectedBook) {
        setPreferredLanguage(language);
        return;
      }
      const edition = findEditionForLanguage(selectedBook, language);
      if (edition) {
        void loadEdition(selectedBook, edition, search, {
          search,
          selectedSection,
          selectedHadith,
        });
      }
    },
    [loadEdition, search, selectedBook, selectedHadith, selectedSection],
  );

  const selectChapter = useCallback((section: string) => {
    setSelectedSection(section);
    setSearch('');
    setSelectedHadith(null);
  }, []);
  const backToChapters = useCallback(() => {
    setSelectedSection(null);
    setSearch('');
    setSelectedHadith(null);
  }, []);
  const openHadith = useCallback((hadith: HadithRecord) => {
    setSelectedHadith(hadith);
  }, []);
  const closeHadith = useCallback(() => {
    setSelectedHadith(null);
  }, []);

  const retry = useCallback(() => {
    if (selectedBook && selectedEdition) {
      void loadEdition(selectedBook, selectedEdition, search, {
        search,
        selectedSection,
        selectedHadith,
      });
    }
  }, [
    loadEdition,
    search,
    selectedBook,
    selectedEdition,
    selectedHadith,
    selectedSection,
  ]);

  const sectionOptions = useMemo(
    () => getChapters(editionData),
    [editionData],
  );
  const visibleHadiths = useMemo(
    () => filterHadiths(editionData, search, selectedSection),
    [editionData, search, selectedSection],
  );

  return {
    selectedBook,
    selectedEdition,
    editionData,
    loading,
    error,
    search,
    setSearch,
    selectedSection,
    selectedHadith,
    selectChapter,
    backToChapters,
    openHadith,
    closeHadith,
    sectionOptions,
    visibleHadiths,
    loadEdition,
    openBook,
    searchBook,
    preferredLanguage,
    selectLanguage,
    isOfflineDownloaded,
    savingOffline,
    offlineError,
    downloadForOffline,
    markOfflineDownloaded,
    availableLanguages: selectedBook ? getBookLanguages(selectedBook) : undefined,
    retry,
  };
}

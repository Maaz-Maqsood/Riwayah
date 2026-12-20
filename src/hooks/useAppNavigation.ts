import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import type {
  HadithBook,
  HadithEdition,
  HadithRecord,
  SavedHadith,
  Tab,
} from '../types';
import { getBackAction } from '../utils/getBackAction';

export function useAppNavigation({
  openBook,
  searchBook,
  loadEdition,
  closeHadith,
  backToChapters,
  selectedHadith,
  selectedSection,
  search,
  onBeforeBack,
}: {
  openBook: (book: HadithBook) => void;
  searchBook: (book: HadithBook, query: string) => void;
  loadEdition: (
    book: HadithBook,
    edition: HadithEdition,
    initialSearch?: string,
  ) => Promise<void>;
  closeHadith: () => void;
  backToChapters: () => void;
  selectedHadith: HadithRecord | null;
  selectedSection: string | null;
  search: string;
  onBeforeBack?: () => boolean;
}) {
  const [tab, setTab] = useState<Tab>('library');
  const [selectedDownloadBookId, setSelectedDownloadBookId] = useState<
    string | null
  >(null);
  const [readerReturnTab, setReaderReturnTab] = useState<
    'library' | 'saved' | 'downloads'
  >('library');
  const [readerOpenedWithSearch, setReaderOpenedWithSearch] = useState(false);
  const backHandlerRef = useRef<() => boolean>(() => false);
  const changeTab = useCallback((nextTab: Tab) => {
    if (nextTab !== 'downloads') setSelectedDownloadBookId(null);
    setTab(nextTab);
  }, []);

  const openCollection = useCallback(
    (book: HadithBook) => {
      setReaderReturnTab('library');
      setReaderOpenedWithSearch(false);
      openBook(book);
      setTab('reader');
    },
    [openBook],
  );
  const openOfflineEdition = useCallback(
    (book: HadithBook, edition: HadithEdition) => {
      setReaderReturnTab('downloads');
      setReaderOpenedWithSearch(false);
      void loadEdition(book, edition);
      setTab('reader');
    },
    [loadEdition],
  );
  const openDownloadBook = useCallback((bookId: string) => {
    setSelectedDownloadBookId(bookId);
  }, []);
  const openHadithSearch = useCallback(
    (book: HadithBook, query: string) => {
      setReaderReturnTab('library');
      setReaderOpenedWithSearch(true);
      searchBook(book, query);
      setTab('reader');
    },
    [searchBook],
  );
  const openSavedHadith = useCallback(
    (item: SavedHadith) => {
      setReaderReturnTab('saved');
      setReaderOpenedWithSearch(true);
      void loadEdition(
        item.book,
        item.edition,
        String(item.hadith.hadithnumber),
      );
      setTab('reader');
    },
    [loadEdition],
  );
  const handleBack = useCallback(() => {
    if (tab === 'saved' && onBeforeBack?.()) return true;

    const action = getBackAction({
      tab,
      selectedDownloadBookId,
      hasSelectedHadith: selectedHadith !== null,
      selectedSection,
      search,
      readerOpenedWithSearch,
    });

    switch (action) {
      case 'close-hadith':
        closeHadith();
        return true;
      case 'back-to-chapters':
        backToChapters();
        return true;
      case 'return-to-reader-origin':
        setTab(readerReturnTab);
        return true;
      case 'return-to-library':
        setSelectedDownloadBookId(null);
        setTab('library');
        return true;
      case 'back-to-download-list':
        setSelectedDownloadBookId(null);
        return true;
      case 'exit':
        if (tab !== 'library') {
          setSelectedDownloadBookId(null);
          setTab('library');
          return true;
        }
        return false;
    }
  }, [
    backToChapters,
    closeHadith,
    onBeforeBack,
    readerOpenedWithSearch,
    readerReturnTab,
    search,
    selectedDownloadBookId,
    selectedHadith,
    selectedSection,
    tab,
  ]);

  useEffect(() => {
    backHandlerRef.current = handleBack;
  }, [handleBack]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => backHandlerRef.current(),
    );
    return () => subscription.remove();
  }, []);

  return {
    tab,
    setTab: changeTab,
    selectedDownloadBookId,
    openCollection,
    openOfflineEdition,
    openDownloadBook,
    openHadithSearch,
    openSavedHadith,
    handleBack,
  };
}

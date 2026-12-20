import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchBooks } from '../services/fetchBooks';
import { getOfflineBooks } from '../services/offlineEditionStorage';
import type { HadithBook } from '../types';
import { filterBooks } from '../utils/filterBooks';

export function useBookCatalog() {
  const [books, setBooks] = useState<HadithBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usingOfflineCatalog, setUsingOfflineCatalog] = useState(false);
  const [search, setSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadCatalog = async () => {
      let offlineBooks: HadithBook[] = [];
      let offlineError = '';

      try {
        offlineBooks = await getOfflineBooks();
      } catch (cause) {
        offlineError =
          cause instanceof Error
            ? cause.message
            : 'Could not read the offline library.';
      }

      try {
        const result = await fetchBooks();
        if (active) {
          setBooks(result);
          setUsingOfflineCatalog(false);
        }
      } catch (cause) {
        if (active) {
          if (offlineBooks.length > 0) {
            setBooks(offlineBooks);
            setUsingOfflineCatalog(true);
          } else {
            const catalogError =
              cause instanceof Error
                ? cause.message
                : 'Could not load the library.';
            setError(
              offlineError
                ? `${catalogError} Offline library error: ${offlineError}`
                : catalogError,
            );
            setUsingOfflineCatalog(false);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCatalog();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const visibleBooks = useMemo(
    () => filterBooks(books, search),
    [books, search],
  );
  const retry = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((key) => key + 1);
  }, []);

  return {
    books,
    visibleBooks,
    loading,
    error,
    usingOfflineCatalog,
    search,
    setSearch,
    retry,
  };
}

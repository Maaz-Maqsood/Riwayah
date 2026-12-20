import { useCallback, useEffect, useState } from 'react';
import { fetchEdition } from '../services/fetchEdition';
import {
  getOfflineEditions,
  saveOfflineEdition,
} from '../services/offlineEditionStorage';
import type {
  HadithBook,
  HadithEdition,
  OfflineEditionSummary,
} from '../types';

export function useOfflineEditions(
  onDownloaded: (book: HadithBook, edition: HadithEdition) => void,
) {
  const [downloadedEditions, setDownloadedEditions] = useState<
    OfflineEditionSummary[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<{
    key: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const loadOfflineEditions = async () => {
      try {
        const editions = await getOfflineEditions();
        if (active) setDownloadedEditions(editions);
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Could not load downloaded editions.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadOfflineEditions();
    return () => {
      active = false;
    };
  }, []);

  const downloadEdition = useCallback(
    async (book: HadithBook, edition: HadithEdition) => {
      const key = `${book.id}:${edition.name}`;
      setDownloadingKey(key);
      setDownloadError(null);
      try {
        const data = await fetchEdition(edition);
        await saveOfflineEdition(book, edition, data);
        setDownloadedEditions((current) => [
          ...current.filter((item) => item.key !== key),
          {
            key,
            book: { id: book.id, name: book.name, editions: [edition] },
            edition,
            downloadedAt: Date.now(),
          },
        ]);
        onDownloaded(book, edition);
      } catch (cause) {
        setDownloadError({
          key,
          message:
            cause instanceof Error
              ? cause.message
              : 'Could not download this edition.',
        });
      } finally {
        setDownloadingKey(null);
      }
    },
    [onDownloaded],
  );

  return {
    downloadedEditions,
    loading,
    error,
    downloadingKey,
    downloadError,
    downloadEdition,
  };
}

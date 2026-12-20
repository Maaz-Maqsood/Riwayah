import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createSavedHadithFolder,
  deleteSavedHadithFolder,
  deleteSavedHadith,
  getSavedHadiths,
  getSavedHadithFolders,
  getSavedHadithFolderMemberships,
  saveSavedHadithInFolders,
  setSavedHadithFolderMembership,
} from '../services/offlineEditionStorage';
import type {
  HadithBook,
  HadithEdition,
  HadithRecord,
  SavedHadith,
  SavedHadithFolder,
} from '../types';

export function useSavedHadiths(
  book: HadithBook | null,
  edition: HadithEdition | null,
) {
  const [savedHadiths, setSavedHadiths] = useState<SavedHadith[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [folders, setFolders] = useState<SavedHadithFolder[]>([]);
  const [folderIdsByHadith, setFolderIdsByHadith] = useState<
    Record<string, string[]>
  >({});
  const savedHadithsRef = useRef<SavedHadith[]>([]);
  const folderIdsByHadithRef = useRef<Record<string, string[]>>({});
  const isLoadedRef = useRef(false);
  const mutationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const readSavedData = useCallback(async () => {
    const items = await getSavedHadiths();
    const [savedFolders, memberships] = await Promise.all([
      getSavedHadithFolders(),
      getSavedHadithFolderMemberships(),
    ]);
    return { items, savedFolders, memberships };
  }, []);

  const applySavedData = useCallback(
    ({
      items,
      savedFolders,
      memberships,
    }: Awaited<ReturnType<typeof readSavedData>>) => {
      savedHadithsRef.current = items;
      folderIdsByHadithRef.current = memberships;
      setSavedHadiths(items);
      setFolders(savedFolders);
      setFolderIdsByHadith(memberships);
      isLoadedRef.current = true;
      setReady(true);
    },
    [],
  );

  useEffect(() => {
    let active = true;
    readSavedData()
      .then((data) => {
        if (!active) return;
        applySavedData(data);
        setError('');
      })
      .catch((cause: unknown) => {
        if (active) setError(formatStorageError(cause, 'load'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applySavedData, readSavedData]);

  const retry = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      applySavedData(await readSavedData());
    } catch (cause) {
      setError(formatStorageError(cause, 'load'));
    } finally {
      setLoading(false);
    }
  }, [applySavedData, readSavedData]);

  const createFolder = useCallback(async (name: string) => {
    try {
      const folder = await createSavedHadithFolder(name);
      setFolders((current) =>
        [...current, folder].sort(
          (left, right) => left.createdAt - right.createdAt,
        ),
      );
      return folder;
    } catch (cause) {
      const message = formatFolderError(cause);
      throw new Error(message);
    }
  }, []);

  const deleteFolder = useCallback(async (folderId: string) => {
    try {
      const removedKeys = new Set(await deleteSavedHadithFolder(folderId));
      const nextSaved = savedHadithsRef.current.filter(
        (item) => !removedKeys.has(item.key),
      );
      savedHadithsRef.current = nextSaved;
      setSavedHadiths(nextSaved);
      setFolders((current) => current.filter((folder) => folder.id !== folderId));
      const next = Object.fromEntries(
        Object.entries(folderIdsByHadithRef.current).flatMap(
          ([hadithKey, folderIds]) => {
            if (removedKeys.has(hadithKey)) return [];
            const remaining = folderIds.filter((id) => id !== folderId);
            return remaining.length ? [[hadithKey, remaining]] : [];
          },
        ),
      );
      folderIdsByHadithRef.current = next;
      setFolderIdsByHadith(next);
      return [...removedKeys];
    } catch (cause) {
      const message = formatFolderError(cause);
      throw new Error(message);
    }
  }, []);

  const toggleFolderMembership = useCallback(
    async (hadithKey: string, folderId: string) => {
      try {
        const isAssigned =
          folderIdsByHadithRef.current[hadithKey]?.includes(folderId) ?? false;
        const currentIds = folderIdsByHadithRef.current[hadithKey] ?? [];
        if (isAssigned && currentIds.length === 1) {
          throw new Error('Keep each saved hadith in at least one folder.');
        }
        await setSavedHadithFolderMembership(
          hadithKey,
          folderId,
          !isAssigned,
        );
        const nextIds = isAssigned
          ? currentIds.filter((id) => id !== folderId)
          : [...currentIds, folderId];
        const next = { ...folderIdsByHadithRef.current };
        if (nextIds.length) next[hadithKey] = nextIds;
        else delete next[hadithKey];
        folderIdsByHadithRef.current = next;
        setFolderIdsByHadith(next);
      } catch (cause) {
        const message = formatFolderError(cause);
        throw new Error(message);
      }
    },
    [],
  );

  const saveHadithInFolders = useCallback(
    async (item: SavedHadith, folderIds: string[]) => {
      if (!isLoadedRef.current) {
        throw new Error('Saved hadiths are still loading. Try again shortly.');
      }
      try {
        await saveSavedHadithInFolders(item, folderIds);
        const nextSaved = [
          item,
          ...savedHadithsRef.current.filter(
            (saved) => saved.key !== item.key,
          ),
        ];
        savedHadithsRef.current = nextSaved;
        setSavedHadiths(nextSaved);
        const nextFolderIds = {
          ...folderIdsByHadithRef.current,
          [item.key]: [...new Set(folderIds)],
        };
        folderIdsByHadithRef.current = nextFolderIds;
        setFolderIdsByHadith(nextFolderIds);
        setError('');
      } catch (cause) {
        const message = formatStorageError(cause, 'update');
        throw new Error(message);
      }
    },
    [],
  );

  const toggleSaved = useCallback(
    (hadith: HadithRecord) => {
      if (!book || !edition) return;
      const key = `${book.id}:${edition.name}:${hadith.hadithnumber}`;

      const operation = mutationQueueRef.current.then(async () => {
        if (!isLoadedRef.current) return;
        const currentlySaved = savedHadithsRef.current.some(
          (saved) => saved.key === key,
        );
        if (!currentlySaved) return;

        try {
          await deleteSavedHadith(key);
          const nextFolderIds = { ...folderIdsByHadithRef.current };
          delete nextFolderIds[key];
          folderIdsByHadithRef.current = nextFolderIds;
          setFolderIdsByHadith(nextFolderIds);
          const next = savedHadithsRef.current.filter(
            (saved) => saved.key !== key,
          );
          savedHadithsRef.current = next;
          setSavedHadiths(next);
          setError('');
        } catch (cause) {
          setError(formatStorageError(cause, 'update'));
        }
      });
      mutationQueueRef.current = operation;
    },
    [book, edition],
  );

  const isSaved = useCallback(
    (hadith: HadithRecord) =>
      book !== null &&
      edition !== null &&
      savedHadiths.some(
        (item) =>
          item.key ===
          `${book.id}:${edition.name}:${hadith.hadithnumber}`,
      ),
    [book, edition, savedHadiths],
  );

  return {
    savedHadiths,
    folders,
    folderIdsByHadith,
    loading,
    ready,
    error,
    retry,
    toggleSaved,
    saveHadithInFolders,
    isSaved,
    createFolder,
    deleteFolder,
    toggleFolderMembership,
  };
}

function formatStorageError(cause: unknown, action: 'load' | 'update') {
  const actionText = action === 'load' ? 'load' : 'update';
  return cause instanceof Error
    ? `Could not ${actionText} saved hadiths: ${cause.message}`
    : `Could not ${actionText} saved hadiths on this device.`;
}

function formatFolderError(cause: unknown) {
  return cause instanceof Error
    ? `Could not update saved hadith folders: ${cause.message}`
    : 'Could not update saved hadith folders on this device.';
}

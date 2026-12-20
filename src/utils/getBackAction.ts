import type { Tab } from '../types';

export type BackAction =
  | 'exit'
  | 'return-to-library'
  | 'return-to-reader-origin'
  | 'back-to-download-list'
  | 'back-to-chapters'
  | 'close-hadith';

export function getBackAction({
  tab,
  selectedDownloadBookId,
  hasSelectedHadith,
  selectedSection,
  search,
  readerOpenedWithSearch,
}: {
  tab: Tab;
  selectedDownloadBookId: string | null;
  hasSelectedHadith: boolean;
  selectedSection: string | null;
  search: string;
  readerOpenedWithSearch: boolean;
}): BackAction {
  if (tab === 'saved') return 'return-to-library';
  if (tab === 'downloads') {
    return selectedDownloadBookId
      ? 'back-to-download-list'
      : 'return-to-library';
  }
  if (tab !== 'reader') return 'exit';
  if (hasSelectedHadith) return 'close-hadith';
  if (selectedSection !== null) return 'back-to-chapters';
  if (search.trim() && !readerOpenedWithSearch) return 'back-to-chapters';
  return 'return-to-reader-origin';
}

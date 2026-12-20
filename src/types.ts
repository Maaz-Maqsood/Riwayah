export type Tab = 'library' | 'reader' | 'saved' | 'downloads' | 'about';
export type PreferredLanguage =
  | 'english'
  | 'arabic'
  | 'urdu'
  | 'roman-urdu'
  | 'hindi';

export type Chapter = {
  id: string;
  name: string;
  count: number;
  first?: number;
  last?: number;
};

export type HadithEdition = {
  name: string;
  book: string;
  author: string;
  language: string;
  direction: 'rtl' | 'ltr';
  link: string;
  linkmin?: string;
};

export type HadithBook = {
  id: string;
  name: string;
  editions: HadithEdition[];
};

export type OfflineEditionSummary = {
  key: string;
  book: HadithBook;
  edition: HadithEdition;
  downloadedAt: number;
};

export type HadithRecord = {
  hadithnumber: number;
  arabicnumber?: number;
  text: string;
  grades?: { name: string; grade: string }[];
  reference?: { book?: number; hadith?: number };
};

export type HadithEditionData = {
  metadata: {
    name: string;
    sections?: Record<string, string>;
    section_details?: Record<
      string,
      { hadithnumber_first?: number; hadithnumber_last?: number }
    >;
  };
  hadiths: HadithRecord[];
};

export type UniversalHadithResult = {
  book: HadithBook;
  edition: HadithEdition;
  hadith: HadithRecord;
};

export type SavedHadith = {
  key: string;
  book: HadithBook;
  edition: HadithEdition;
  hadith: HadithRecord;
};

export type SavedHadithFolder = {
  id: string;
  name: string;
  createdAt: number;
};

export type SavedHadithFolderBackup = SavedHadithFolder & {
  hadithKeys: string[];
};

export type HijriDateValue = {
  day: number;
  month: number;
  monthName: string;
  year: number;
};

export type AppSettingBackup = {
  key: string;
  value: string;
};

export type RiwayahBackup = {
  format: 'riwayah-backup';
  version: 1;
  createdAt: string;
  appSettings: AppSettingBackup[];
  savedHadiths: {
    savedAt: number;
    item: SavedHadith;
  }[];
  savedHadithFolders?: SavedHadithFolderBackup[];
};

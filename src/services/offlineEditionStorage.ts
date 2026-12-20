import * as SQLite from 'expo-sqlite';
import type {
  HadithBook,
  HadithEdition,
  HadithEditionData,
  HadithRecord,
  HijriDateValue,
  OfflineEditionSummary,
  AppSettingBackup,
  RiwayahBackup,
  SavedHadith,
  SavedHadithFolder,
} from '../types';
import { isObject } from './isObject';
import { isHijriDateValue } from '../utils/hijriCalendar';

type OfflineEditionRow = {
  data_json: string;
};

type OfflineBookRow = {
  book_id: string;
  book_name: string;
  edition_json: string;
  downloaded_at: number;
};

type PreferenceRow = {
  value: string;
};

type SavedHadithRow = {
  hadith_key: string;
  data_json: string;
};

type BackupSavedHadithRow = SavedHadithRow & {
  saved_at: number;
};

type BackupSettingRow = AppSettingBackup;

type SavedHadithFolderRow = {
  id: string;
  name: string;
  created_at: number;
};

type SavedHadithFolderItemRow = {
  folder_id: string;
  hadith_key: string;
};

type HijriDateCacheRow = {
  gregorian_date: string;
  hijri_date_json: string;
};

let databasePromise: ReturnType<typeof SQLite.openDatabaseAsync> | undefined;

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('riwayah.db').then(
      async (database) => {
        await database.execAsync(`
          CREATE TABLE IF NOT EXISTS offline_editions (
            edition_key TEXT PRIMARY KEY NOT NULL,
            book_id TEXT NOT NULL,
            book_name TEXT NOT NULL,
            edition_json TEXT NOT NULL,
            data_json TEXT NOT NULL,
            downloaded_at INTEGER NOT NULL
          );
          CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY NOT NULL,
            value TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS saved_hadiths (
            hadith_key TEXT PRIMARY KEY NOT NULL,
            data_json TEXT NOT NULL,
            saved_at INTEGER NOT NULL
          );
          CREATE TABLE IF NOT EXISTS saved_hadith_folders (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            created_at INTEGER NOT NULL
          );
          CREATE TABLE IF NOT EXISTS saved_hadith_folder_items (
            folder_id TEXT NOT NULL,
            hadith_key TEXT NOT NULL,
            PRIMARY KEY (folder_id, hadith_key)
          );
          CREATE TABLE IF NOT EXISTS hijri_date_cache (
            cache_id INTEGER PRIMARY KEY NOT NULL CHECK (cache_id = 1),
            gregorian_date TEXT NOT NULL,
            hijri_date_json TEXT NOT NULL
          );
        `);
        return database;
      },
    );
  }

  try {
    return await databasePromise;
  } catch (cause) {
    databasePromise = undefined;
    throw cause;
  }
}

export async function saveOfflineEdition(
  book: HadithBook,
  edition: HadithEdition,
  data: HadithEditionData,
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO offline_editions
      (edition_key, book_id, book_name, edition_json, data_json, downloaded_at)
      VALUES (?, ?, ?, ?, ?, ?)`,
    `${book.id}:${edition.name}`,
    book.id,
    book.name,
    JSON.stringify(edition),
    JSON.stringify(data),
    Date.now(),
  );
}

export async function getSavedThemePreference(): Promise<boolean | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<PreferenceRow>(
    'SELECT value FROM app_settings WHERE key = ?',
    'theme',
  );
  if (!row) return null;
  if (row.value === 'dark') return true;
  if (row.value === 'light') return false;
  throw new Error('The saved theme preference is invalid.');
}

export async function getAppSetting(key: string): Promise<string | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<PreferenceRow>(
    'SELECT value FROM app_settings WHERE key = ?',
    key,
  );
  return row?.value ?? null;
}

export async function saveAppSetting(
  key: string,
  value: string,
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
    key,
    value,
  );
}

export async function getCachedHijriDate(): Promise<{
  gregorianDate: string;
  hijriDate: HijriDateValue;
} | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<HijriDateCacheRow>(
    'SELECT gregorian_date, hijri_date_json FROM hijri_date_cache WHERE cache_id = 1',
  );
  if (!row) return null;

  let hijriDate: unknown;
  try {
    hijriDate = JSON.parse(row.hijri_date_json);
  } catch {
    throw new Error('The cached Hijri date is damaged.');
  }
  if (!isHijriDateValue(hijriDate)) {
    throw new Error('The cached Hijri date is invalid.');
  }
  return { gregorianDate: row.gregorian_date, hijriDate };
}

export async function saveCachedHijriDate(
  gregorianDate: string,
  hijriDate: HijriDateValue,
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO hijri_date_cache
      (cache_id, gregorian_date, hijri_date_json) VALUES (1, ?, ?)`,
    gregorianDate,
    JSON.stringify(hijriDate),
  );
}

export async function createRiwayahBackupData(): Promise<RiwayahBackup> {
  const database = await getDatabase();
  const [settings, savedRows, folderRows, folderItemRows] = await Promise.all([
    database.getAllAsync<BackupSettingRow>(
      'SELECT key, value FROM app_settings ORDER BY key',
    ),
    database.getAllAsync<BackupSavedHadithRow>(
      'SELECT hadith_key, data_json, saved_at FROM saved_hadiths ORDER BY saved_at DESC',
    ),
    database.getAllAsync<SavedHadithFolderRow>(
      'SELECT id, name, created_at FROM saved_hadith_folders ORDER BY created_at',
    ),
    database.getAllAsync<SavedHadithFolderItemRow>(
      'SELECT folder_id, hadith_key FROM saved_hadith_folder_items',
    ),
  ]);

  const savedHadiths = savedRows.map((row) => {
    const item = parseSavedHadith(row.data_json);
    if (item.key !== row.hadith_key) {
      throw new Error('A saved hadith has an invalid storage key.');
    }
    return { item, savedAt: row.saved_at };
  });
  const savedHadithFolders = folderRows.map((row) => ({
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    hadithKeys: folderItemRows
      .filter((item) => item.folder_id === row.id)
      .map((item) => item.hadith_key),
  }));

  return {
    format: 'riwayah-backup',
    version: 1,
    createdAt: new Date().toISOString(),
    appSettings: settings,
    savedHadiths,
    savedHadithFolders,
  };
}

export async function restoreRiwayahBackupData(
  input: unknown,
): Promise<RiwayahBackup> {
  const backup = parseRiwayahBackup(input);
  const database = await getDatabase();

  await database.withExclusiveTransactionAsync(async (transaction) => {
    for (const setting of backup.appSettings) {
      await transaction.runAsync(
        'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
        setting.key,
        setting.value,
      );
    }

    for (const { item, savedAt } of backup.savedHadiths) {
      await transaction.runAsync(
        `INSERT OR REPLACE INTO saved_hadiths
          (hadith_key, data_json, saved_at) VALUES (?, ?, ?)`,
        item.key,
        JSON.stringify(item),
        savedAt,
      );
    }

    for (const folder of backup.savedHadithFolders ?? []) {
      await transaction.runAsync(
        'INSERT OR IGNORE INTO saved_hadith_folders (id, name, created_at) VALUES (?, ?, ?)',
        folder.id,
        folder.name,
        folder.createdAt,
      );
      for (const hadithKey of folder.hadithKeys) {
        await transaction.runAsync(
          `INSERT OR IGNORE INTO saved_hadith_folder_items (folder_id, hadith_key)
            SELECT id, ? FROM saved_hadith_folders
            WHERE id = ? AND EXISTS (
              SELECT 1 FROM saved_hadiths WHERE hadith_key = ?
            )`,
          hadithKey,
          folder.id,
          hadithKey,
        );
      }
    }
  });

  return backup;
}

export async function getSavedHadiths(): Promise<SavedHadith[]> {
  const database = await getDatabase();
  await moveUnfiledSavedHadithsToUnsorted(database);
  const rows = await database.getAllAsync<SavedHadithRow>(
    'SELECT hadith_key, data_json FROM saved_hadiths ORDER BY saved_at DESC',
  );
  return rows.map((row) => {
    const saved = parseSavedHadith(row.data_json);
    if (saved.key !== row.hadith_key) {
      throw new Error('A saved hadith has an invalid storage key.');
    }
    return saved;
  });
}

async function moveUnfiledSavedHadithsToUnsorted(
  database: SQLite.SQLiteDatabase,
): Promise<void> {
  await database.withExclusiveTransactionAsync(async (transaction) => {
    const unfiled = await transaction.getFirstAsync<{ hadith_key: string }>(
      `SELECT saved.hadith_key
        FROM saved_hadiths AS saved
        WHERE NOT EXISTS (
          SELECT 1 FROM saved_hadith_folder_items AS membership
          WHERE membership.hadith_key = saved.hadith_key
        )
        LIMIT 1`,
    );
    if (!unfiled) return;

    let folder = await transaction.getFirstAsync<{ id: string }>(
      'SELECT id FROM saved_hadith_folders WHERE name = ? COLLATE NOCASE LIMIT 1',
      'Unsorted',
    );
    if (!folder) {
      const createdAt = Date.now();
      const id = `folder_${createdAt.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      await transaction.runAsync(
        'INSERT INTO saved_hadith_folders (id, name, created_at) VALUES (?, ?, ?)',
        id,
        'Unsorted',
        createdAt,
      );
      folder = { id };
    }

    await transaction.runAsync(
      `INSERT OR IGNORE INTO saved_hadith_folder_items (folder_id, hadith_key)
        SELECT ?, saved.hadith_key
        FROM saved_hadiths AS saved
        WHERE NOT EXISTS (
          SELECT 1 FROM saved_hadith_folder_items AS membership
          WHERE membership.hadith_key = saved.hadith_key
        )`,
      folder.id,
    );
  });
}

export async function saveSavedHadithInFolders(
  item: SavedHadith,
  folderIds: string[],
): Promise<void> {
  const uniqueFolderIds = [...new Set(folderIds)];
  if (uniqueFolderIds.length === 0) {
    throw new Error('Choose at least one folder for this hadith.');
  }
  const database = await getDatabase();
  await database.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.runAsync(
      `INSERT OR REPLACE INTO saved_hadiths (hadith_key, data_json, saved_at)
        VALUES (?, ?, ?)`,
      item.key,
      JSON.stringify(item),
      Date.now(),
    );
    for (const folderId of uniqueFolderIds) {
      const folder = await transaction.getFirstAsync<{ id: string }>(
        'SELECT id FROM saved_hadith_folders WHERE id = ?',
        folderId,
      );
      if (!folder) {
        throw new Error('A selected folder is no longer available.');
      }
      await transaction.runAsync(
        'INSERT OR IGNORE INTO saved_hadith_folder_items (folder_id, hadith_key) VALUES (?, ?)',
        folderId,
        item.key,
      );
    }
  });
}

export async function deleteSavedHadith(key: string): Promise<void> {
  const database = await getDatabase();
  await database.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.runAsync(
      'DELETE FROM saved_hadith_folder_items WHERE hadith_key = ?',
      key,
    );
    await transaction.runAsync(
      'DELETE FROM saved_hadiths WHERE hadith_key = ?',
      key,
    );
  });
}

export async function getSavedHadithFolders(): Promise<SavedHadithFolder[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<SavedHadithFolderRow>(
    'SELECT id, name, created_at FROM saved_hadith_folders ORDER BY created_at, name',
  );
  return rows.map(({ id, name, created_at }) => ({
    id,
    name,
    createdAt: created_at,
  }));
}

export async function getSavedHadithFolderMemberships(): Promise<
  Record<string, string[]>
> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<SavedHadithFolderItemRow>(
    'SELECT folder_id, hadith_key FROM saved_hadith_folder_items',
  );
  return rows.reduce<Record<string, string[]>>((memberships, row) => {
    const folderIds = memberships[row.hadith_key] ?? [];
    folderIds.push(row.folder_id);
    memberships[row.hadith_key] = folderIds;
    return memberships;
  }, {});
}

export async function createSavedHadithFolder(
  name: string,
): Promise<SavedHadithFolder> {
  const trimmedName = name.trim();
  if (!trimmedName || trimmedName.length > 40) {
    throw new Error('Folder names must be between 1 and 40 characters.');
  }
  const database = await getDatabase();
  const duplicate = await database.getFirstAsync<{ id: string }>(
    'SELECT id FROM saved_hadith_folders WHERE name = ? COLLATE NOCASE',
    trimmedName,
  );
  if (duplicate) throw new Error('A folder with that name already exists.');

  const folder: SavedHadithFolder = {
    id: `folder_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    name: trimmedName,
    createdAt: Date.now(),
  };
  await database.runAsync(
    'INSERT INTO saved_hadith_folders (id, name, created_at) VALUES (?, ?, ?)',
    folder.id,
    folder.name,
    folder.createdAt,
  );
  return folder;
}

export async function deleteSavedHadithFolder(id: string): Promise<string[]> {
  const database = await getDatabase();
  let removedHadithKeys: string[] = [];
  await database.withExclusiveTransactionAsync(async (transaction) => {
    const rows = await transaction.getAllAsync<{ hadith_key: string }>(
      `SELECT membership.hadith_key
        FROM saved_hadith_folder_items AS membership
        WHERE membership.folder_id = ?
          AND NOT EXISTS (
            SELECT 1 FROM saved_hadith_folder_items AS other
            WHERE other.hadith_key = membership.hadith_key
              AND other.folder_id != ?
          )`,
      id,
      id,
    );
    removedHadithKeys = rows.map((row) => row.hadith_key);
    await transaction.runAsync(
      `DELETE FROM saved_hadiths
        WHERE hadith_key IN (
          SELECT membership.hadith_key
          FROM saved_hadith_folder_items AS membership
          WHERE membership.folder_id = ?
        )
          AND NOT EXISTS (
            SELECT 1 FROM saved_hadith_folder_items AS other
            WHERE other.hadith_key = saved_hadiths.hadith_key
              AND other.folder_id != ?
          )`,
      id,
      id,
    );
    await transaction.runAsync(
      'DELETE FROM saved_hadith_folder_items WHERE folder_id = ?',
      id,
    );
    await transaction.runAsync(
      'DELETE FROM saved_hadith_folders WHERE id = ?',
      id,
    );
  });
  return removedHadithKeys;
}

export async function setSavedHadithFolderMembership(
  hadithKey: string,
  folderId: string,
  assigned: boolean,
): Promise<void> {
  const database = await getDatabase();
  await database.withExclusiveTransactionAsync(async (transaction) => {
    if (assigned) {
      const saved = await transaction.getFirstAsync<{ hadith_key: string }>(
        'SELECT hadith_key FROM saved_hadiths WHERE hadith_key = ?',
        hadithKey,
      );
      const folder = await transaction.getFirstAsync<{ id: string }>(
        'SELECT id FROM saved_hadith_folders WHERE id = ?',
        folderId,
      );
      if (!saved || !folder) {
        throw new Error('Save the hadith and choose an available folder first.');
      }
      await transaction.runAsync(
        'INSERT OR IGNORE INTO saved_hadith_folder_items (folder_id, hadith_key) VALUES (?, ?)',
        folderId,
        hadithKey,
      );
      return;
    }

    const membershipCount = await transaction.getFirstAsync<{
      count: number;
    }>(
      'SELECT COUNT(*) AS count FROM saved_hadith_folder_items WHERE hadith_key = ?',
      hadithKey,
    );
    if (!membershipCount || membershipCount.count <= 1) {
      throw new Error('Keep each saved hadith in at least one folder.');
    }
    await transaction.runAsync(
      'DELETE FROM saved_hadith_folder_items WHERE folder_id = ? AND hadith_key = ?',
      folderId,
      hadithKey,
    );
  });
}

export async function getOfflineEdition(
  bookId: string,
  editionName: string,
): Promise<HadithEditionData | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<OfflineEditionRow>(
    'SELECT data_json FROM offline_editions WHERE edition_key = ?',
    `${bookId}:${editionName}`,
  );

  if (!row) return null;

  const parsed: unknown = JSON.parse(row.data_json);
  if (!isHadithEditionData(parsed)) {
    throw new Error('The saved offline edition is damaged. Download it again.');
  }
  return parsed;
}

export async function getOfflineBooks(): Promise<HadithBook[]> {
  const editions = await getOfflineEditions();
  const books = new Map<string, HadithBook>();

  for (const { book: cachedBook, edition } of editions) {
    const book = books.get(cachedBook.id);
    if (book) {
      if (!book.editions.some((savedEdition) => savedEdition.name === edition.name)) {
        book.editions.push(edition);
      }
    } else {
      books.set(cachedBook.id, {
        id: cachedBook.id,
        name: cachedBook.name,
        editions: [edition],
      });
    }
  }

  return Array.from(books.values());
}

export async function getOfflineEditions(): Promise<OfflineEditionSummary[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<OfflineBookRow>(
    `SELECT book_id, book_name, edition_json, downloaded_at
      FROM offline_editions
      ORDER BY book_name, downloaded_at`,
  );
  return rows.map((row) => {
    const edition = parseEdition(row.edition_json);
    const book = {
      id: row.book_id,
      name: row.book_name,
      editions: [edition],
    };
    return {
      key: `${book.id}:${edition.name}`,
      book,
      edition,
      downloadedAt: row.downloaded_at,
    };
  });
}

function parseEdition(value: string): HadithEdition {
  const parsed: unknown = JSON.parse(value);
  if (!isHadithEdition(parsed)) {
    throw new Error('Saved offline edition details are damaged.');
  }

  return {
    name: parsed.name,
    book: parsed.book,
    author: parsed.author,
    language: parsed.language,
    direction: parsed.direction,
    link: parsed.link,
    ...(typeof parsed.linkmin === 'string' ? { linkmin: parsed.linkmin } : {}),
  };
}

function parseRiwayahBackup(value: unknown): RiwayahBackup {
  if (
    !isObject(value) ||
    value.format !== 'riwayah-backup' ||
    value.version !== 1 ||
    typeof value.createdAt !== 'string' ||
    !Array.isArray(value.savedHadiths)
  ) {
    throw new Error('This is not a supported Riwayah backup file.');
  }

  if (
    value.appSettings !== undefined &&
    !Array.isArray(value.appSettings)
  ) {
    throw new Error('The backup contains invalid app settings.');
  }
  const settingKeys = new Set<string>();
  const appSettings = (value.appSettings ?? []).map((setting) => {
    if (
      !isObject(setting) ||
      typeof setting.key !== 'string' ||
      setting.key.length === 0 ||
      setting.key.length > 100 ||
      !/^[a-zA-Z0-9_-]+$/.test(setting.key) ||
      typeof setting.value !== 'string' ||
      setting.value.length > 10000 ||
      settingKeys.has(setting.key)
    ) {
      throw new Error('The backup contains invalid app settings.');
    }
    settingKeys.add(setting.key);
    return { key: setting.key, value: setting.value };
  });

  const savedHadiths = value.savedHadiths.map((entry) => {
    if (
      !isObject(entry) ||
      typeof entry.savedAt !== 'number' ||
      !Number.isSafeInteger(entry.savedAt) ||
      !isSavedHadith(entry.item)
    ) {
      throw new Error('The backup contains an invalid saved hadith.');
    }
    const expectedKey = `${entry.item.book.id}:${entry.item.edition.name}:${entry.item.hadith.hadithnumber}`;
    if (entry.item.key !== expectedKey) {
      throw new Error('The backup contains an invalid saved hadith key.');
    }
    return {
      savedAt: entry.savedAt,
      item: entry.item,
    };
  });
  const savedHadithKeys = new Set(
    savedHadiths.map(({ item }) => item.key),
  );

  if (
    value.savedHadithFolders !== undefined &&
    !Array.isArray(value.savedHadithFolders)
  ) {
    throw new Error('The backup contains invalid saved hadith folders.');
  }
  const folderIds = new Set<string>();
  const savedHadithFolders = (value.savedHadithFolders ?? []).map((folder) => {
    if (
      !isObject(folder) ||
      typeof folder.id !== 'string' ||
      !/^folder_[a-z0-9_-]{1,100}$/i.test(folder.id) ||
      folderIds.has(folder.id) ||
      typeof folder.name !== 'string' ||
      folder.name.trim().length === 0 ||
      folder.name.length > 40 ||
      typeof folder.createdAt !== 'number' ||
      !Number.isSafeInteger(folder.createdAt) ||
      folder.createdAt <= 0 ||
      !Array.isArray(folder.hadithKeys)
    ) {
      throw new Error('The backup contains an invalid saved hadith folder.');
    }
    folderIds.add(folder.id);
    const hadithKeys: string[] = [];
    for (const key of folder.hadithKeys) {
      if (
        typeof key !== 'string' ||
        key.length === 0 ||
        key.length > 300 ||
        !savedHadithKeys.has(key)
      ) {
        throw new Error('A saved hadith folder contains an invalid item.');
      }
      hadithKeys.push(key);
    }
    if (new Set(hadithKeys).size !== hadithKeys.length) {
      throw new Error('A saved hadith folder contains duplicate items.');
    }
    return {
      id: folder.id,
      name: folder.name.trim(),
      createdAt: folder.createdAt,
      hadithKeys,
    };
  });

  return {
    format: 'riwayah-backup',
    version: 1,
    createdAt: value.createdAt,
    appSettings,
    savedHadiths,
    savedHadithFolders,
  };
}

function parseSavedHadith(value: string): SavedHadith {
  const parsed: unknown = JSON.parse(value);
  if (!isSavedHadith(parsed)) {
    throw new Error('A saved hadith is damaged. Remove it and save it again.');
  }

  return parsed;
}

function isSavedHadith(value: unknown): value is SavedHadith {
  return (
    isObject(value) &&
    typeof value.key === 'string' &&
    isHadithBook(value.book) &&
    isHadithEdition(value.edition) &&
    isHadithRecord(value.hadith)
  );
}

function isHadithBook(value: unknown): value is HadithBook {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.editions) &&
    value.editions.every(isHadithEdition)
  );
}

function isHadithEdition(value: unknown): value is HadithEdition {
  return (
    isObject(value) &&
    typeof value.name === 'string' &&
    typeof value.book === 'string' &&
    typeof value.author === 'string' &&
    typeof value.language === 'string' &&
    (value.direction === 'ltr' || value.direction === 'rtl') &&
    typeof value.link === 'string' &&
    (value.linkmin === undefined || typeof value.linkmin === 'string')
  );
}

function isHadithEditionData(value: unknown): value is HadithEditionData {
  if (
    !isObject(value) ||
    !isObject(value.metadata) ||
    typeof value.metadata.name !== 'string' ||
    !Array.isArray(value.hadiths) ||
    !value.hadiths.every(isHadithRecord)
  ) {
    return false;
  }

  const sections = value.metadata.sections;
  if (
    sections !== undefined &&
    (!isObject(sections) ||
      !Object.values(sections).every((section) => typeof section === 'string'))
  ) {
    return false;
  }

  const details = value.metadata.section_details;
  if (details !== undefined) {
    if (!isObject(details)) return false;
    for (const detail of Object.values(details)) {
      if (!isObject(detail)) return false;
      if (
        (detail.hadithnumber_first !== undefined &&
          typeof detail.hadithnumber_first !== 'number') ||
        (detail.hadithnumber_last !== undefined &&
          typeof detail.hadithnumber_last !== 'number')
      ) {
        return false;
      }
    }
  }

  return true;
}

function isHadithRecord(value: unknown): value is HadithRecord {
  return (
    isObject(value) &&
    typeof value.hadithnumber === 'number' &&
    typeof value.text === 'string'
  );
}

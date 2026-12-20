import { useCallback, useMemo, useState } from 'react';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import {
  Platform,
  StatusBar as NativeStatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { BottomNavigation } from './components/BottomNavigation';
import { AboutPanel } from './components/AboutPanel';
import { SavedHadithFolderManager } from './components/SavedHadithFolderManager';
import { ScreenTransition } from './components/ScreenTransition';
import { TopBar } from './components/TopBar';
import { useAppNavigation } from './hooks/useAppNavigation';
import { useBookCatalog } from './hooks/useBookCatalog';
import { useHadithReader } from './hooks/useHadithReader';
import { useHijriDate } from './hooks/useHijriDate';
import { useSavedHadiths } from './hooks/useSavedHadiths';
import { useUniversalHadithSearch } from './hooks/useUniversalHadithSearch';
import { LibraryScreen } from './screens/LibraryScreen';
import { DownloadsScreen } from './screens/DownloadsScreen';
import { ReaderScreen } from './screens/ReaderScreen';
import { SavedScreen } from './screens/SavedScreen';
import { useTheme, type ThemeColors } from './theme';
import type { HadithRecord, SavedHadith } from './types';

export function AppShell() {
  const { colors, dark, hijriDateOffset } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [folderManager, setFolderManager] = useState<{
    visible: boolean;
    hadith: SavedHadith | null;
    mode: 'manage' | 'organize' | 'save';
  }>({ visible: false, hadith: null, mode: 'manage' });
  const [openedSavedFolderId, setOpenedSavedFolderId] = useState<string | null>(
    null,
  );
  const openFolderManager = useCallback((hadith?: SavedHadith) => {
    setFolderManager({
      visible: true,
      hadith: hadith ?? null,
      mode: hadith ? 'organize' : 'manage',
    });
  }, []);
  const closeSavedFolderBeforeBack = useCallback(() => {
    if (openedSavedFolderId === null) return false;
    setOpenedSavedFolderId(null);
    return true;
  }, [openedSavedFolderId]);
  const hijriDate = useHijriDate(hijriDateOffset);
  const catalog = useBookCatalog();
  const reader = useHadithReader();
  const universalSearch = useUniversalHadithSearch(
    catalog.books,
    reader.preferredLanguage,
  );
  const saved = useSavedHadiths(reader.selectedBook, reader.selectedEdition);
  const isHadithSaved = saved.isSaved;
  const toggleSavedHadith = saved.toggleSaved;
  const handleToggleSavedHadith = useCallback(
    (hadith: HadithRecord) => {
      if (isHadithSaved(hadith)) {
        toggleSavedHadith(hadith);
        return;
      }
      if (!reader.selectedBook || !reader.selectedEdition) return;

      const book = reader.selectedBook;
      const edition = reader.selectedEdition;
      const item: SavedHadith = {
        key: `${book.id}:${edition.name}:${hadith.hadithnumber}`,
        book,
        edition,
        hadith,
      };
      setFolderManager({ visible: true, hadith: item, mode: 'save' });
    },
    [
      reader.selectedBook,
      reader.selectedEdition,
      isHadithSaved,
      toggleSavedHadith,
    ],
  );
  const refreshSavedHadiths = saved.retry;
  const onBackupRestored = useCallback(async () => {
    await refreshSavedHadiths();
  }, [refreshSavedHadiths]);
  const navigation = useAppNavigation({
    openBook: reader.openBook,
    searchBook: reader.searchBook,
    loadEdition: reader.loadEdition,
    closeHadith: reader.closeHadith,
    backToChapters: reader.backToChapters,
    selectedHadith: reader.selectedHadith,
    selectedSection: reader.selectedSection,
    search: reader.search,
    onBeforeBack: closeSavedFolderBeforeBack,
  });

  return (
    <View style={styles.screen}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {Platform.OS === 'android' && (
        <NavigationBar style={dark ? 'dark' : 'light'} />
      )}
      <TopBar
        language={reader.preferredLanguage}
        availableLanguages={reader.availableLanguages}
        onSelectLanguage={reader.selectLanguage}
        showBack={navigation.tab !== 'library'}
        onBack={navigation.handleBack}
        onBackupRestored={onBackupRestored}
      />

      {navigation.tab === 'library' && (
        <ScreenTransition transitionKey="library">
          <LibraryScreen
            books={catalog.books}
            visibleBooks={catalog.visibleBooks}
            loading={catalog.loading}
            error={catalog.error}
            usingOfflineCatalog={catalog.usingOfflineCatalog}
            search={catalog.search}
            onChangeSearch={catalog.setSearch}
            onRetry={catalog.retry}
            onOpenBook={navigation.openCollection}
            universalSearch={universalSearch}
            onSearchUniversalHadith={universalSearch.search}
            onClearUniversalSearch={universalSearch.clear}
            hijriDate={hijriDate.date}
            hijriDateLoading={hijriDate.loading}
            hijriDateError={hijriDate.error}
            onRetryHijriDate={hijriDate.retry}
          />
        </ScreenTransition>
      )}

      {navigation.tab === 'reader' && (
        <ScreenTransition
          transitionKey={`reader:${
            reader.selectedHadith
              ? `hadith-${reader.selectedHadith.hadithnumber}`
              : reader.selectedSection ?? (reader.search.trim() ? 'search' : 'chapters')
          }`}
        >
          <ReaderScreen
            book={reader.selectedBook}
            edition={reader.selectedEdition}
            data={reader.editionData}
            loading={reader.loading}
            error={reader.error}
            search={reader.search}
            selectedSection={reader.selectedSection}
            chapters={reader.sectionOptions}
            hadiths={reader.visibleHadiths}
            selectedHadith={reader.selectedHadith}
            isOfflineDownloaded={reader.isOfflineDownloaded}
            savingOffline={reader.savingOffline}
            offlineError={reader.offlineError}
            savedHadithsLoading={saved.loading}
            savedHadithsReady={saved.ready}
            savedHadithsError={saved.error}
            onRetrySavedHadiths={saved.retry}
            onSelectChapter={reader.selectChapter}
            onChangeSearch={reader.setSearch}
            onRetry={reader.retry}
            onOpenHadith={reader.openHadith}
            onDownloadOffline={reader.downloadForOffline}
            isSaved={saved.isSaved}
            onToggleSaved={handleToggleSavedHadith}
          />
        </ScreenTransition>
      )}

      {navigation.tab === 'saved' && (
        <ScreenTransition transitionKey="saved">
          <SavedScreen
            savedHadiths={saved.savedHadiths}
            folders={saved.folders}
            folderIdsByHadith={saved.folderIdsByHadith}
            loading={saved.loading}
            ready={saved.ready}
            error={saved.error}
            onRetry={saved.retry}
            onOpenSaved={navigation.openSavedHadith}
            onManageFolders={openFolderManager}
            openedFolderId={openedSavedFolderId}
            onOpenFolder={setOpenedSavedFolderId}
            onCloseFolder={() => setOpenedSavedFolderId(null)}
          />
        </ScreenTransition>
      )}

      {navigation.tab === 'downloads' && (
        <ScreenTransition
          transitionKey={`downloads:${navigation.selectedDownloadBookId ?? 'list'}`}
        >
          <DownloadsScreen
            books={catalog.books}
            catalogLoading={catalog.loading}
            catalogError={catalog.error}
            usingOfflineCatalog={catalog.usingOfflineCatalog}
            selectedBookId={navigation.selectedDownloadBookId}
            onSelectBook={navigation.openDownloadBook}
            onOpenEdition={navigation.openOfflineEdition}
            onEditionDownloaded={reader.markOfflineDownloaded}
          />
        </ScreenTransition>
      )}

      {navigation.tab === 'about' && (
        <ScreenTransition transitionKey="about">
          <AboutPanel />
        </ScreenTransition>
      )}

      <SavedHadithFolderManager
        key={`${folderManager.visible}:${folderManager.mode}:${folderManager.hadith?.key ?? 'all'}`}
        visible={folderManager.visible}
        hadith={folderManager.hadith}
        mode={folderManager.mode}
        folders={saved.folders}
        assignedFolderIds={
          folderManager.hadith
            ? saved.folderIdsByHadith[folderManager.hadith.key] ?? []
            : []
        }
        onClose={() =>
          setFolderManager({
            visible: false,
            hadith: null,
            mode: 'manage',
          })
        }
        onCreateFolder={saved.createFolder}
        onDeleteFolder={saved.deleteFolder}
        onToggleFolderMembership={saved.toggleFolderMembership}
        onSaveHadithInFolders={saved.saveHadithInFolders}
      />

      <BottomNavigation
        activeTab={navigation.tab}
        savedCount={saved.savedHadiths.length}
        onChangeTab={navigation.setTab}
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.paper,
      paddingTop:
        Platform.OS === 'android' ? NativeStatusBar.currentHeight ?? 0 : 0,
    },
  });
}

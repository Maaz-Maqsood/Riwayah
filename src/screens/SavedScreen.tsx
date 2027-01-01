import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { AppIcon } from '../components/AppIcon';
import { LoadingPanel } from '../components/LoadingPanel';
import { NoticePanel } from '../components/NoticePanel';
import { SavedHadithCard } from '../components/SavedHadithCard';
import { SavedHadithFolderCard } from '../components/SavedHadithFolderCard';
import { useTheme, type ThemeColors } from '../theme';
import type { SavedHadith, SavedHadithFolder } from '../types';

export function SavedScreen({
  savedHadiths,
  loading,
  ready,
  error,
  folders,
  folderIdsByHadith,
  openedFolderId,
  onRetry,
  onOpenSaved,
  onManageFolders,
  onOpenFolder,
  onCloseFolder,
}: {
  savedHadiths: SavedHadith[];
  folders: SavedHadithFolder[];
  folderIdsByHadith: Record<string, string[]>;
  openedFolderId: string | null;
  loading: boolean;
  ready: boolean;
  error: string;
  onRetry: () => void;
  onOpenSaved: (item: SavedHadith) => void;
  onManageFolders: (item?: SavedHadith) => void;
  onOpenFolder: (folderId: string) => void;
  onCloseFolder: () => void;
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const openedFolder = folders.find((folder) => folder.id === openedFolderId);
  const folderCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of savedHadiths) {
      for (const folderId of folderIdsByHadith[item.key] ?? []) {
        counts.set(folderId, (counts.get(folderId) ?? 0) + 1);
      }
    }
    return counts;
  }, [folderIdsByHadith, savedHadiths]);
  const visibleHadiths = openedFolder
    ? savedHadiths.filter((item) =>
        folderIdsByHadith[item.key]?.includes(openedFolder.id),
      )
    : [];

  const listHeader = openedFolder ? undefined : (
    <View style={styles.listHeader}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>FOLDERS</Text>
        <Text style={styles.sectionCount}>{folders.length}</Text>
      </View>
      {folders.length ? (
        <View style={styles.folderList}>
          {folders.map((folder) => (
            <SavedHadithFolderCard
              key={folder.id}
              folder={folder}
              hadithCount={folderCounts.get(folder.id) ?? 0}
              onPress={() => onOpenFolder(folder.id)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
  const listEmptyComponent = openedFolder ? (
    <View style={styles.empty}>
      <AppIcon name="folder" size={30} color={colors.gold} />
      <Text style={styles.emptyTitle}>This folder is empty</Text>
      <Text style={styles.message}>
        Save a hadith and choose this folder to keep it here.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onCloseFolder}
        style={styles.action}
      >
        <Text style={styles.actionText}>Back to folders</Text>
      </Pressable>
    </View>
  ) : folders.length === 0 ? (
    <View style={styles.empty}>
      <AppIcon name="folder-plus" size={30} color={colors.gold} />
      <Text style={styles.emptyTitle}>Create your first folder</Text>
      <Text style={styles.message}>
        Saved hadiths must belong to a folder, so you can find them organized
        here.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => onManageFolders()}
        style={styles.action}
      >
        <Text style={styles.actionText}>Create a folder</Text>
      </Pressable>
    </View>
  ) : undefined;

  return (
    <View style={styles.content}>
      <Text style={styles.eyebrow}>YOUR READING LIST</Text>
      <View style={styles.titleRow}>
        <View style={styles.titleGroup}>
          {openedFolder ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to saved folders"
              onPress={onCloseFolder}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon name="arrow-left" size={17} color={colors.green} />
            </Pressable>
          ) : null}
          <Text numberOfLines={1} style={styles.title}>
            {openedFolder?.name ?? 'Saved hadiths'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Manage saved hadith folders"
          accessibilityState={{ disabled: !ready || loading }}
          disabled={!ready || loading}
          onPress={() => onManageFolders()}
          style={({ pressed }) => [
            styles.manageButton,
            (!ready || loading) && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="folder" size={15} color={colors.green} />
          <Text style={styles.manageLabel}>Folders</Text>
        </Pressable>
      </View>
      <Text style={styles.intro}>
        {openedFolder
          ? `${visibleHadiths.length} ${
              visibleHadiths.length === 1 ? 'hadith' : 'hadiths'
            } in this folder.`
          : 'Choose a folder to read the hadiths saved inside it.'}
      </Text>
      {error ? (
        <NoticePanel
          title="Saved hadiths are unavailable"
          message={error}
          actionLabel={loading ? undefined : 'Try again'}
          onAction={onRetry}
        />
      ) : null}
      {loading ? (
        <LoadingPanel label="Loading your saved hadiths…" />
      ) : !ready ? null : (
        <FlatList
          data={visibleHadiths}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.list}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmptyComponent}
          renderItem={({ item }) => (
            <SavedHadithCard
              item={item}
              folderNames={(folderIdsByHadith[item.key] ?? [])
                .map(
                  (folderId) =>
                    folders.find((folder) => folder.id === folderId)?.name,
                )
                .filter((name): name is string => Boolean(name))}
              onPress={() => onOpenSaved(item)}
              onManageFolders={() => onManageFolders(item)}
            />
          )}
        />
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: { flex: 1, paddingHorizontal: 16, paddingTop: 24 },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.8,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    titleGroup: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    title: {
      flexShrink: 1,
      color: colors.ink,
      fontSize: 25,
      fontWeight: '600',
      marginTop: 4,
      letterSpacing: -0.5,
    },
    backButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    manageButton: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    disabled: { opacity: 0.5 },
    manageLabel: { color: colors.green, fontSize: 11, fontWeight: '700' },
    pressed: { opacity: 0.72 },
    intro: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 20,
      marginTop: 8,
      marginBottom: 18,
    },
    listHeader: { paddingBottom: 14 },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 9,
    },
    sectionTitle: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.4,
    },
    sectionCount: {
      color: colors.muted,
      fontSize: 11,
      fontWeight: '700',
    },
    folderList: { gap: 8 },
    empty: {
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingTop: 27,
      paddingBottom: 24,
      gap: 7,
    },
    emptyTitle: {
      color: colors.ink,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 1,
    },
    message: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 20,
      textAlign: 'center',
    },
    action: {
      marginTop: 10,
      minHeight: 44,
      paddingHorizontal: 17,
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: colors.greenDark,
    },
    actionText: {
      color: colors.onGreen,
      fontSize: 13,
      fontWeight: '700',
    },
    list: { paddingBottom: 24, gap: 10 },
  });
}

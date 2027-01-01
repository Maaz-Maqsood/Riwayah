import { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { useTheme, type ThemeColors } from '../theme';
import type { SavedHadith, SavedHadithFolder } from '../types';
import { getFontFamily } from '../utils/fontOptions';

export function SavedHadithFolderManager({
  visible,
  hadith,
  mode,
  folders,
  assignedFolderIds,
  onClose,
  onCreateFolder,
  onDeleteFolder,
  onToggleFolderMembership,
  onSaveHadithInFolders,
}: {
  visible: boolean;
  hadith: SavedHadith | null;
  mode: 'manage' | 'organize' | 'save';
  folders: SavedHadithFolder[];
  assignedFolderIds: string[];
  onClose: () => void;
  onCreateFolder: (name: string) => Promise<SavedHadithFolder>;
  onDeleteFolder: (folderId: string) => Promise<string[]>;
  onToggleFolderMembership: (
    hadithKey: string,
    folderId: string,
  ) => Promise<void>;
  onSaveHadithInFolders: (
    hadith: SavedHadith,
    folderIds: string[],
  ) => Promise<void>;
}) {
  const { colors, reduceMotion, readerFontSize, fontSelection } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const englishFont = getFontFamily('english', fontSelection.english);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedFolderIds, setSelectedFolderIds] = useState<string[]>([]);
  const savePending = mode === 'save';

  const createFolder = async () => {
    setError('');
    if (!name.trim()) {
      setError('Enter a folder name.');
      return;
    }
    setBusy(true);
    try {
      const folder = await onCreateFolder(name);
      setName('');
      if (savePending) {
        setSelectedFolderIds((current) => [...current, folder.id]);
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not create the folder.',
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleFolder = async (folderId: string) => {
    if (!hadith) return;
    setError('');
    if (savePending) {
      setSelectedFolderIds((current) =>
        current.includes(folderId)
          ? current.filter((id) => id !== folderId)
          : [...current, folderId],
      );
      return;
    }
    setBusy(true);
    try {
      await onToggleFolderMembership(hadith.key, folderId);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not organize this hadith.',
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = (folder: SavedHadithFolder) => {
    Alert.alert(
      'Delete folder?',
      `“${folder.name}” will be deleted. Hadith saved only in this folder will also be removed from Saved.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteFolder(folder),
        },
      ],
    );
  };

  const deleteFolder = async (folder: SavedHadithFolder) => {
    setError('');
    setBusy(true);
    try {
      const removedHadithKeys = await onDeleteFolder(folder.id);
      if (savePending) {
        setSelectedFolderIds((current) =>
          current.filter((id) => id !== folder.id),
        );
      }
      if (hadith && removedHadithKeys.includes(hadith.key)) onClose();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not delete the folder.',
      );
    } finally {
      setBusy(false);
    }
  };

  const saveHadith = async () => {
    if (!hadith || selectedFolderIds.length === 0) return;
    setError('');
    setBusy(true);
    try {
      await onSaveHadithInFolders(hadith, selectedFolderIds);
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not save this hadith in the selected folders.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close folder manager"
          onPress={onClose}
          style={styles.scrim}
        />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <AppIcon name="folder" size={19} color={colors.green} />
            </View>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>
                {mode === 'save'
                  ? 'Save hadith in folders'
                  : mode === 'organize'
                    ? 'Organize hadith'
                    : 'Saved hadith folders'}
              </Text>
              <Text numberOfLines={2} style={styles.subtitle}>
                {hadith
                  ? `${hadith.book.name} · Hadith ${hadith.hadith.hadithnumber}`
                  : 'Create folders and keep related narrations together.'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close folder manager"
              onPress={onClose}
              style={styles.closeButton}
            >
              <AppIcon name="close" size={17} color={colors.muted} />
            </Pressable>
          </View>

          {savePending ? (
            <Text style={styles.selectionHint}>
              Choose one or more folders before saving.
            </Text>
          ) : hadith ? (
            <Text style={styles.selectionHint}>
              Keep this hadith in at least one folder.
            </Text>
          ) : null}

          <View style={styles.createRow}>
            <TextInput
              accessibilityLabel="New folder name"
              maxLength={40}
              onChangeText={setName}
              onSubmitEditing={createFolder}
              placeholder="e.g. Prayer, Fasting"
              placeholderTextColor={colors.muted}
              returnKeyType="done"
              value={name}
              style={[
                styles.input,
                englishFont ? { fontFamily: englishFont } : undefined,
                { fontSize: (14 * readerFontSize) / 16 },
              ]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create folder"
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              onPress={createFolder}
              style={({ pressed }) => [
                styles.createButton,
                busy && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon name="folder-plus" size={17} color={colors.onGreen} />
              <Text style={styles.createLabel}>Add</Text>
            </Pressable>
          </View>

          {folders.length ? (
            <ScrollView
              style={styles.folderList}
              contentContainerStyle={styles.folderListContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {folders.map((folder) => {
                const assigned = savePending
                  ? selectedFolderIds.includes(folder.id)
                  : assignedFolderIds.includes(folder.id);
                const cannotRemoveLast =
                  !savePending &&
                  assigned &&
                  assignedFolderIds.length === 1;
                return (
                  <View key={folder.id} style={styles.folderRow}>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityState={{
                        checked: assigned,
                        disabled: !hadith || busy || cannotRemoveLast,
                      }}
                      disabled={!hadith || busy || cannotRemoveLast}
                      onPress={() => void toggleFolder(folder.id)}
                      style={({ pressed }) => [
                        styles.folderSelect,
                        assigned && styles.folderSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <AppIcon
                        name="folder"
                        size={17}
                        color={assigned ? colors.green : colors.muted}
                      />
                      <Text numberOfLines={1} style={styles.folderName}>
                        {folder.name}
                      </Text>
                      {hadith ? (
                        <View
                          style={[
                            styles.checkbox,
                            assigned && styles.checkboxSelected,
                          ]}
                        >
                          {assigned ? (
                            <AppIcon
                              name="check"
                              size={12}
                              color={colors.onGreen}
                            />
                          ) : null}
                        </View>
                      ) : null}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${folder.name} folder`}
                      accessibilityState={{ disabled: busy }}
                      disabled={busy}
                      hitSlop={8}
                      onPress={() => confirmDelete(folder)}
                      style={({ pressed }) => [
                        styles.deleteButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <AppIcon name="trash" size={15} color={colors.error} />
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
          ) : (
            <Text style={styles.empty}>
              No folders yet. Create one above to get started.
            </Text>
          )}

          {error ? (
            <Text accessibilityLiveRegion="polite" style={styles.error}>
              {error}
            </Text>
          ) : null}
          {savePending ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: busy || selectedFolderIds.length === 0,
              }}
              disabled={busy || selectedFolderIds.length === 0}
              onPress={() => void saveHadith()}
              style={({ pressed }) => [
                styles.saveButton,
                (busy || selectedFolderIds.length === 0) && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <AppIcon name="bookmark" size={16} color={colors.onGreen} />
              <Text style={styles.saveButtonText}>
                {busy ? 'Saving…' : 'Save hadith'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'flex-end' },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(0,0,0,0.52)',
    },
    sheet: {
      maxHeight: '86%',
      paddingHorizontal: 19,
      paddingTop: 18,
      paddingBottom: 25,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      backgroundColor: colors.paper,
      borderWidth: 1,
      borderColor: colors.line,
    },
    header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerIcon: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      backgroundColor: colors.paleGreen,
    },
    headerCopy: { flex: 1 },
    title: { color: colors.ink, fontSize: 19, fontWeight: '700' },
    subtitle: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 3,
    },
    closeButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    createRow: { flexDirection: 'row', gap: 8, marginTop: 17 },
    selectionHint: {
      marginTop: 12,
      color: colors.muted,
      fontSize: 10,
      lineHeight: 15,
    },
    input: {
      flex: 1,
      minHeight: 48,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      color: colors.ink,
      fontSize: 14,
    },
    createButton: {
      minWidth: 80,
      minHeight: 48,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderRadius: 12,
      backgroundColor: colors.greenDark,
    },
    createLabel: { color: colors.onGreen, fontSize: 12, fontWeight: '700' },
    folderList: { marginTop: 12, flexGrow: 0 },
    folderListContent: { gap: 7, paddingBottom: 3 },
    folderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    folderSelect: {
      flex: 1,
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    folderSelected: {
      borderColor: colors.green,
      backgroundColor: colors.paleGreen,
    },
    folderName: {
      flex: 1,
      color: colors.ink,
      fontSize: 13,
      fontWeight: '600',
    },
    checkbox: {
      width: 19,
      height: 19,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 6,
    },
    checkboxSelected: {
      borderColor: colors.greenDark,
      backgroundColor: colors.greenDark,
    },
    deleteButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    empty: {
      paddingVertical: 22,
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      textAlign: 'center',
    },
    error: {
      marginTop: 10,
      color: colors.error,
      fontSize: 12,
      lineHeight: 18,
    },
    saveButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 12,
      borderRadius: 13,
      backgroundColor: colors.greenDark,
    },
    saveButtonText: { color: colors.onGreen, fontSize: 12, fontWeight: '700' },
    disabled: { opacity: 0.55 },
    pressed: { opacity: 0.75 },
  });
}

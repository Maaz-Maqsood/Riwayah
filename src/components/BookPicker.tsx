import { useMemo, useState } from 'react';
import {
  FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { SearchField } from './SearchField';
import { useTheme, type ThemeColors } from '../theme';
import type { HadithBook } from '../types';
import { filterBooks } from '../utils/filterBooks';

export function BookPicker({
  books,
  selectedBook,
  loading,
  onSelect,
}: {
  books: HadithBook[];
  selectedBook: HadithBook | null;
  loading: boolean;
  onSelect: (book: HadithBook) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const visibleBooks = useMemo(
    () => filterBooks(books, search),
    [books, search],
  );

  const chooseBook = (book: HadithBook) => {
    onSelect(book);
    setSearch('');
    setOpen(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          selectedBook
            ? `Search in ${selectedBook.name}`
            : 'Choose a collection for hadith search'
        }
        accessibilityState={{ disabled: loading && books.length === 0 }}
        disabled={loading && books.length === 0}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <View style={styles.triggerIcon}>
          <AppIcon name="book-open" size={18} color={colors.green} />
        </View>
        <View style={styles.triggerCopy}>
          <Text style={styles.triggerEyebrow}>SEARCH IN COLLECTION</Text>
          <Text numberOfLines={1} style={styles.triggerTitle}>
            {selectedBook?.name ?? 'Choose a collection'}
          </Text>
        </View>
        <AppIcon name="chevron-down" size={17} color={colors.green} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close collection selector"
            onPress={() => setOpen(false)}
            style={styles.scrim}
          />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.eyebrow}>DIRECT HADITH SEARCH</Text>
            <Text style={styles.title}>Choose a collection</Text>
            <Text style={styles.description}>
              Search one collection at a time for faster results.
            </Text>
            <SearchField
              label="Filter collections"
              placeholder="Find a collection"
              value={search}
              onChangeText={setSearch}
              variant="embedded"
            />
            <FlatList
              data={visibleBooks}
              keyExtractor={(book) => book.id}
              keyboardShouldPersistTaps="handled"
              style={styles.bookList}
              contentContainerStyle={styles.bookListContent}
              renderItem={({ item, index }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.id === selectedBook?.id }}
                  onPress={() => chooseBook(item)}
                  style={({ pressed }) => [
                    styles.bookRow,
                    item.id === selectedBook?.id && styles.bookRowActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.bookNumber}>
                    <Text style={styles.bookNumberText}>
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                  </View>
                  <View style={styles.bookCopy}>
                    <Text numberOfLines={1} style={styles.bookName}>
                      {item.name}
                    </Text>
                    <Text style={styles.bookMeta}>
                      {item.editions.length} translations
                    </Text>
                  </View>
                  <AppIcon name="chevron-right" size={17} color={colors.muted} />
                </Pressable>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  {loading
                    ? 'Loading collections…'
                    : 'No collections match that name.'}
                </Text>
              }
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    trigger: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 11,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
    },
    pressed: { opacity: 0.78 },
    triggerIcon: {
      width: 36,
      height: 38,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
      backgroundColor: colors.paleGreen,
    },
    triggerCopy: { flex: 1 },
    triggerEyebrow: {
      color: colors.muted,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.1,
    },
    triggerTitle: {
      color: colors.ink,
      fontSize: 14,
      fontWeight: '700',
      marginTop: 4,
    },
    modalRoot: { flex: 1, justifyContent: 'flex-end' },
    scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.52)' },
    sheet: {
      maxHeight: '85%',
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 32,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.paper,
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 3,
      backgroundColor: colors.line,
      alignSelf: 'center',
      marginBottom: 20,
    },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.6,
    },
    title: { color: colors.ink, fontSize: 24, fontWeight: '700', marginTop: 6 },
    description: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 5,
      marginBottom: 16,
    },
    bookList: { flexGrow: 0, maxHeight: 410, marginTop: 12 },
    bookListContent: { gap: 7, paddingBottom: 3 },
    bookRow: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 13,
      backgroundColor: colors.white,
    },
    bookRowActive: { borderColor: colors.green, backgroundColor: colors.soft },
    bookNumber: {
      width: 34,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
      borderRadius: 10,
      backgroundColor: colors.paleGreen,
    },
    bookNumberText: { color: colors.green, fontSize: 10, fontWeight: '800' },
    bookCopy: { flex: 1 },
    bookName: { color: colors.ink, fontSize: 14, fontWeight: '700' },
    bookMeta: { color: colors.muted, fontSize: 11, marginTop: 4 },
    emptyText: {
      color: colors.muted,
      fontSize: 12,
      textAlign: 'center',
      paddingVertical: 24,
    },
  });
}

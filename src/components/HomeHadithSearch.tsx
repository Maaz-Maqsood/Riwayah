import { useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import { AppIcon } from './AppIcon';
import { LoadingPanel } from './LoadingPanel';
import { NoticePanel } from './NoticePanel';
import { SearchField } from './SearchField';
import { UniversalHadithResultCard } from './UniversalHadithResultCard';
import { useTheme, type ThemeColors } from '../theme';
import type { UniversalHadithSearchState } from '../hooks/useUniversalHadithSearch';

export function HomeHadithSearch({
  bookCount,
  catalogLoading,
  searchState,
  onSearch,
  onClearSearch,
}: {
  bookCount: number;
  catalogLoading: boolean;
  searchState: UniversalHadithSearchState;
  onSearch: (hadithNumber: number) => void;
  onClearSearch: () => void;
}) {
  const [query, setQuery] = useState('');
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const parsedNumber = Number(query.trim());
  const canSearch =
    !catalogLoading &&
    bookCount > 0 &&
    !searchState.loading &&
    Number.isSafeInteger(parsedNumber) &&
    parsedNumber > 0;

  const search = () => {
    if (!canSearch) return;
    Keyboard.dismiss();
    onSearch(parsedNumber);
  };

  return (
    <View>
      <View style={styles.card}>
        <View style={styles.heading}>
          <View style={styles.icon}>
            <AppIcon name="search" size={19} color={colors.green} />
          </View>
          <View style={styles.headingCopy}>
            <Text style={styles.eyebrow}>SEARCH ALL COLLECTIONS</Text>
            <Text style={styles.title}>Find a hadith</Text>
          </View>
        </View>
        <Text style={styles.description}>
          Look up one hadith number across {bookCount || 'all'} collections.
        </Text>
        <SearchField
          label="Hadith number to search across all collections"
          placeholder="Enter a hadith number, e.g. 2812"
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            if (searchState.query !== null) onClearSearch();
          }}
          onSubmitEditing={search}
          keyboardType="number-pad"
          variant="embedded"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSearch }}
          disabled={!canSearch}
          onPress={search}
          style={({ pressed }) => [
            styles.searchButton,
            !canSearch && styles.searchButtonDisabled,
            pressed && styles.searchButtonPressed,
          ]}
        >
          <Text style={styles.searchButtonText}>
            {searchState.loading ? 'Searching collections…' : 'Search all books'}
          </Text>
          <AppIcon name="arrow-right" size={16} color={colors.onGreen} />
        </Pressable>
      </View>

      {searchState.query !== null ? (
        <View style={styles.results}>
          <View style={styles.resultsHeading}>
            <View>
              <Text style={styles.resultsEyebrow}>UNIVERSAL SEARCH</Text>
              <Text style={styles.resultsTitle}>
                Hadith #{searchState.query.toLocaleString()}
              </Text>
            </View>
            <Text style={styles.resultCount}>
              {searchState.results.length} found
            </Text>
          </View>

          {searchState.loading ? (
            <LoadingPanel label={`Searching ${bookCount} collections…`} />
          ) : searchState.error ? (
            <NoticePanel
              title="Search could not be completed"
              message={searchState.error}
              actionLabel="Try again"
              onAction={() =>
                searchState.query !== null && onSearch(searchState.query)
              }
            />
          ) : (
            <>
              {searchState.warning ? (
                <Text accessibilityLiveRegion="polite" style={styles.warning}>
                  {searchState.warning}
                </Text>
              ) : null}
              {searchState.results.length === 0 ? (
                <Text style={styles.noResults}>
                  No collections contain hadith #{searchState.query}.
                </Text>
              ) : (
                searchState.results.map((result) => (
                  <UniversalHadithResultCard
                    key={`${result.book.id}:${result.edition.name}:${result.hadith.hadithnumber}`}
                    result={result}
                  />
                ))
              )}
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      marginHorizontal: 16,
      marginBottom: 25,
      padding: 15,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.white,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 2,
    },
    heading: { flexDirection: 'row', alignItems: 'center' },
    icon: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
      borderRadius: 12,
      backgroundColor: colors.paleGreen,
    },
    headingCopy: { flex: 1 },
    eyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    title: { color: colors.ink, fontSize: 17, fontWeight: '700', marginTop: 2 },
    description: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 8,
      marginBottom: 13,
    },
    results: {
      marginHorizontal: 16,
      marginTop: 1,
      marginBottom: 25,
    },
    resultsHeading: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    resultsEyebrow: {
      color: colors.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    resultsTitle: {
      color: colors.ink,
      fontSize: 18,
      fontWeight: '700',
      marginTop: 3,
    },
    resultCount: { color: colors.muted, fontSize: 11, fontWeight: '700' },
    warning: {
      color: colors.error,
      fontSize: 12,
      lineHeight: 18,
      marginBottom: 10,
    },
    noResults: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 17,
      textAlign: 'center',
      paddingHorizontal: 18,
      paddingVertical: 22,
      borderRadius: 14,
      backgroundColor: colors.white,
    },
    searchButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 10,
      borderRadius: 12,
      backgroundColor: colors.greenDark,
    },
    searchButtonDisabled: { opacity: 0.45 },
    searchButtonPressed: { opacity: 0.8 },
    searchButtonText: { color: colors.onGreen, fontSize: 12, fontWeight: '800' },
  });
}

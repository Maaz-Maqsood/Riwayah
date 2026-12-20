import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchHadithByNumber } from '../services/fetchHadithByNumber';
import type {
  HadithBook,
  PreferredLanguage,
  UniversalHadithResult,
} from '../types';
import { findEditionForLanguage } from '../utils/findEditionForLanguage';

export type UniversalHadithSearchState = {
  query: number | null;
  language: PreferredLanguage | null;
  results: UniversalHadithResult[];
  loading: boolean;
  error: string;
  warning: string;
};

const initialState: UniversalHadithSearchState = {
  query: null,
  language: null,
  results: [],
  loading: false,
  error: '',
  warning: '',
};

export function useUniversalHadithSearch(
  books: HadithBook[],
  language: PreferredLanguage,
) {
  const requestId = useRef(0);
  const [state, setState] =
    useState<UniversalHadithSearchState>(initialState);

  const search = useCallback(
    async (hadithNumber: number) => {
      const currentRequest = requestId.current + 1;
      requestId.current = currentRequest;
      setState({
        query: hadithNumber,
        language,
        results: [],
        loading: true,
        error: '',
        warning: '',
      });

      const candidates = books.flatMap((book, index) => {
        const edition =
          findEditionForLanguage(book, language) ??
          findEditionForLanguage(book, 'english') ??
          book.editions[0];
        return edition ? [{ book, edition, index }] : [];
      });

      if (candidates.length === 0) {
        setState({
          query: hadithNumber,
          language,
          results: [],
          loading: false,
          error: 'No editions are available to search.',
          warning: '',
        });
        return;
      }

      let nextIndex = 0;
      const results: (UniversalHadithResult & { index: number })[] = [];
      const failures: string[] = [];

      const searchNext = async () => {
        while (
          nextIndex < candidates.length &&
          requestId.current === currentRequest
        ) {
          const candidate = candidates[nextIndex];
          nextIndex += 1;

          try {
            const hadith = await fetchHadithByNumber(
              candidate.edition,
              hadithNumber,
            );
            if (hadith) {
              results.push({
                book: candidate.book,
                edition: candidate.edition,
                hadith,
                index: candidate.index,
              });
            }
          } catch (cause) {
            const message =
              cause instanceof Error ? cause.message : 'Unknown API error.';
            failures.push(`${candidate.book.name}: ${message}`);
          }
        }
      };

      await Promise.all(
        Array.from(
          { length: Math.min(4, candidates.length) },
          () => searchNext(),
        ),
      );

      if (requestId.current !== currentRequest) return;
      results.sort((first, second) => first.index - second.index);
      const foundResults = results.map(({ index: _index, ...result }) => result);
      const warning =
        failures.length > 0
          ? `Could not search ${failures.length} of ${candidates.length} collections. ${failures.slice(0, 3).join(' ')}`
          : '';
      setState({
        query: hadithNumber,
        language,
        results: foundResults,
        loading: false,
        error:
          foundResults.length === 0 && warning
            ? warning
            : '',
        warning: foundResults.length > 0 ? warning : '',
      });
    },
    [books, language],
  );

  useEffect(() => {
    const query = state.query;
    if (query === null || state.language === language) return;

    const timer = setTimeout(() => {
      void search(query);
    }, 0);
    return () => clearTimeout(timer);
  }, [language, search, state.language, state.query]);

  const clear = useCallback(() => {
    requestId.current += 1;
    setState(initialState);
  }, []);

  return { ...state, search, clear };
}

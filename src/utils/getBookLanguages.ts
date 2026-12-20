import type { HadithBook, PreferredLanguage } from '../types';
import { getPreferredLanguage } from './getPreferredLanguage';

export function getBookLanguages(book: HadithBook): PreferredLanguage[] {
  return Array.from(
    new Set(book.editions.map((edition) => getPreferredLanguage(edition.language))),
  );
}

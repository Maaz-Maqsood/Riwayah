import type { HadithBook, HadithEdition, PreferredLanguage } from '../types';

export function findEditionForLanguage(
  book: HadithBook,
  language: PreferredLanguage,
): HadithEdition | undefined {
  const matches: Record<PreferredLanguage, (value: string) => boolean> = {
    english: (value) => value.toLowerCase().includes('english'),
    arabic: (value) => value.toLowerCase().includes('arabic'),
    urdu: (value) =>
      value.toLowerCase().includes('urdu') &&
      !value.toLowerCase().includes('roman'),
    'roman-urdu': (value) => value.toLowerCase().includes('roman'),
    hindi: (value) => value.toLowerCase().includes('hindi'),
  };
  return book.editions.find((edition) => matches[language](edition.language));
}

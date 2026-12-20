import type { HadithBook, HadithEdition, HadithRecord } from '../types';

export function formatHadithShareText(
  book: HadithBook,
  edition: HadithEdition | null,
  hadith: HadithRecord,
): string {
  const details = [
    `${book.name} · Hadith ${hadith.hadithnumber}`,
    hadith.reference?.book !== undefined
      ? `Book ${hadith.reference.book}`
      : undefined,
    edition ? `${edition.language} · ${edition.author}` : undefined,
    hadith.arabicnumber !== undefined
      ? `Arabic number ${hadith.arabicnumber}`
      : undefined,
    hadith.grades?.[0]?.grade
      ? `Grade: ${hadith.grades[0].grade}`
      : undefined,
  ].filter((detail): detail is string => detail !== undefined);

  return [
    hadith.text,
    '',
    ...details,
    '',
    'Source: https://jamiulilm.com',
  ].join('\n');
}

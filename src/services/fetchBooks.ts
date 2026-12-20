import type { HadithBook, HadithEdition } from '../types';
import { HADITH_API_ROOT } from './apiConstants';
import { isObject } from './isObject';
import { requestWithTimeout } from './requestWithTimeout';

export async function fetchBooks(): Promise<HadithBook[]> {
  return requestWithTimeout(`${HADITH_API_ROOT}/editions`, async (response) => {
    if (!response.ok) {
      throw new Error(`Could not load the book list (${response.status}).`);
    }

    const payload: unknown = await response.json();
    if (!isObject(payload)) {
      throw new Error('The book list returned an unexpected response.');
    }

    return Object.entries(payload).flatMap(([id, value]) => {
      if (!isObject(value) || !Array.isArray(value.collection)) return [];

      const editions = value.collection.filter(
        (edition): edition is HadithEdition =>
          isObject(edition) &&
          typeof edition.name === 'string' &&
          typeof edition.book === 'string' &&
          typeof edition.language === 'string' &&
          typeof edition.author === 'string' &&
          typeof edition.link === 'string' &&
          (edition.direction === 'ltr' || edition.direction === 'rtl'),
      );

      return editions.length > 0
        ? [
            {
              id,
              name: typeof value.name === 'string' ? value.name : id,
              editions,
            },
          ]
        : [];
    });
  });
}

import type { HadithEdition, HadithRecord } from '../types';
import { HADITH_API_ROOT } from './apiConstants';
import { isObject } from './isObject';
import { requestWithTimeout } from './requestWithTimeout';

export async function fetchHadithByNumber(
  edition: HadithEdition,
  hadithNumber: number,
): Promise<HadithRecord | null> {
  const editionPath = encodeURIComponent(edition.name);
  return requestWithTimeout(
    `${HADITH_API_ROOT}/editions/${editionPath}/${hadithNumber}.json`,
    async (response) => {
      if (response.status === 404) return null;
      if (!response.ok) {
        throw new Error(
          `Could not search ${edition.language} (${response.status}).`,
        );
      }

      const payload: unknown = await response.json();
      if (!isObject(payload) || !Array.isArray(payload.hadiths)) {
        throw new Error('The hadith lookup returned an unexpected response.');
      }

      const hadith = payload.hadiths.find(
        (value): value is HadithRecord =>
          isObject(value) &&
          value.hadithnumber === hadithNumber &&
          typeof value.text === 'string',
      );
      return hadith ?? null;
    },
  );
}

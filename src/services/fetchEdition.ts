import type {
  HadithEdition,
  HadithEditionData,
  HadithRecord,
} from '../types';
import { HADITH_API_ROOT } from './apiConstants';
import { isObject } from './isObject';
import { requestWithTimeout } from './requestWithTimeout';

export async function fetchEdition(
  edition: HadithEdition,
): Promise<HadithEditionData> {
  const editionPath = encodeURIComponent(edition.name);
  return requestWithTimeout(
    `${HADITH_API_ROOT}/editions/${editionPath}.json`,
    async (response) => {
      if (!response.ok) {
        throw new Error(
          `Could not load ${edition.language} (${response.status}).`,
        );
      }

      const payload: unknown = await response.json();
      if (
        !isObject(payload) ||
        !isObject(payload.metadata) ||
        typeof payload.metadata.name !== 'string' ||
        !Array.isArray(payload.hadiths)
      ) {
        throw new Error('This edition returned an unexpected response.');
      }

      const hadiths = payload.hadiths.filter(
        (hadith): hadith is HadithRecord =>
          isObject(hadith) &&
          typeof hadith.hadithnumber === 'number' &&
          typeof hadith.text === 'string',
      );
      const sections = isObject(payload.metadata.sections)
        ? (payload.metadata.sections as Record<string, string>)
        : isObject(payload.metadata.section)
          ? (payload.metadata.section as Record<string, string>)
          : undefined;
      const sectionDetails = isObject(payload.metadata.section_details)
        ? (payload.metadata.section_details as HadithEditionData['metadata']['section_details'])
        : isObject(payload.metadata.section_detail)
          ? (payload.metadata.section_detail as HadithEditionData['metadata']['section_details'])
          : undefined;

      return {
        metadata: {
          name: payload.metadata.name,
          sections,
          section_details: sectionDetails,
        },
        hadiths,
      };
    },
  );
}

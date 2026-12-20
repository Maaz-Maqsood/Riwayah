import type { Chapter, HadithEditionData } from '../types';

export function getChapters(data: HadithEditionData | null): Chapter[] {
  if (!data) return [];
  const sections = data.metadata.sections ?? {};
  const details = data.metadata.section_details ?? {};

  return Object.entries(sections)
    .map(([id, name]) => {
      const sectionDetails = details[id];
      const matchingHadiths = data.hadiths.filter(
        (hadith) => String(hadith.reference?.book ?? '') === id,
      );
      const firstInRange = sectionDetails?.hadithnumber_first;
      const lastInRange = sectionDetails?.hadithnumber_last;
      const hadithsInRange =
        matchingHadiths.length === 0 &&
        firstInRange !== undefined &&
        lastInRange !== undefined
          ? data.hadiths.filter(
              (hadith) =>
                hadith.hadithnumber >= firstInRange &&
                hadith.hadithnumber <= lastInRange,
            )
          : matchingHadiths;
      return {
        id,
        name,
        count: hadithsInRange.length,
        first: matchingHadiths.length === 0 ? firstInRange : undefined,
        last: matchingHadiths.length === 0 ? lastInRange : undefined,
        sortNumber:
          matchingHadiths.length > 0
            ? Math.min(...matchingHadiths.map((hadith) => hadith.hadithnumber))
            : firstInRange ?? Number.POSITIVE_INFINITY,
      };
    })
    .sort(
      (a, b) =>
        a.sortNumber - b.sortNumber || Number(a.id) - Number(b.id),
    )
    .map(({ sortNumber, ...chapter }) => chapter);
}

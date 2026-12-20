import type { HadithEditionData, HadithRecord } from '../types';

export function filterHadiths(
  editionData: HadithEditionData | null,
  search: string,
  selectedSection: string | null,
): HadithRecord[] {
  if (!editionData) return [];
  const query = search.trim().toLocaleLowerCase();
  if (selectedSection === null && !query) return [];
  const sectionHasReferences =
    selectedSection !== null &&
    editionData.hadiths.some(
      (hadith) => String(hadith.reference?.book ?? '') === selectedSection,
    );

  return editionData.hadiths.filter((hadith) => {
    if (selectedSection !== null) {
      if (sectionHasReferences) {
        if (String(hadith.reference?.book ?? '') !== selectedSection) {
          return false;
        }
      } else {
        const section =
          editionData.metadata.section_details?.[selectedSection];
        const insideRange =
          section?.hadithnumber_first !== undefined &&
          section.hadithnumber_last !== undefined &&
          hadith.hadithnumber >= section.hadithnumber_first &&
          hadith.hadithnumber <= section.hadithnumber_last;
        if (!insideRange) return false;
      }
    }

    if (!query) return true;
    if (/^\d+$/.test(query)) {
      return (
        hadith.hadithnumber === Number(query) ||
        hadith.arabicnumber === Number(query)
      );
    }
    return hadith.text.toLocaleLowerCase().includes(query);
  });
}

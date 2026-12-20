export type FontLanguage = 'arabic' | 'urdu' | 'english' | 'hindi';

export type FontOption = {
  id: string;
  name: string;
  family: string | null;
  preview: string;
};

export const fontOptions: Record<FontLanguage, FontOption[]> = {
  arabic: [
    {
      id: 'amiri',
      name: 'Amiri',
      family: 'Amiri',
      preview: 'بِسْمِ اللَّهِ',
    },
    {
      id: 'noto-naskh-arabic',
      name: 'Noto Naskh Arabic',
      family: 'Noto Naskh Arabic',
      preview: 'بِسْمِ اللَّهِ',
    },
    {
      id: 'scheherazade-new',
      name: 'Scheherazade New',
      family: 'Scheherazade New',
      preview: 'بِسْمِ اللَّهِ',
    },
  ],
  urdu: [
    {
      id: 'beaconhouse-nastaliq',
      name: 'Beaconhouse Nastaliq',
      family: 'Beaconhouse Nastaliq',
      preview: 'بہترین وہ ہے',
    },
    {
      id: 'gulzar',
      name: 'Gulzar',
      family: 'Gulzar',
      preview: 'بہترین وہ ہے',
    },
    {
      id: 'noto-nastaliq-urdu',
      name: 'Noto Nastaliq Urdu',
      family: 'Noto Nastaliq Urdu',
      preview: 'بہترین وہ ہے',
    },
  ],
  english: [
    {
      id: 'system',
      name: 'System default',
      family: null,
      preview: 'Read with ease',
    },
    {
      id: 'lato',
      name: 'Lato',
      family: 'Lato',
      preview: 'Read with ease',
    },
    {
      id: 'merriweather',
      name: 'Merriweather',
      family: 'Merriweather',
      preview: 'Read with ease',
    },
  ],
  hindi: [
    {
      id: 'system',
      name: 'System default',
      family: null,
      preview: 'धैर्य और ज्ञान',
    },
    {
      id: 'noto-sans-devanagari',
      name: 'Noto Sans Devanagari',
      family: 'Noto Sans Devanagari',
      preview: 'धैर्य और ज्ञान',
    },
    {
      id: 'mukta',
      name: 'Mukta',
      family: 'Mukta',
      preview: 'धैर्य और ज्ञान',
    },
  ],
};

export const fontLanguages: FontLanguage[] = [
  'urdu',
  'arabic',
  'english',
  'hindi',
];

export const defaultFontSelection: Record<FontLanguage, string> = {
  arabic: 'amiri',
  urdu: 'beaconhouse-nastaliq',
  english: 'system',
  hindi: 'system',
};

export function getFontFamily(
  language: FontLanguage,
  selectedId: string,
): string | undefined {
  return fontOptions[language].find((option) => option.id === selectedId)
    ?.family ?? undefined;
}

export function isFontOptionId(
  language: FontLanguage,
  id: string | null,
): id is string {
  return id !== null && fontOptions[language].some((option) => option.id === id);
}

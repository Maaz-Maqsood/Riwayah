import type { PreferredLanguage } from '../types';

export const PREFERRED_LANGUAGES: {
  key: PreferredLanguage;
  label: string;
  script: string;
  short: string;
}[] = [
  { key: 'english', label: 'English', script: 'English', short: 'EN' },
  { key: 'arabic', label: 'Arabic', script: 'العَرَبِيَّة', short: 'AR' },
  { key: 'urdu', label: 'Urdu', script: 'اردو', short: 'UR' },
  {
    key: 'roman-urdu',
    label: 'Roman Urdu',
    script: 'Roman Urdu',
    short: 'RO',
  },
  { key: 'hindi', label: 'Hindi', script: 'हिन्दी', short: 'HI' },
];

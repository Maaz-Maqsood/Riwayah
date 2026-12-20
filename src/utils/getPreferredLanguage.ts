import type { PreferredLanguage } from '../types';

export function getPreferredLanguage(language: string): PreferredLanguage {
  const value = language.toLowerCase();
  if (value.includes('arabic')) return 'arabic';
  if (value.includes('roman')) return 'roman-urdu';
  if (value.includes('urdu')) return 'urdu';
  if (value.includes('hindi')) return 'hindi';
  return 'english';
}

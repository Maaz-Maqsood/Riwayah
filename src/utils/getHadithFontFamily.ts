import {
  defaultFontSelection,
  getFontFamily,
} from './fontOptions';
import type { FontLanguage } from './fontOptions';

export function getHadithFontFamily(
  language: string,
  fontSelection: Record<FontLanguage, string> = defaultFontSelection,
): string | undefined {
  const normalizedLanguage = language.toLocaleLowerCase();
  if (normalizedLanguage.includes('arabic')) {
    return getFontFamily('arabic', fontSelection.arabic);
  }
  if (
    normalizedLanguage.includes('urdu') &&
    !normalizedLanguage.includes('roman')
  ) {
    return getFontFamily('urdu', fontSelection.urdu);
  }
  if (normalizedLanguage.includes('hindi')) {
    return getFontFamily('hindi', fontSelection.hindi);
  }
  return getFontFamily('english', fontSelection.english);
}

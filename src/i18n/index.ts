import type { LanguageCode } from '../types/models';
import { SUPPORTED_LANGUAGES, type LanguageMeta, type TranslationBundle } from './types';
import { LOCALES_GROUP_1 } from './locales/group1';
import { LOCALES_GROUP_2 } from './locales/group2';
import { LOCALES_GROUP_3 } from './locales/group3';
import { LOCALES_GROUP_4 } from './locales/group4';

export const ALL_TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  ...LOCALES_GROUP_1,
  ...LOCALES_GROUP_2,
  ...LOCALES_GROUP_3,
  ...LOCALES_GROUP_4,
};

export function getTranslation(lang: LanguageCode): TranslationBundle {
  return ALL_TRANSLATIONS[lang] ?? ALL_TRANSLATIONS.en;
}

export function getLanguageMeta(lang: LanguageCode): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];
}

export { SUPPORTED_LANGUAGES, type LanguageMeta, type TranslationBundle };

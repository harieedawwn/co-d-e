import { useLearnerStore } from '../store/useLearnerStore';
import { APP_COPY, type AppCopy } from './app';
import { UI_COPY } from './copy';
import type { Locale } from './types';

type Ui = (typeof UI_COPY)['en'] | (typeof UI_COPY)['vi'];

/** Current locale + both dictionaries. Re-renders instantly when the locale changes. */
export function useT(): { locale: Locale; ui: Ui; app: AppCopy } {
  const locale = useLearnerStore((s) => s.locale);
  return { locale, ui: UI_COPY[locale], app: APP_COPY[locale] as AppCopy };
}

/** Skill display name: UI_COPY first, then a readable fallback for AI Lab skills. */
export function skillName(id: string, locale: Locale): string {
  const names = UI_COPY[locale].skillNames as Record<string, string>;
  if (names[id]) return names[id];
  return id
    .replace(/^(py|sys|ctrl|mem|hw)-/, '')
    .split('-')
    .filter(Boolean)
    .map((w) => (w.length <= 4 && /^[a-z]+$/.test(w) && !/[aeiou]/.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

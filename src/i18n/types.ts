export type Locale = 'en' | 'vi';

export type LocalizedText = string | { en: string; vi: string };

export function t(value: LocalizedText | undefined, locale: Locale): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[locale] ?? value.en;
}

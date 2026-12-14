import { he, type StringKey } from './he';
import { en } from './en';

export type { StringKey };
export type Lang = 'he' | 'en';

// Register languages here. `dir` drives RTL/LTR layout.
export const LANGUAGES: Record<Lang, { label: string; dir: 'rtl' | 'ltr'; strings: Record<StringKey, string> }> = {
  he: { label: 'עברית', dir: 'rtl', strings: he },
  en: { label: 'English', dir: 'ltr', strings: en },
};

export function translate(lang: Lang, key: StringKey | string, params?: Record<string, string | number>): string {
  const table = LANGUAGES[lang].strings as Record<string, string>;
  let s = table[key] ?? (LANGUAGES.he.strings as Record<string, string>)[key] ?? key;
  if (params) for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

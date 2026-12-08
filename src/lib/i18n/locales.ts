/**
 * The locale list. Adding a language is: one entry here, one
 * `messages/<code>.json`, one locale in the Payload config. Nothing else.
 * See docs/README.md, "Adding a language".
 */

export const LOCALES = ['sr', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'sr';

/** Scripts a locale can be rendered in. Serbian is one locale, two scripts. */
export const SCRIPTS = ['lat', 'cir'] as const;

export type Script = (typeof SCRIPTS)[number];

export const DEFAULT_SCRIPT: Script = 'lat';

/** Query parameter and cookie that switch the Serbian script. */
export const SCRIPT_PARAM = 'pismo';
export const SCRIPT_COOKIE = 'konfirs_pismo';

/** Locales that render in Cyrillic when the reader asks for it. */
export const SCRIPT_AWARE_LOCALES: readonly Locale[] = ['sr'];

export interface LocaleMeta {
  code: Locale;
  /** Shown in the language switcher, in its own language. */
  label: string;
  /** BCP 47 tag for the `lang` attribute and for hreflang. */
  htmlLang: string;
  /** hreflang emitted for the Cyrillic rendering, when the locale has one. */
  cyrillicHrefLang?: string;
  dir: 'ltr' | 'rtl';
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  sr: {
    code: 'sr',
    label: 'Srpski',
    htmlLang: 'sr-Latn-RS',
    cyrillicHrefLang: 'sr-Cyrl-RS',
    dir: 'ltr',
  },
  en: { code: 'en', label: 'English', htmlLang: 'en', dir: 'ltr' },
};

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function isScript(value: string | undefined): value is Script {
  return !!value && (SCRIPTS as readonly string[]).includes(value);
}

/**
 * The locales a reader is offered, which is not the same as the locales the
 * platform can serve.
 *
 * Everything English needs is in place: the catalogue in `messages/en.json`,
 * the `/en/...` routing, the Payload locale, and a sitemap that lists an
 * English alternate for each document that has one. What is missing is the
 * documents. Not one page, post, glossary entry or course has English text,
 * so a language switch offered to a reader led to a 404 on every article and
 * told a search engine about pages that are not there.
 *
 * So the switch is not shown and no English hreflang is emitted. Add `'en'`
 * here on the day the first English document is published; nothing else has
 * to change.
 */
export const OFFERED_LOCALES: readonly Locale[] = ['sr'];

/** Locales other than the default carry their code as the first path segment. */
export const PREFIXED_LOCALES: readonly Locale[] = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

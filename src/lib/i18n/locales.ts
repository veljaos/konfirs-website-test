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
 * The locales a reader is offered.
 *
 * English is offered: the catalogue in `messages/en.json`, the `/en/...`
 * routing, the Payload locale and the English pages are all in place. It is
 * not offered everywhere, and that is the point of the rule below rather
 * than of this list: a language appears in the switch only where the page
 * in front of the reader exists in it, so the switch never leads to a 404.
 * See `src/lib/i18n/available.ts`.
 */
export const OFFERED_LOCALES: readonly Locale[] = ['sr', 'en'];

/**
 * The language switch's own list: one entry per thing a reader can choose,
 * which is a locale and, for Serbian, a script.
 *
 * Each label is written in its own language and is never translated. A
 * reader looking for English does not read Serbian to find it, and a reader
 * who landed on the English page and wants Cyrillic reads "Српски".
 */
export const LANGUAGE_CHOICES = [
  {
    key: 'sr-lat',
    locale: 'sr',
    script: 'lat',
    label: 'Srpski (latinica)',
    short: 'Srpski',
    code: 'SR',
    hrefLang: 'sr-Latn-RS',
  },
  {
    key: 'sr-cir',
    locale: 'sr',
    script: 'cir',
    label: 'Српски (ћирилица)',
    short: 'Српски',
    code: 'СР',
    hrefLang: 'sr-Cyrl-RS',
  },
  {
    key: 'en',
    locale: 'en',
    script: 'lat',
    label: 'English',
    short: 'English',
    code: 'EN',
    hrefLang: 'en',
  },
] as const satisfies readonly {
  key: string;
  locale: Locale;
  script: Script;
  /** The whole name, in the menu. */
  label: string;
  /** The name on the control itself, where there is less room. */
  short: string;
  /**
   * Two letters, for the header, where the control shares one row with the
   * navigation and the buttons. The Intelligence header has five links and
   * ran onto a second line at 1440 px with the name spelled out.
   */
  code: string;
  hrefLang: string;
}[];

export type LanguageChoice = (typeof LANGUAGE_CHOICES)[number];

/** Locales other than the default carry their code as the first path segment. */
export const PREFIXED_LOCALES: readonly Locale[] = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

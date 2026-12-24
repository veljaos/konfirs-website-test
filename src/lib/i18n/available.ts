import { cache } from 'react';
import { permanentRedirect, redirect } from 'next/navigation';
import {
  DEFAULT_LOCALE,
  LANGUAGE_CHOICES,
  LOCALES,
  OFFERED_LOCALES,
  type Locale,
  type Script,
} from './locales';
import { localePath, withScript } from './paths';
import { addressesOn, type PathByLocale } from './addresses';
import { nearestEnglish, serbianOnly } from './serbian-only';
import { CODE_ROUTES, isCodeRendered, type CodeRoute } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';

/**
 * Which languages the page in front of the reader actually exists in.
 *
 * The rule is Veljko's and it is short: a language appears in the switch
 * only where that page has a version in it, so the switch never leads to a
 * 404. That is not a property of the platform, it is a property of each
 * page, which is why this is asked per request rather than configured once.
 *
 * Three kinds of address, three answers:
 *
 * A page written in code -- the questionnaire, the calendar, the search --
 * says its own words out of `messages/<locale>.json`, and both catalogues
 * are complete. Every offered language, at the same path.
 *
 * A page or a document an editor wrote exists in a language only when
 * somebody typed that language into it, which `addresses.ts` knows.
 *
 * Anything else -- an address no document answers -- offers the language it
 * is being read in and nothing else.
 */
export interface LanguageOption {
  key: string;
  label: string;
  short: string;
  /** Two letters, for the control in the header. */
  code: string;
  hrefLang: string;
  href: string;
  current: boolean;
}

function isCodeRoute(value: string | undefined): value is CodeRoute {
  return !!value && (CODE_ROUTES as readonly string[]).includes(value);
}

/** The address without its language prefix, and without the query. */
function withoutLocale(path: string): string {
  const bare = path.split('?')[0] ?? '/';
  for (const code of LOCALES) {
    if (code === DEFAULT_LOCALE) continue;
    if (bare === `/${code}`) return '/';
    if (bare.startsWith(`/${code}/`)) return bare.slice(code.length + 1);
  }
  return bare;
}

/** The nearest page when it is a route in code and not a row: the catalogue. */
function nearestCode(site: SiteKey, serbian: string): string {
  const nearest = nearestEnglish(site, serbian);
  return isCodeRendered(site, nearest) ? nearest : '/';
}

/** Said in the address of a page a reader was brought to from a Serbian one. */
export const FROM_PARAM = 'from';

export const cameFromSerbian = (path: string, locale: Locale): boolean =>
  locale !== DEFAULT_LOCALE &&
  new URLSearchParams(path.split('?')[1] ?? '').get(FROM_PARAM) === 'sr';

function queryOf(path: string): string {
  const query = path.split('?')[1];
  return query ? `?${query}` : '';
}

/** The address in each language, for one that a row answers at. */
async function written(site: SiteKey, path: string): Promise<PathByLocale | null> {
  const all = await addressesOn(site);
  // The Serbian address first: two rows can share a word in two languages.
  const found =
    all.find((one) => one.paths[DEFAULT_LOCALE] === path) ??
    all.find((one) => Object.values(one.paths).includes(path));
  return found?.paths ?? null;
}

async function pathsFor(site: SiteKey, locale: Locale, path: string): Promise<PathByLocale> {
  const rest = withoutLocale(path);
  const [first] = rest.split('/').filter(Boolean);

  const row = await written(site, rest);
  if (row) return row;
  // A code route, its index page, and everything under the account.
  if (isCodeRoute(first) && isCodeRendered(site, rest)) {
    const everywhere: PathByLocale = {};
    for (const code of OFFERED_LOCALES) {
      if (code === DEFAULT_LOCALE || !serbianOnly(site, rest)) everywhere[code] = rest;
    }
    return everywhere;
  }
  return { [locale]: rest };
}

/**
 * The switch's options for this request, or none at all when there is no
 * choice to make: one option is not a menu.
 */
/**
 * The addresses one page has, per language, counting only a language the
 * page is really written in.
 *
 * `languageOptions` uses it to draw the switch. The page itself uses it to
 * answer a different question: somebody has asked for `/en/…` of a page that
 * has no English, so there is nothing to serve under that address.
 */
export const localePaths = cache(
  async (site: SiteKey, locale: Locale, path: string): Promise<PathByLocale> =>
    pathsFor(site, locale, path),
);

export const languageOptions = cache(
  async (
    site: SiteKey,
    locale: Locale,
    script: Script,
    path: string,
  ): Promise<LanguageOption[]> => {
    const byLocale = await pathsFor(site, locale, path);
    const query = queryOf(path);

    const options: LanguageOption[] = [];
    for (const choice of LANGUAGE_CHOICES) {
      if (!OFFERED_LOCALES.includes(choice.locale)) continue;
      const here = byLocale[choice.locale];
      let href: string;
      if (here !== undefined) {
        const target = localePath(`${here}${query}`, choice.locale);
        href = choice.locale === 'sr' ? withScript(target, choice.script) : target;
      } else {
        // The page is not in this language. The menu still has the language,
        // and takes the reader to the nearest page that is, which says so.
        const serbian = byLocale[DEFAULT_LOCALE];
        if (serbian === undefined) continue;
        const nearest = (await written(site, nearestEnglish(site, serbian)))?.[choice.locale];
        href = `${localePath(nearest ?? nearestCode(site, serbian), choice.locale)}?${FROM_PARAM}=sr`;
      }
      options.push({
        key: choice.key,
        label: choice.label,
        short: choice.short,
        code: choice.code,
        hrefLang: choice.hrefLang,
        href,
        current: choice.locale === locale && (choice.locale !== 'sr' || choice.script === script),
      });
    }

    return options.length > 1 ? options : [];
  },
);

/**
 * At the top of every page a row makes: is this address the right one for
 * the language it is asked in?
 *
 * A page nobody has translated would answer with Serbian under an English
 * address, a second address for one page. So the reader is taken to the
 * Serbian one. An English page asked for at its Serbian address moves for
 * good to its own.
 */
export async function keepToLanguage(site: SiteKey, locale: Locale, path: string): Promise<void> {
  if (locale === DEFAULT_LOCALE) return;
  const paths = await localePaths(site, locale, path);
  const here = paths[locale];
  if (here === undefined) redirect(localePath(paths[DEFAULT_LOCALE] ?? path, DEFAULT_LOCALE));
  if (here !== path) permanentRedirect(localePath(here, locale));
}

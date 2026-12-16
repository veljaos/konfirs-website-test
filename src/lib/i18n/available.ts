import { cache } from 'react';
import {
  DEFAULT_LOCALE,
  LANGUAGE_CHOICES,
  LOCALES,
  OFFERED_LOCALES,
  type Locale,
  type Script,
} from './locales';
import { localePath, withScript } from './paths';
import { payloadClient } from '@/lib/payload/client';
import { COLLECTION_PATHS } from '@/lib/seo/sitemap';
import { CODE_ROUTES, type CodeRoute } from '@/lib/routes';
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
 * somebody typed that language into it. Payload would happily fall back to
 * Serbian and answer in English with Serbian words; asked with
 * `locale: 'all'` it tells the truth instead, and the answer also carries
 * that locale's own slug, which is often a different word: `/za-strance` is
 * `/en/for-foreigners`, and a switch that only swapped the prefix sent the
 * reader to a page that is not there.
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

type PathByLocale = Partial<Record<Locale, string>>;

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

function queryOf(path: string): string {
  const query = path.split('?')[1];
  return query ? `?${query}` : '';
}

/** Every offered language, at one address: what a page written in code is. */
function everywhere(path: string): PathByLocale {
  const out: PathByLocale = {};
  for (const code of OFFERED_LOCALES) out[code] = path;
  return out;
}

/** The locales a localized string field really has, with their own value. */
function slugsOf(doc: Record<string, unknown>): PathByLocale {
  const slugs = doc.slug as Record<string, unknown> | undefined;
  const titles = doc.title as Record<string, unknown> | undefined;
  const names = doc.name as Record<string, unknown> | undefined;
  const out: PathByLocale = {};
  for (const code of OFFERED_LOCALES) {
    const slug = slugs?.[code];
    const written = titles?.[code] ?? names?.[code];
    if (typeof slug !== 'string' || slug.trim() === '') continue;
    if (typeof written !== 'string' || written.trim() === '') continue;
    out[code] = slug;
  }
  return out;
}

/**
 * One document in every locale it has, found by the slug the reader used in
 * the locale they are reading. Two queries: one to turn a slug into an id,
 * one to read that id in every locale at once.
 */
async function documentLocales(
  collection: string,
  slug: string,
  locale: Locale,
  site: SiteKey | null,
): Promise<PathByLocale | null> {
  const payload = await payloadClient();
  const conditions: Record<string, unknown>[] = [{ slug: { equals: slug } }];
  if (site) conditions.push({ site: { equals: site } });

  const idIn = async (readIn: Locale): Promise<string | number | undefined> => {
    const found = await payload
      .find({
        collection: collection as never,
        where: { and: conditions } as never,
        locale: readIn,
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null);
    return (found?.docs[0] as { id?: string | number } | undefined)?.id;
  };

  // A slug is localized, so a search in the reader's locale finds the page
  // only when that locale has its own slug. An English reader is often on a
  // Serbian address, because an untranslated page falls back and renders;
  // then the page has to be found by the default locale's slug, or the
  // switch would offer the reader only the language they are already in and
  // no way back. This is the same fallback `pageBySlug` does when it serves
  // the page.
  const id =
    (await idIn(locale)) ?? (locale === DEFAULT_LOCALE ? undefined : await idIn(DEFAULT_LOCALE));
  if (id === undefined) return null;

  const everyLocale = await payload
    .findByID({
      collection: collection as never,
      id,
      locale: 'all',
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null);
  if (!everyLocale) return null;

  const slugs = slugsOf(everyLocale as unknown as Record<string, unknown>);
  return Object.keys(slugs).length > 0 ? slugs : null;
}

async function pathsFor(site: SiteKey, locale: Locale, path: string): Promise<PathByLocale> {
  const rest = withoutLocale(path);
  const segments = rest.split('/').filter(Boolean);
  const here: PathByLocale = { [locale]: rest };

  // The home page is a `pages` document whose slug is `pocetna`.
  if (segments.length === 0) {
    const slugs = await documentLocales('pages', 'pocetna', locale, site);
    return slugs ? everywhereIn(slugs, () => '/') : here;
  }

  const [first] = segments;
  const under = COLLECTION_PATHS.find((entry) => entry.prefix === `/${first ?? ''}`);
  if (under && segments.length > 1) {
    const slug = segments.slice(1).join('/');
    const slugs = await documentLocales(under.collection, slug, locale, under.site ? null : site);
    return slugs ? everywhereIn(slugs, (value) => `${under.prefix}/${value}`) : here;
  }

  // A code route, its index page, and everything under the account.
  if (isCodeRoute(first)) return everywhere(rest);

  const slugs = await documentLocales('pages', segments.join('/'), locale, site);
  return slugs ? everywhereIn(slugs, (value) => `/${value}`) : here;
}

function everywhereIn(slugs: PathByLocale, toPath: (slug: string) => string): PathByLocale {
  const out: PathByLocale = {};
  for (const [code, slug] of Object.entries(slugs)) {
    if (slug) out[code as Locale] = toPath(slug);
  }
  return out;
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

    const options = LANGUAGE_CHOICES.filter(
      (choice) => OFFERED_LOCALES.includes(choice.locale) && byLocale[choice.locale] !== undefined,
    ).map((choice) => {
      const target = `${byLocale[choice.locale] ?? '/'}${query}`;
      const href = localePath(target, choice.locale);
      return {
        key: choice.key,
        label: choice.label,
        short: choice.short,
        code: choice.code,
        hrefLang: choice.hrefLang,
        href: choice.locale === 'sr' ? withScript(href, choice.script) : href,
        current: choice.locale === locale && (choice.locale !== 'sr' || choice.script === script),
      };
    });

    return options.length > 1 ? options : [];
  },
);

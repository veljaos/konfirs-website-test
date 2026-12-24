import { cache } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { addressesOn, COLLECTION_PATHS } from '@/lib/i18n/addresses';
import { localePath } from '@/lib/i18n/paths';
import { serbianOnly } from '@/lib/i18n/serbian-only';
import { bare } from './address';

export { bare };
import { retiredTo } from '@/lib/retired-paths';
import { CODE_ROUTES, isCodeRendered, serves, type CodeRoute } from '@/lib/routes';
import { redirectRows } from '@/lib/redirects';
import { follow } from '@/lib/seo/moves';
import { SITE_KEYS, siteOrigin, type SiteKey } from '@/lib/site';

/**
 * Does this address answer on this host, for a visitor?
 *
 * Round 8's crawl found four links into nothing: the footer pointed at two
 * pages that are deliberately unpublished, a term pointed at one that is
 * still a draft, and a button on O nama pointed at a page only Intelligence
 * has. None of them was a typo. Each was a correct link to a page that is
 * not there yet, and a link that answers 404 is worse than no link: the
 * reader does not learn that the page is coming, they learn that the site
 * is broken.
 *
 * So a link is checked before it is drawn. The text stays, the link goes.
 *
 * What counts as answering: a route the host serves and that renders at
 * that depth, or a published document at that address. A draft, a page on
 * another host, and an address nobody wrote all read the same here, which
 * is right, because they read the same to a visitor.
 */

/**
 * What a host answers at in one language: every address of a page, in any
 * language, and the one it has in this language.
 *
 * A link is written once in the admin, with the Serbian address, and an
 * English reader gets the English one out of it. A page that has no English
 * is not in the English list at all, so nothing in English points at it.
 */
export const pathsOn = cache(
  async (site: SiteKey, locale: Locale): Promise<Map<string, string>> => {
    const out = new Map<string, string>([['/', '/']]);
    for (const route of CODE_ROUTES) {
      const path = `/${route}`;
      if (!serves(site, route) || !isCodeRendered(site, route)) continue;
      if (locale !== DEFAULT_LOCALE && serbianOnly(site, path)) continue;
      out.set(path, path);
    }
    for (const { paths } of await addressesOn(site)) {
      const here = paths[locale];
      if (here === undefined) continue;
      for (const path of Object.values(paths)) if (!out.has(path)) out.set(path, here);
      out.set(here, here);
    }
    // An address that has moved still leads to its page, and straight to it.
    for (const row of await redirectRows(site)) {
      const end = follow([row], row.from)?.to;
      const here = end === undefined ? undefined : out.get(bare(end));
      if (here !== undefined && !out.has(bare(row.from))) out.set(bare(row.from), here);
    }
    return out;
  },
);

/** The page an address leads to in this language, or null. */
function target(live: Map<string, string>, path: string, site: SiteKey, locale: Locale) {
  const asked = bare(path);
  const moved = retiredTo(asked) ?? asked;
  const found = live.get(moved);
  if (found !== undefined) return found;
  /*
   * A child of a route that answers in code rather than from a row:
   * /provera/<number>, /programi/<slug>, /kupovina/<slug>. Those have
   * nothing to look up, so the route's own rule decides.
   */
  const first = (moved.split('/')[1] ?? '') as CodeRoute;
  const inCode =
    (CODE_ROUTES as readonly string[]).includes(first) &&
    serves(site, first) &&
    isCodeRendered(site, moved) &&
    !COLLECTION_PATHS.some((one) => one.prefix === `/${first}`) &&
    (locale === DEFAULT_LOCALE || !serbianOnly(site, moved));
  return inCode ? moved : null;
}

/**
 * The address as it was typed in Serbian, and the page's own one in English.
 * A full one gets the host as it is today: a database filled while the site
 * was http still holds `http://`, and each such link is a redirect.
 */
function drawn(value: string, to: string, locale: Locale): string {
  const typed = /^https?:\/\/[^/?#]+/i.exec(value)?.[0] ?? '';
  const host = typed ? hostOf(typed) : null;
  const origin = host ? siteOrigin(host) : typed;
  if (locale === DEFAULT_LOCALE) return `${origin}${value.slice(typed.length)}`;
  const rest = /[?#].*$/.exec(value)?.[0] ?? '';
  return `${origin}${localePath(to, locale)}${rest}`;
}

/** The host an address belongs to, for a link written as a full URL. */
function hostOf(href: string): SiteKey | null {
  try {
    const { hostname } = new URL(href);
    const first = hostname.split('.')[0] ?? '';
    if (!/(^|\.)konfirs\.(com|localhost)$/.test(hostname)) return null;
    if (first === 'www' || first === 'konfirs') return 'www';
    return (SITE_KEYS as readonly string[]).includes(first) ? (first as SiteKey) : null;
  } catch {
    return null;
  }
}

/**
 * The href to draw, or null when there is nothing at the other end.
 *
 * Anything that is not ours is left alone: an outside address, a mail link,
 * an anchor on the page itself. What is checked is our own addresses, on
 * our own five hosts.
 *
 * An address that is retired is checked where it redirects to, so a link
 * somebody wrote before a page moved still works and still draws.
 */
export async function liveHref(
  href: string | null | undefined,
  site: SiteKey,
  locale: Locale,
): Promise<string | null> {
  const value = (href ?? '').trim();
  if (!value) return null;
  if (value.startsWith('#')) return value;

  let onSite = site;
  let path = value;

  if (/^[a-z]+:/i.test(value)) {
    const host = hostOf(value);
    if (!host) return value;
    onSite = host;
    try {
      path = new URL(value).pathname;
    } catch {
      return value;
    }
  } else if (!value.startsWith('/')) {
    return value;
  }

  const to = target(await pathsOn(onSite, locale), path, onSite, locale);
  return to === null ? null : drawn(value, to, locale);
}

/**
 * The same value back, with every dead internal `href` taken out.
 *
 * A block from the admin is a tree of fields, and the links in it are all
 * called `href`: a hero's two actions, a card's link, the line under an
 * answer. Walking the tree once is less code and fewer places to forget
 * than checking at each of the forty call sites, and it means a link added
 * to a block next year is checked without anybody remembering to.
 *
 * What happens to a dead one is up to whoever draws it, and the components
 * already agree: a link with no address is not drawn. For a word in a
 * sentence the word stays, and for a button the button goes, which is the
 * right pair. A button that looks like a button and does nothing is a trap.
 */
export async function withLiveLinks<T>(value: T, site: SiteKey, locale: Locale): Promise<T> {
  const found: string[] = [];
  gather(value, found);
  if (!found.length) return value;

  const checked = new Map<string, string | null>();
  await Promise.all(
    [...new Set(found)].map(async (href) => {
      checked.set(href, await liveHref(href, site, locale));
    }),
  );

  return replace(value, checked, locale) as T;
}

/** A row of a list whose own link has no page at the other end. */
function leadsNowhere(row: unknown, checked: Map<string, string | null>): boolean {
  if (!row || typeof row !== 'object' || 'blockType' in row) return false;
  const own = row as Record<string, unknown>;
  const links = [own, own.link, own.cta]
    .map((one) => (one as Record<string, unknown> | null | undefined)?.href)
    .filter((href): href is string => typeof href === 'string' && href.trim() !== '');
  return links.length > 0 && links.every((href) => checked.get(href) === null);
}

function gather(value: unknown, out: string[], depth = 0): void {
  if (depth > 12 || !value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const one of value) gather(one, out, depth + 1);
    return;
  }
  for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
    if (key === 'href' && typeof one === 'string' && one.trim() !== '') out.push(one);
    else gather(one, out, depth + 1);
  }
}

function replace(
  value: unknown,
  checked: Map<string, string | null>,
  locale: Locale,
  depth = 0,
): unknown {
  if (depth > 12 || !value || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return (
      value
        // A card that is about a page with no English is not a card an
        // English reader can use, so it goes with its link.
        .filter((one) => locale === DEFAULT_LOCALE || !leadsNowhere(one, checked))
        .map((one) => replace(one, checked, locale, depth + 1))
    );
  }

  const out: Record<string, unknown> = {};
  for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
    if (key === 'href' && typeof one === 'string' && checked.has(one)) {
      const live = checked.get(one) ?? null;
      if (live !== null) out[key] = live;
      continue;
    }
    out[key] = replace(one, checked, locale, depth + 1);
  }
  return out;
}

/**
 * A check that needs no further waiting, for a renderer that cannot.
 *
 * The rich-text renderer walks the document itself and hands each node to a
 * converter, which has nowhere to put an `await`. So the host's addresses
 * are read once, before the walk, and the converter asks this.
 *
 * It answers for this host only. A link written as a full address to one of
 * the other four is left exactly as it was, because reading five hosts'
 * addresses to check one sentence costs more than the mistake it would
 * catch; those links are almost always a host's front page.
 */
export async function linkChecker(
  site: SiteKey,
  locale: Locale,
): Promise<(href: string | null | undefined) => string | null> {
  const live = await pathsOn(site, locale);

  return (href) => {
    const value = (href ?? '').trim();
    if (!value) return null;
    if (!value.startsWith('/')) return value;

    const to = target(live, value, site, locale);
    return to === null ? null : drawn(value, to, locale);
  };
}

import { cache } from 'react';
import type { Payload } from 'payload';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { bare } from './address';
import { payloadClient } from '@/lib/payload/client';

export { bare };
import { retiredTo } from '@/lib/retired-paths';
import { CODE_ROUTES, isCodeRendered, serves, type CodeRoute } from '@/lib/routes';
import { COLLECTION_PATHS } from '@/lib/seo/sitemap';
import { SITE_KEYS, type SiteKey } from '@/lib/site';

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

/** The addresses every host answers at, whatever is in the database. */
const ALWAYS: string[] = ['/'];

/**
 * The paths a host answers at, read once per request.
 *
 * `cache` is React's per-request cache, so a page with forty links asks the
 * database once and the footer, the blocks and the related lists all share
 * the answer.
 */
export const pathsOn = cache(async (site: SiteKey, locale: Locale): Promise<Set<string>> => {
  const payload = await payloadClient();
  const out = await collect(payload, site, locale);

  /*
   * In English, the Serbian address answers too.
   *
   * A page that has an English version carries its own slug there, and the
   * page is read at both: /en/about and /en/o-nama both answer, because
   * Payload falls back to the Serbian slug for a row nobody translated.
   * Reading only the English slugs made this file stricter than the
   * application, and six footer links on /en lost their address for no
   * reason. So both are counted.
   */
  if (locale !== DEFAULT_LOCALE) {
    for (const path of await collect(payload, site, DEFAULT_LOCALE)) out.add(path);
  }
  return out;
});

async function collect(payload: Payload, site: SiteKey, locale: Locale): Promise<Set<string>> {
  const out = new Set<string>(ALWAYS);

  for (const route of CODE_ROUTES) {
    if (serves(site, route) && isCodeRendered(site, route)) out.add(`/${route}`);
  }

  const pages = await payload
    .find({
      collection: 'pages',
      where: { and: [{ site: { equals: site } }, { _status: { equals: 'published' } }] },
      locale,
      limit: 1000,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    .catch(() => null);

  for (const row of (pages?.docs ?? []) as { slug?: unknown }[]) {
    const slug = typeof row.slug === 'string' ? row.slug : '';
    if (!slug) continue;
    out.add(slug === 'pocetna' ? '/' : `/${slug}`);
  }

  for (const { collection, prefix, route, site: fixed } of COLLECTION_PATHS) {
    if (route && !serves(site, route)) continue;
    if (fixed && fixed !== site) continue;

    const found = await payload
      .find({
        collection: collection as never,
        where: {
          and: [
            ...(fixed ? [] : [{ site: { equals: site } }]),
            { _status: { equals: 'published' } },
          ],
        },
        locale,
        limit: 2000,
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
      .catch(() => null);

    for (const row of (found?.docs ?? []) as { slug?: unknown }[]) {
      const slug = typeof row.slug === 'string' ? row.slug : '';
      if (slug) out.add(`${prefix}/${slug}`);
    }
  }

  return out;
}

/** The host an address belongs to, for a link written as a full URL. */
function hostOf(href: string): SiteKey | null {
  try {
    const { hostname } = new URL(href);
    const first = hostname.split('.')[0] ?? '';
    if (first === 'www' || hostname === 'konfirs.com') return 'www';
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

  const asked = bare(path);
  const target = retiredTo(asked) ?? asked;

  const live = await pathsOn(onSite, locale);
  if (live.has(target)) return value;

  /*
   * A child of a route that answers in code rather than from a row:
   * /provera/<number>, /programi/<slug>, /kupovina/<slug>. Those have
   * nothing to look up, so the route's own rule decides.
   */
  const first = (target.split('/')[1] ?? '') as CodeRoute;
  if (
    (CODE_ROUTES as readonly string[]).includes(first) &&
    serves(onSite, first) &&
    isCodeRendered(onSite, target) &&
    !COLLECTION_PATHS.some((one) => one.prefix === `/${first}`)
  ) {
    return value;
  }

  return null;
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

  return replace(value, checked) as T;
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

function replace(value: unknown, checked: Map<string, string | null>, depth = 0): unknown {
  if (depth > 12 || !value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((one) => replace(one, checked, depth + 1));

  const out: Record<string, unknown> = {};
  for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
    if (key === 'href' && typeof one === 'string' && checked.has(one)) {
      const live = checked.get(one) ?? null;
      if (live !== null) out[key] = live;
      continue;
    }
    out[key] = replace(one, checked, depth + 1);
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

    const asked = bare(value);
    const target = retiredTo(asked) ?? asked;
    if (live.has(target)) return value;

    const first = (target.split('/')[1] ?? '') as CodeRoute;
    if (
      (CODE_ROUTES as readonly string[]).includes(first) &&
      serves(site, first) &&
      isCodeRendered(site, target) &&
      !COLLECTION_PATHS.some((one) => one.prefix === `/${first}`)
    ) {
      return value;
    }
    return null;
  };
}

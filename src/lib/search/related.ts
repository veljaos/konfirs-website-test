import type { Payload } from 'payload';
import { SOURCES } from './documents';
import { embedTexts, embeddingsConfigured } from './embed';
import { nearestPassages, vectorsReady } from './vectors';
import { besideIt, servicePage } from '@/lib/links/neighbours';
import type { Locale } from '@/lib/i18n/locales';
import { SITE_KEYS, type SiteKey } from '@/lib/site';

/**
 * What goes under a text, as "Povezano".
 *
 * Round 7c's rule, in one function: what an editor chose wins, and where
 * nothing is chosen the three nearest by meaning are offered, this host
 * first. A page therefore always has somewhere to go next, and an editor
 * who disagrees with the machine only has to name three pages.
 *
 * Nothing here writes to the document. The picked pages are a field the
 * editor filled; the nearest are worked out when the page is built and are
 * never stored, so they follow the content as it changes.
 */
export interface RelatedPage {
  title: string;
  path: string;
  site: SiteKey;
  /** True when an editor chose it, which is what the page says nothing about. */
  chosen: boolean;
  /** A row of the price list, so the link says that it is a price. */
  price?: boolean;
}

/** Where a row of a collection is read. */
function pathOf(collection: string, slug: string): string | null {
  const source = SOURCES.find((one) => one.collection === collection);
  if (!source) return null;
  if (!slug) return null;
  return source.prefix ? `${source.prefix}/${slug}` : slug === 'home' ? '/' : `/${slug}`;
}

/** The pages an editor named, in the order they named them. */
export function chosenRelated(row: Record<string, unknown>, fallbackSite: SiteKey): RelatedPage[] {
  const picked = Array.isArray(row.related) ? row.related : [];
  const out: RelatedPage[] = [];

  for (const entry of picked) {
    // A polymorphic relationship comes back as { relationTo, value }, and
    // `value` is the whole document at depth 1 or its id at depth 0.
    const one = entry as { relationTo?: unknown; value?: unknown };
    const collection = String(one.relationTo ?? '');
    const doc = one.value;
    if (!doc || typeof doc !== 'object') continue;

    const fields = doc as Record<string, unknown>;
    // A page an editor chose before publishing it is not a page to offer.
    if (fields._status === 'draft') continue;
    const source = SOURCES.find((two) => two.collection === collection);
    const title = String(fields[source?.titleField ?? 'title'] ?? '');
    const path = pathOf(collection, String(fields.slug ?? ''));
    if (!title || !path) continue;

    out.push({
      title,
      path,
      site: (typeof fields.site === 'string' ? fields.site : fallbackSite) as SiteKey,
      chosen: true,
    });
  }
  return out;
}

/**
 * The pages to show under this one: the service it belongs to, and two or
 * three neighbours.
 *
 * The neighbours are the ones an editor chose, all of them. Where nothing is
 * chosen they are the three nearest by meaning, the text's own host before
 * the others, and where meaning is not running, the ones of the same kind
 * and topic. Never the page itself.
 */
export async function relatedFor(
  payload: Payload,
  row: Record<string, unknown>,
  options: { site: SiteKey; locale: Locale; path: string; text: string; limit?: number },
): Promise<RelatedPage[]> {
  const limit = options.limit ?? 3;
  const chosen = chosenRelated(row, options.site);
  const near = chosen.length ? [] : await nearest(payload, options, limit);
  const beside =
    chosen.length || near.length >= 2 ? [] : await besideIt(payload, row, { ...options, limit });
  const service = await servicePage(options);

  const seen = new Set([`${options.site}:${clean(options.path)}`]);
  const out: RelatedPage[] = [];
  for (const one of [
    ...(service ? [service] : []),
    ...chosen,
    ...[...near, ...beside].slice(0, limit + 1),
  ]) {
    const id = `${one.site}:${clean(one.path)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(one);
  }
  // The limit is for what we guess, never for what an editor chose.
  return chosen.length ? out : out.slice(0, limit + (service ? 1 : 0));
}

const clean = (value: string) => value.split('#')[0]?.replace(/\/+$/, '') ?? '';

async function nearest(
  payload: Payload,
  options: { site: SiteKey; locale: Locale; path: string; text: string },
  limit: number,
): Promise<RelatedPage[]> {
  const text = options.text.trim();
  if (!text || !embeddingsConfigured() || !(await vectorsReady(payload))) return [];

  const embedded = await embedTexts([text]);
  const vector = embedded?.[0];
  if (!vector) return [];

  const found = await nearestPassages(payload, vector, {
    sites: [...SITE_KEYS],
    locale: options.locale,
    limit: 12,
  });
  const usable = found.filter(
    (one) => !(one.site === options.site && clean(one.path) === clean(options.path)),
  );
  const mine = usable.filter((one) => one.site === options.site);
  const rest = usable.filter((one) => one.site !== options.site);
  const seen = new Set<string>();
  const out: RelatedPage[] = [];
  for (const one of [...mine, ...rest]) {
    const id = `${one.site}:${clean(one.path)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ title: one.title, path: clean(one.path), site: one.site, chosen: false });
    if (out.length >= limit) break;
  }
  return out;
}

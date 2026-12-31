import type { Payload } from 'payload';
import type { Locale } from '@/lib/i18n/locales';
import type { RelatedPage } from '@/lib/search/related';
import type { SiteKey } from '@/lib/site';
import { pathsOn } from './exists';

/**
 * The rows of the price list that belong on this page.
 *
 * Which page speaks about which service is written on the service, in the
 * admin, as Serbian addresses. An English page is the same page here.
 */
export async function pricedHere(
  payload: Payload,
  options: { site: SiteKey; locale: Locale; path: string },
): Promise<RelatedPage[]> {
  const { site, locale } = options;
  if (site !== 'www') return [];
  const live = await pathsOn(site, locale);
  const list = live.get('/cenovnik');
  if (!list) return [];
  const here = live.get(options.path) ?? options.path;
  const { docs } = await payload.find({
    collection: 'servicePrices',
    where: { and: [{ active: { not_equals: false } }, { site: { equals: 'www' } }] },
    locale,
    sort: '_order',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return (docs as unknown as Record<string, unknown>[])
    .filter((row) =>
      (Array.isArray(row.linkedFrom) ? (row.linkedFrom as unknown[]) : []).some(
        (one) => live.get(String(one).trim()) === here,
      ),
    )
    .map((row) => ({
      title: String(row.name ?? ''),
      path: `${list}#usluga-${String(row.slug ?? '')}`,
      site,
      chosen: true,
      price: true,
    }))
    .filter((one) => one.title);
}

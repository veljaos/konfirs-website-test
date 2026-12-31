import type { Purchase } from '@/lib/commerce/place';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/locales';
import { groupIsFull } from './enrol';
import { offeredOnly } from './samples';
import { payloadClient } from '@/lib/payload/client';
import type { PriceRow } from '@/lib/prices/model';
import { partsOf, pricesOf } from '@/lib/prices/store';

export async function trainingBySlugForWrite(slug: string) {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'courses',
    where: {
      and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }, ...offeredOnly()],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs[0] as unknown as Record<string, unknown> | undefined;
}

export interface Sellable {
  what: Exclude<Purchase, { kind: 'subscription' }>;
  /** The title in every language it is written in, for the page. */
  titles: Partial<Record<Locale, string>>;
  rows: PriceRow[];
}

/** A training, or several of them together, by the address it is bought at. */
export async function sellableBySlug(slug: string): Promise<Sellable | null> {
  const payload = await payloadClient();
  const course = await trainingBySlugForWrite(slug);
  if (course) {
    if (course.pricing !== 'paid' || course.comingSoon === true) return null;
    if (await groupIsFull(payload, course)) return null;
    const title = String(course.title ?? '');
    return {
      what: { kind: 'course', id: course.id as number, title },
      titles: { [DEFAULT_LOCALE]: title },
      rows: await pricesOf('courses', course.id as number),
    };
  }

  const { docs } = await payload.find({
    collection: 'bundles',
    where: { and: [{ slug: { equals: slug } }, { state: { equals: 'shown' } }] },
    locale: 'all',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const bundle = docs[0] as unknown as Record<string, unknown> | undefined;
  if (!bundle) return null;
  const parts = await partsOf(bundle, DEFAULT_LOCALE);
  if (!parts.length || parts.some((part) => part.kind !== 'courses' || !part.slug)) return null;
  const names = (bundle.name ?? {}) as Partial<Record<Locale, string>>;
  return {
    what: {
      kind: 'bundle',
      id: bundle.id as number,
      title: names[DEFAULT_LOCALE] ?? '',
      courses: parts.map((part) => part.id),
    },
    titles: Object.fromEntries(LOCALES.flatMap((one) => (names[one] ? [[one, names[one]]] : []))),
    rows: await pricesOf('bundles', bundle.id as number),
  };
}

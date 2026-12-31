import { cache } from 'react';
import type { Locale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { asking, ordinaryView, readPrices, type PriceView } from './store';

type Row = Record<string, unknown>;

export interface ServiceLine {
  id: number;
  slug: string;
  name: string;
  unit: string;
  online: boolean;
  explanation: string;
  price: PriceView;
}

export interface ServiceGroup {
  id: number;
  title: string;
  note: string;
  rows: ServiceLine[];
}

const words = (value: unknown): string => (typeof value === 'string' ? value : '');
const idOf = (value: unknown): unknown =>
  value && typeof value === 'object' ? (value as { id?: unknown }).id : value;

/** Where a service stands on the price list: `/cenovnik#usluga-osnivanje-firme`. */
export const serviceAnchor = (slug: string): string => `usluga-${slug}`;

/**
 * The price list of additional services, in the order it has in the admin.
 *
 * The page, the PDF and nothing else. A group with no service in it is left
 * out, so a group can be prepared before its rows are.
 */
export const serviceGroups = cache(
  async (locale: Locale, site?: string): Promise<ServiceGroup[]> => {
    const payload = await payloadClient();
    const read = async (collection: 'servicePriceGroups' | 'servicePrices', where?: object) => {
      const { docs } = await payload.find({
        collection,
        ...(where ? { where: where as never } : {}),
        sort: '_order',
        locale,
        pagination: false,
        depth: 0,
        overrideAccess: true,
      });
      return docs as unknown as Row[];
    };
    const [groups, rows, book] = await Promise.all([
      read('servicePriceGroups'),
      read('servicePrices', {
        and: [{ active: { not_equals: false } }, ...(site ? [{ site: { equals: site } }] : [])],
      }),
      readPrices(payload),
    ]);
    const ask = asking();
    return groups
      .map((group) => ({
        id: group.id as number,
        title: words(group.title),
        note: words(group.note),
        rows: rows
          .filter((row) => String(idOf(row.group)) === String(group.id))
          .map((row) => ({
            id: row.id as number,
            slug: words(row.slug) || String(row.id),
            name: words(row.name),
            unit: words(row.unit),
            online: row.online === true,
            explanation: words(row.explanation).trim(),
            price: ordinaryView(book.get(`servicePrices:${String(row.id)}`) ?? [], ask),
          })),
      }))
      .filter((group) => group.rows.length > 0);
  },
);

/** The day anything on the list was last changed, for the date on the PDF. */
export async function serviceListChanged(): Promise<string | null> {
  const payload = await payloadClient();
  const newest = await Promise.all(
    (['servicePriceGroups', 'servicePrices', 'prices'] as const).map(async (collection) => {
      const { docs } = await payload.find({
        collection,
        ...(collection === 'prices'
          ? { where: { 'item.relationTo': { equals: 'servicePrices' } } as never }
          : {}),
        sort: '-updatedAt',
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      return String((docs[0] as unknown as Row | undefined)?.updatedAt ?? '');
    }),
  );
  return newest.sort().at(-1) || null;
}

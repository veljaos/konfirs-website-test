import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionBeforeValidateHook,
  PayloadRequest,
} from 'payload';
import { ValidationError } from 'payload';
import { calendarDay } from '@/lib/time/day';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { unusual } from '@/lib/prices/model';

type Row = Record<string, unknown>;
type Ref = { relationTo: string; value: unknown };

const idOf = (value: unknown): number | string | null => {
  const one = value && typeof value === 'object' ? (value as { id?: unknown }).id : value;
  return typeof one === 'number' || (typeof one === 'string' && one) ? one : null;
};

/** The transaction of the call, without letting it change the call's own language. */
const inside = (req: PayloadRequest) => ({
  req: { transactionID: req.transactionID } as Partial<PayloadRequest>,
  overrideAccess: true,
  depth: 0,
});

/** A price that looks like a slip is refused until somebody says it is not. */
export const asksTwice: CollectionBeforeValidateHook = ({ data, originalDoc, collection, req }) => {
  if (!data) return data;
  const now = { ...((originalDoc as Row | undefined) ?? {}), ...data } as Row;
  const wrong = unusual(now as never);
  if (wrong && data.sure !== true) {
    throw new ValidationError(
      {
        collection: collection.slug,
        errors: [
          {
            path: 'amount',
            message: `${wrong} Da li ste sigurni? Ako jeste, označite „Jeste, tako treba”.`,
          },
        ],
        req,
      },
      req.t,
    );
  }
  // The yes was for this one save. The next slip is asked about again.
  return { ...data, sure: false };
};

const dan = (value: unknown): string => {
  const day = calendarDay(value as string);
  return day ? day.split('-').reverse().join('.') + '.' : '';
};

async function nameOf(req: PayloadRequest, slug: string, id: number | string): Promise<string> {
  const doc = (await req.payload
    .findByID({
      collection: slug as never,
      id,
      locale: DEFAULT_LOCALE,
      disableErrors: true,
      ...inside(req),
    })
    .catch(() => null)) as Row | null;
  return String(doc?.name ?? doc?.title ?? '');
}

/** "Baza znanja, do 3 osobe", "Bilans, od 3", "Bilans, u firmi do 10 osoba". */
export const namesItself: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const now = { ...((originalDoc as Row | undefined) ?? {}), ...data } as Row;
  const item = now.item as Ref | undefined;
  const id = idOf(item?.value);
  if (!item || id === null) return data;

  const parts = [await nameOf(req, item.relationTo, id)];
  const plan = idOf(now.plan);
  if (plan !== null) parts.push(`paket ${await nameOf(req, 'plans', plan)}`);
  const upTo = now.upTo ? ` do ${String(now.upTo)} osoba` : '';
  if (now.basis === 'group') parts.push(`grupa${upTo}`);
  else if (now.basis === 'onsite') parts.push(`u firmi${upTo}`);
  else if (Number(now.from ?? 1) > 1) parts.push(`od ${String(now.from)}`);
  if (now.validUntil) parts.push(`ranija cena do ${dan(now.validUntil)}`);
  if (now.validFrom) parts.push(`važi od ${dan(now.validFrom)}`);
  return { ...data, title: parts.join(', ') };
};

const about = (slug: string, id: unknown) => ({
  and: [{ 'item.relationTo': { equals: slug } }, { 'item.value': { equals: id } }],
});

/** Something new to sell has an empty price from its first minute, so it is on "Cene". */
export const firstPrice: CollectionAfterChangeHook = async ({
  doc,
  operation,
  collection,
  req,
  context,
}) => {
  if (operation !== 'create' || context.prices === false) return doc;
  await req.payload.create({
    collection: 'prices',
    data: {
      item: { relationTo: collection.slug, value: (doc as Row).id },
      kind: 'amount',
    } as never,
    ...inside(req),
  });
  return doc;
};

/** The names of the prices follow the name of the thing. */
export const renamePrices: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  collection,
  req,
}) => {
  if (operation !== 'update' || (req.locale && req.locale !== DEFAULT_LOCALE)) return doc;
  const said = (one: Row | undefined) => one?.name ?? one?.title;
  if (said(doc as Row) === said(previousDoc as Row)) return doc;
  const { docs } = await req.payload.find({
    collection: 'prices',
    where: about(collection.slug, (doc as Row).id) as never,
    pagination: false,
    ...inside(req),
  });
  for (const one of docs) {
    await req.payload.update({
      collection: 'prices',
      id: one.id,
      data: { sure: true } as never,
      ...inside(req),
    });
  }
  return doc;
};

export const dropPrices: CollectionBeforeDeleteHook = async ({ id, collection, req }) => {
  await req.payload.delete({
    collection: 'prices',
    where: {
      or: [
        about(collection.slug, id),
        ...(collection.slug === 'plans' ? [{ plan: { equals: id } }] : []),
      ],
    } as never,
    ...inside(req),
  });
};

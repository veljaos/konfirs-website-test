import { cache } from 'react';
import type { Payload } from 'payload';
import type { Locale } from '@/lib/i18n/locales';
import { planOpen } from '@/lib/legal/gates';
import { payloadClient } from '@/lib/payload/client';
import { forReader } from '@/lib/request-context';
import { indexable } from '@/lib/seo/indexable';
import { calendarDay, today } from '@/lib/time/day';
import {
  forClient,
  freeForClient,
  ordinary,
  regular,
  steps,
  whole,
  type Asking,
  type Figure,
  type Period,
  type PriceRow,
} from './model';

/**
 * The prices, read from the database and handed to the rules in `model.ts`.
 *
 * All of them at once, once per request: there are a few hundred at most,
 * and a page that shows a price list wants most of what it asks for anyway.
 */
type Row = Record<string, unknown>;

export type Sold =
  'plans' | 'modules' | 'bundles' | 'limits' | 'addOns' | 'servicePrices' | 'courses';

const id = (value: unknown): number | string | null => {
  const one = value && typeof value === 'object' ? (value as { id?: unknown }).id : value;
  return typeof one === 'number' || typeof one === 'string' ? one : null;
};
const number = (value: unknown): number | null => (typeof value === 'number' ? value : null);

export function priceRow(row: Row): PriceRow {
  return {
    id: row.id as number,
    basis: (row.basis as PriceRow['basis'] | null) ?? 'each',
    from: number(row.from) ?? 1,
    upTo: number(row.upTo),
    plan: id(row.plan),
    kind: (row.kind as PriceRow['kind'] | null) ?? 'onRequest',
    amount: number(row.amount),
    period: (row.period as PriceRow['period'] | null) ?? 'once',
    clientKind: (row.clientKind as PriceRow['clientKind'] | null) ?? 'same',
    clientAmount: number(row.clientAmount),
    clientPercent: number(row.clientPercent),
    clientFree: number(row.clientFree),
    validFrom: row.validFrom ? calendarDay(row.validFrom as string) : null,
    validUntil: row.validUntil ? calendarDay(row.validUntil as string) : null,
    trial: row.trial === true,
  };
}

export type PriceBook = ReadonlyMap<string, PriceRow[]>;

export async function readPrices(payload: Payload): Promise<PriceBook> {
  const { docs } = await payload.find({
    collection: 'prices',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  const book = new Map<string, PriceRow[]>();
  for (const doc of docs as unknown as Row[]) {
    const item = doc.item as { relationTo?: string; value?: unknown } | null;
    const at = `${String(item?.relationTo)}:${String(id(item?.value))}`;
    book.set(at, [...(book.get(at) ?? []), priceRow(doc)]);
  }
  return book;
}

const priceBook = cache(async (): Promise<PriceBook> => readPrices(await payloadClient()));

export async function pricesOf(kind: Sold, item: number | string): Promise<PriceRow[]> {
  return (await priceBook()).get(`${kind}:${String(item)}`) ?? [];
}

/** Today, in Serbia, on this site as it stands. */
export function asking(over: Partial<Asking> = {}): Asking {
  return { day: today(), open: indexable(), ...over };
}

/** A price ready to be written on a page. Net; the page adds the VAT. */
export interface PriceView {
  regular: Figure;
  /** What a client pays, where it is not the same. */
  client: Figure | null;
  /** How many people a client gets for nothing. */
  clientFree: number;
  period: Period;
  trial: boolean;
  /** For how many at most, where the price is for a group. */
  upTo: number | null;
  /** The last day, where the price is an earlier and lower one. */
  until: string | null;
}

export function viewOf(
  row: PriceRow | null,
  rows: readonly PriceRow[] = [],
  ask?: Asking,
): PriceView {
  if (!row) {
    return {
      regular: { kind: 'onRequest', amount: null },
      client: null,
      clientFree: 0,
      period: 'once',
      trial: false,
      upTo: null,
      until: null,
    };
  }
  const shown = regular(row);
  return {
    regular: shown,
    client: forClient(row),
    clientFree: ask ? freeForClient(rows, ask) : 0,
    period: row.period,
    trial: row.trial && shown.amount !== null,
    upTo: row.upTo,
    until: row.validUntil,
  };
}

export function ordinaryView(rows: readonly PriceRow[], ask: Asking): PriceView {
  return viewOf(ordinary(rows, ask), rows, ask);
}

export function wholeView(
  rows: readonly PriceRow[],
  basis: 'group' | 'onsite',
  ask: Asking,
): PriceView | null {
  const row = whole(rows, basis, ask);
  return row ? viewOf(row, rows, ask) : null;
}

/* ------------------------------------------------------------ a product */

export type InPlan = 'included' | 'available' | 'no';

export interface PlanView {
  id: number;
  slug: string;
  name: string;
  description: string;
  features: string[];
  highlight: boolean;
  badge: string | null;
  state: 'shown' | 'announced';
  places: number;
  /** What it opens on the site when it is paid. */
  opens: string[];
  price: PriceView;
  /** Whether it can be ordered on the site today. */
  buyable: boolean;
  cta: { label: string | null; href: string | null };
}

export interface ModuleView {
  id: number;
  name: string;
  description: string;
  price: PriceView;
  inPlans: Record<string, InPlan>;
  announced: boolean;
}

export interface LimitView {
  id: number;
  name: string;
  unit: string;
  step: number | null;
  /** The price of one step, by package, because it may differ. */
  stepPrice: Record<string, PriceView>;
  inPlans: Record<string, number | 'unlimited'>;
}

export interface AddOnView {
  id: number;
  name: string;
  unit: string;
  description: string;
  price: PriceView;
  /** "od 20": the prices from a higher number, where there are any. */
  steps: { from: number; price: PriceView }[];
  inPlans: Record<string, InPlan>;
}

export interface BundlePart {
  kind: 'modules' | 'courses';
  id: number;
  name: string;
  slug: string | null;
  /** Whether it can be started today. A training only announced cannot. */
  open: boolean;
}

export interface BundleView {
  id: number;
  slug: string;
  name: string;
  description: string;
  parts: BundlePart[];
  price: PriceView;
  /** What the parts come to one by one, where every one has a price. */
  apart: { regular: number | null; client: number | null };
  buyable: boolean;
  announced: boolean;
}

export interface ProductView {
  id: number;
  slug: string;
  name: string;
  description: string;
  plans: PlanView[];
  modules: ModuleView[];
  limits: LimitView[];
  addOns: AddOnView[];
  bundles: BundleView[];
}

const words = (value: unknown): string => (typeof value === 'string' ? value : '');

async function listOf(slug: string, product: number, locale: Locale): Promise<Row[]> {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: slug as never,
    where: {
      and: [{ product: { equals: product } }, { state: { not_equals: 'hidden' } }],
    } as never,
    sort: '_order',
    locale,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return forReader(docs as unknown as Row[], locale);
}

export function bundleSums(
  parts: readonly { kind: 'modules' | 'courses'; id: number }[],
  book: PriceBook,
  ask: Asking,
): { regular: number | null; client: number | null } {
  let every = 0;
  let clients = 0;
  let known = parts.length > 0;
  for (const part of parts) {
    const row = ordinary(book.get(`${part.kind}:${String(part.id)}`) ?? [], ask);
    const one = row ? regular(row) : null;
    if (!row || one?.kind !== 'amount' || one.amount === null) {
      known = false;
      break;
    }
    const mine = forClient(row);
    every += one.amount;
    clients += mine?.kind === 'amount' && mine.amount !== null ? mine.amount : one.amount;
  }
  return known ? { regular: every, client: clients } : { regular: null, client: null };
}

export async function partsOf(bundle: Row, locale: Locale): Promise<BundlePart[]> {
  const payload = await payloadClient();
  const out = [];
  for (const ref of (bundle.items as { relationTo: 'modules' | 'courses'; value: unknown }[]) ??
    []) {
    const at = id(ref.value);
    if (at === null) continue;
    const doc = (await payload
      .findByID({
        collection: ref.relationTo,
        id: at,
        locale,
        depth: 0,
        overrideAccess: true,
        disableErrors: true,
      })
      .catch(() => null)) as unknown as Row | null;
    if (!doc) continue;
    out.push({
      kind: ref.relationTo,
      id: Number(at),
      name: words(doc.name) || words(doc.title),
      slug: doc._status === 'published' ? words(doc.slug) || null : null,
      open: doc._status === 'published' && doc.comingSoon !== true,
    });
  }
  return forReader(out, locale);
}

async function bundleView(
  row: Row,
  locale: Locale,
  book: PriceBook,
  ask: Asking,
): Promise<BundleView> {
  const parts = await partsOf(row, locale);
  const rows = book.get(`bundles:${String(row.id)}`) ?? [];
  const price = ordinaryView(rows, ask);
  const shown = row.state === 'shown';
  return {
    id: row.id as number,
    slug: words(row.slug),
    name: words(row.name),
    description: words(row.description),
    parts,
    price,
    apart: bundleSums(parts, book, ask),
    // Modules are switched on inside the application, which has its own way
    // of being ordered. Only trainings are bought here.
    buyable:
      shown &&
      price.regular.kind === 'amount' &&
      parts.length > 0 &&
      parts.every((part) => part.kind === 'courses' && part.slug !== null && part.open),
    announced: !shown,
  };
}

/** The bundles a training is in, for its own page. */
export async function bundlesWith(course: number, locale: Locale): Promise<BundleView[]> {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'bundles',
    where: { state: { not_equals: 'hidden' } },
    sort: '_order',
    locale,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  const book = await priceBook();
  const mine = (await forReader(docs as unknown as Row[], locale)).filter((row) =>
    ((row.items as { relationTo: string; value: unknown }[]) ?? []).some(
      (ref) => ref.relationTo === 'courses' && Number(id(ref.value)) === course,
    ),
  );
  return Promise.all(mine.map((row) => bundleView(row, locale, book, asking())));
}

export const productView = cache(
  async (product: number | string, locale: Locale): Promise<ProductView | null> => {
    const payload = await payloadClient();
    const { docs } = await payload.find({
      collection: 'products',
      where: (typeof product === 'number'
        ? { id: { equals: product } }
        : { slug: { equals: product } }) as never,
      locale,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const [found] = await forReader(docs as unknown as Row[], locale);
    if (!found || found.state === 'hidden') return null;

    const ask = asking();
    const at = Number(found.id);
    const [book, plans, modules, limits, addOns, bundles] = await Promise.all([
      priceBook(),
      listOf('plans', at, locale),
      listOf('modules', at, locale),
      listOf('limits', at, locale),
      listOf('addOns', at, locale),
      listOf('bundles', at, locale),
    ]);
    // One whose terms are not confirmed yet is not on sale, whatever it costs.
    const open = await Promise.all(
      plans.map((row) =>
        planOpen(payload, { product: words(found.slug), opens: row.opens as string[] | null }),
      ),
    );
    const rowsOf = (kind: Sold, row: Row) => book.get(`${kind}:${String(row.id)}`) ?? [];
    const states = (row: Row): Record<string, InPlan> =>
      Object.fromEntries(
        ((row.inPlans as Row[]) ?? []).map((one) => [String(id(one.plan)), one.state as InPlan]),
      );

    return {
      id: at,
      slug: words(found.slug),
      name: words(found.name),
      description: words(found.description),
      plans: plans.map((row, index) => {
        const price = ordinaryView(rowsOf('plans', row), ask);
        const shown = row.state === 'shown' && found.state === 'shown';
        return {
          id: row.id as number,
          slug: words(row.slug),
          name: words(row.name),
          description: words(row.description),
          features: ((row.features as Row[]) ?? []).map((one) => words(one.item)).filter(Boolean),
          highlight: row.mostChosen === true,
          badge: words(row.badge) || null,
          state: shown ? 'shown' : 'announced',
          places: number(row.places) ?? 1,
          opens: (row.opens as string[] | null) ?? [],
          price,
          buyable: shown && price.regular.kind === 'amount' && open[index] === true,
          cta: { label: words(row.ctaLabel) || null, href: words(row.ctaHref) || null },
        };
      }),
      modules: modules.map((row) => ({
        id: row.id as number,
        name: words(row.name),
        description: words(row.description),
        price: ordinaryView(rowsOf('modules', row), ask),
        inPlans: states(row),
        announced: row.state === 'announced',
      })),
      limits: limits.map((row) => ({
        id: row.id as number,
        name: words(row.name),
        unit: words(row.unit),
        step: number(row.step),
        stepPrice: Object.fromEntries(
          plans.map((plan) => [
            String(plan.id),
            ordinaryView(rowsOf('limits', row), { ...ask, plan: plan.id as number }),
          ]),
        ),
        inPlans: Object.fromEntries(
          ((row.inPlans as Row[]) ?? []).flatMap((one) => {
            const how = one.unlimited === true ? ('unlimited' as const) : number(one.amount);
            return how === null ? [] : [[String(id(one.plan)), how] as const];
          }),
        ),
      })),
      addOns: addOns.map((row) => {
        const rows = rowsOf('addOns', row);
        const only = ((row.plans as unknown[]) ?? []).map((one) => String(id(one)));
        return {
          id: row.id as number,
          name: words(row.name),
          unit: words(row.unit),
          description: words(row.description),
          price: ordinaryView(rows, ask),
          steps: steps(rows, ask)
            .filter((one) => one.from > 1)
            .map((one) => ({ from: one.from, price: viewOf(one) })),
          inPlans: Object.fromEntries(
            plans.map((plan) => [
              String(plan.id),
              only.length === 0 || only.includes(String(plan.id)) ? 'available' : 'no',
            ]),
          ),
        };
      }),
      bundles: await Promise.all(bundles.map((row) => bundleView(row, locale, book, ask))),
    };
  },
);

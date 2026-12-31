import type { Payload } from 'payload';
import { calendarDay } from '@/lib/time/day';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import type { Sold } from './store';

/**
 * Every price of everything, as the rows of one table.
 *
 * Read by the screen "Cene". The names of things come with the rows, so the
 * screen can filter and group without asking for anything else.
 */
type Row = Record<string, unknown>;

export interface SheetRow {
  id: number;
  item: { relationTo: Sold; value: number };
  kind: string;
  amount: number | null;
  period: string;
  clientKind: string;
  clientAmount: number | null;
  clientPercent: number | null;
  clientFree: number | null;
  basis: string;
  from: number;
  upTo: number | null;
  plan: number | null;
  validFrom: string | null;
  validUntil: string | null;
  trial: boolean;
}

export interface SheetItem {
  key: string;
  relationTo: Sold;
  id: number;
  name: string;
  /** "Paket", "Modul", "Usluga": what sort of thing it is. */
  sort: string;
  group: string;
  /** The packages a price of it may be limited to. */
  plans: { id: number; name: string }[];
}

export interface PriceSheet {
  groups: string[];
  items: SheetItem[];
  rows: SheetRow[];
}

const SORTS: Record<Sold, string> = {
  plans: 'Paket',
  bundles: 'Više zajedno',
  modules: 'Modul',
  limits: 'Ograničenje, jedan korak',
  addOns: 'Dodatak',
  courses: 'Obuka',
  servicePrices: 'Usluga',
};
const KINDS = Object.keys(SORTS) as Sold[];

const idOf = (value: unknown): number | null => {
  const one = value && typeof value === 'object' ? (value as { id?: unknown }).id : value;
  return typeof one === 'number' ? one : null;
};
const number = (value: unknown): number | null => (typeof value === 'number' ? value : null);
const day = (value: unknown): string | null => (value ? calendarDay(value as string) : null);

export async function priceSheet(payload: Payload): Promise<PriceSheet> {
  const all = async (collection: string, sort = '_order'): Promise<Row[]> => {
    const { docs } = await payload.find({
      collection: collection as never,
      locale: DEFAULT_LOCALE,
      sort,
      pagination: false,
      depth: 0,
      overrideAccess: true,
    });
    return docs as unknown as Row[];
  };

  const [products, serviceGroups, prices, ...sold] = await Promise.all([
    all('products'),
    all('servicePriceGroups'),
    all('prices', 'id'),
    ...KINDS.map((kind) => all(kind, kind === 'courses' ? 'title' : '_order')),
  ]);
  const productName = new Map(products.map((one) => [one.id, String(one.name)]));
  const groupName = new Map(serviceGroups.map((one) => [one.id, String(one.title)]));
  const plans = sold[KINDS.indexOf('plans')] ?? [];

  const items = KINDS.flatMap((kind, index) =>
    (sold[index] ?? []).map((one): SheetItem => {
      const product = idOf(one.product);
      return {
        key: `${kind}:${String(one.id)}`,
        relationTo: kind,
        id: one.id as number,
        name: String(one.name ?? one.title ?? ''),
        sort: SORTS[kind],
        group:
          kind === 'courses'
            ? 'Obuke'
            : kind === 'servicePrices'
              ? `Usluge: ${groupName.get(idOf(one.group)) ?? ''}`
              : (productName.get(product) ?? 'Bez proizvoda'),
        plans: ['modules', 'limits', 'addOns'].includes(kind)
          ? plans
              .filter((plan) => idOf(plan.product) === product)
              .map((plan) => ({ id: plan.id as number, name: String(plan.name) }))
          : [],
      };
    }),
  );

  const groups = [
    ...products.map((one) => String(one.name)),
    'Obuke',
    ...serviceGroups.map((one) => `Usluge: ${String(one.title)}`),
  ].filter((name) => items.some((item) => item.group === name));

  return {
    groups,
    items,
    rows: prices.flatMap((one) => {
      const ref = one.item as { relationTo: Sold; value: unknown } | null;
      const value = idOf(ref?.value);
      if (!ref || value === null) return [];
      return [
        {
          id: one.id as number,
          item: { relationTo: ref.relationTo, value },
          kind: String(one.kind),
          amount: number(one.amount),
          period: String(one.period),
          clientKind: String(one.clientKind),
          clientAmount: number(one.clientAmount),
          clientPercent: number(one.clientPercent),
          clientFree: number(one.clientFree),
          basis: String(one.basis),
          from: number(one.from) ?? 1,
          upTo: number(one.upTo),
          plan: idOf(one.plan),
          validFrom: day(one.validFrom),
          validUntil: day(one.validUntil),
          trial: one.trial === true,
        },
      ];
    }),
  };
}

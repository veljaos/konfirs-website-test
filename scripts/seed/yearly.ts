import type { Payload } from 'payload';

type Row = Record<string, unknown>;

/** The word that puts a row of the yearly table on /neoporezivi-iznosi. */
export const NON_TAXABLE_GROUP = 'neoporezivo';

const FROM = '2026-02-01T00:00:00.000Z';

const amount = (
  key: string,
  label: string,
  value: number,
  per: string,
  article: string,
  unit: 'rsd' | 'eur' | 'percent' = 'rsd',
): Row => ({
  key,
  label,
  value,
  per,
  unit,
  note: article,
  group: NON_TAXABLE_GROUP,
  validFrom: FROM,
  unread: true,
});

const PAY = 'Zakon o porezu na dohodak građana, član 18, stav 1, tačka';

/**
 * The non-taxable amounts as published in Službeni glasnik RS, 6/2026, read
 * on 31.12.2026. They apply from 1 February 2026 until the next list, which
 * comes every year: a new year is new rows with the same key, and the page
 * shows what applies on the day and keeps what applied before.
 */
export const NON_TAXABLE: readonly Row[] = [
  amount('prevoz', 'Prevoz na posao i sa posla', 5782, 'mesečno', `${PAY} 1`),
  amount('dnevnica-zemlja', 'Dnevnica u zemlji', 3471, 'za dan službenog puta', `${PAY} 2`),
  amount(
    'dnevnica-inostranstvo',
    'Dnevnica u inostranstvu, najviše',
    90,
    'za dan službenog puta',
    `${PAY} 3`,
    'eur',
  ),
  amount(
    'sopstveni-automobil',
    'Sopstveni automobil zaposlenog za potrebe posla',
    10121,
    'mesečno, do 30% cene potrošenog goriva',
    `${PAY} 5`,
  ),
  amount(
    'solidarna-pomoc',
    'Solidarna pomoć za bolest, rehabilitaciju ili invalidnost',
    57827,
    'zaposlenom ili članu porodice',
    `${PAY} 7`,
  ),
  amount(
    'poklon-deci',
    'Poklon deci zaposlenih, za Novu godinu i Božić',
    14457,
    'godišnje, po detetu do 15 godina',
    `${PAY} 8`,
  ),
  amount('jubilarna-nagrada', 'Jubilarna nagrada', 28912, 'godišnje', `${PAY} 9`),
  amount(
    'smrt-clana-porodice',
    'Pomoć zbog smrti člana porodice',
    101194,
    'zaposlenom',
    `${PAY} 9a`,
  ),
  amount(
    'smrt-zaposlenog',
    'Pomoć porodici zbog smrti zaposlenog ili penzionisanog zaposlenog',
    101194,
    'članu porodice',
    'Zakon o porezu na dohodak građana, član 9, stav 1, tačka 9',
  ),
  amount(
    'dobrovoljno-osiguranje',
    'Dobrovoljno zdravstveno osiguranje i penzijski fond, zbirno',
    8677,
    'mesečno',
    'Zakon o porezu na dohodak građana, član 21a; Zakon o doprinosima, član 13',
  ),
];

/** Neto po satu. Službeni glasnik RS, 78/2025 and 75/2026. */
export const MINIMUM_WAGE: Record<number, number> = { 2026: 371, 2027: 405 };

/** Put in where the table is empty, and nowhere else. */
export function withYearly(years: Row[]): Row[] | null {
  let changed = false;
  const known = years.some((row) =>
    ((row.values as Row[] | null) ?? []).some((value) => value.group === NON_TAXABLE_GROUP),
  );
  const out = years.map((row) => {
    const next = { ...row };
    const wage = MINIMUM_WAGE[Number(row.year)];
    const salary = (row.salary as Row | null) ?? {};
    if (wage && (salary.minimumWage === null || salary.minimumWage === undefined)) {
      next.salary = { ...salary, minimumWage: wage };
      changed = true;
    }
    if (!known && Number(row.year) === 2026) {
      next.values = [...((row.values as Row[] | null) ?? []), ...NON_TAXABLE];
      changed = true;
    }
    return next;
  });
  return changed ? out : null;
}

export async function seedYearly(payload: Payload): Promise<void> {
  const current = (await payload.findGlobal({
    slug: 'calculatorParameters',
    locale: 'sr',
    depth: 0,
    overrideAccess: true,
  })) as unknown as { years?: Row[] | null };
  const years = withYearly(current.years ?? []);
  if (!years) return;
  await payload.updateGlobal({
    slug: 'calculatorParameters',
    locale: 'sr',
    data: { years } as never,
    overrideAccess: true,
  });
}

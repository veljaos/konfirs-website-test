import type { Payload } from 'payload';
import { actName, type Act } from './knowledge/acts';
import { seedGlobal } from './helpers';

interface Deadline {
  title: string;
  description: string;
  profiles: string[];
  recurrence: 'monthly' | 'quarterly' | 'yearly';
  dayOfMonth: number;
  month?: number;
  authority?: string;
  formName?: string;
  source: string;
  /** Off the site until Veljko has read it. */
  unread?: true;
}

const from = (act: Act, article: string): string => `${actName(act)}, ${article}`;
const TAX = 'Poreska uprava';

/**
 * The deadlines, each with the article it comes from, read on 31.12.2026.
 *
 * The ones that were on the site and that the law confirms stay on it. Two
 * were wrong and are written again: the yearly report is due on 31 March and
 * not on 30 June, and PPP-PD has no fifth of the month, it goes before every
 * payment. Those two, and every new one, wait for Veljko.
 */
export const DEADLINES: readonly Deadline[] = [
  {
    title: 'Doprinosi kada zarada za prethodni mesec nije isplaćena',
    description:
      'Prijava PPP-PD se predaje pre svake isplate, bez stalnog dana u mesecu. Ako zaradu za prethodni mesec ne isplatite do kraja meseca, do tog dana se plaćaju doprinosi na najnižu osnovicu.',
    profiles: ['employer', 'doo'],
    recurrence: 'monthly',
    dayOfMonth: 31,
    authority: TAX,
    formName: 'PPP-PD',
    source: `${from('doprinosi', 'član 51')}; ${from('postupak', 'član 41')}`,
    unread: true,
  },
  {
    title: 'Paušalni porez i doprinosi',
    description: 'Tri uplatnice, po rešenju. Iznos se ne menja tokom godine.',
    profiles: ['pausalac'],
    recurrence: 'monthly',
    dayOfMonth: 15,
    authority: TAX,
    source: `${from('dohodak', 'član 110')}; ${from('doprinosi', 'član 60')}`,
  },
  {
    title: 'PDV prijava i uplata',
    description: 'Za mesečne obveznike, za prethodni mesec.',
    profiles: ['vat'],
    recurrence: 'monthly',
    dayOfMonth: 15,
    authority: TAX,
    formName: 'PP PDV',
    source: from('pdv', 'članovi 48 i 50'),
  },
  {
    title: 'PDV prijava i uplata, tromesečni obveznici',
    description:
      'Za prethodno tromesečje. Tromesečno prijavljuje firma sa prometom do 50.000.000 dinara u prethodnih 12 meseci, osim u prvoj i drugoj godini u sistemu PDV-a.',
    profiles: ['vat'],
    recurrence: 'quarterly',
    dayOfMonth: 15,
    authority: TAX,
    formName: 'PP PDV',
    source: from('pdv', 'članovi 48 i 50'),
    unread: true,
  },
  {
    title: 'Akontacija poreza na dobit',
    description: 'Mesečna akontacija po poreskoj prijavi za prethodnu godinu.',
    profiles: ['doo'],
    recurrence: 'monthly',
    dayOfMonth: 15,
    authority: TAX,
    source: from('dobit', 'član 67'),
  },
  {
    title: 'Doprinosi preduzetnika koji vodi knjige',
    description: 'Akontacija doprinosa na osnovicu iz rešenja.',
    profiles: ['preduzetnik-knjige'],
    recurrence: 'monthly',
    dayOfMonth: 15,
    authority: TAX,
    source: from('doprinosi', 'član 60'),
  },
  {
    title: 'Akontacija poreza preduzetnika koji vodi knjige',
    description: 'Za prethodni mesec.',
    profiles: ['preduzetnik-knjige'],
    recurrence: 'monthly',
    dayOfMonth: 15,
    authority: TAX,
    source: from('dohodak', 'član 114'),
    unread: true,
  },
  {
    title: 'Potvrde o plaćenom porezu po odbitku',
    description:
      'Firma ih daje svakoj osobi za koju je u prethodnoj godini platila porez: zaposlenima, honorarcima i drugima.',
    profiles: ['employer', 'doo', 'preduzetnik-knjige'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 1,
    source: from('postupak', 'član 41'),
    unread: true,
  },
  {
    title: 'Prijava paušalca kome su se uslovi promenili',
    description:
      'Samo ako se u prethodnoj godini značajnije promenio obim posla ili drugi uslov od kog zavisi paušal.',
    profiles: ['pausalac'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 1,
    authority: TAX,
    source: from('dohodak', 'član 93'),
    unread: true,
  },
  {
    title: 'Godišnji finansijski izveštaj za APR',
    description: 'Redovan godišnji izveštaj i Statistički izveštaj za prethodnu poslovnu godinu.',
    profiles: ['doo'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 3,
    authority: 'APR',
    source: from('racunovodstvo', 'član 44'),
    unread: true,
  },
  {
    title: 'Izjava o neaktivnosti za APR',
    description:
      'Umesto godišnjeg izveštaja, za firmu koja nije imala poslovnih događaja ni imovinu i obaveze u knjigama.',
    profiles: ['doo'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 3,
    authority: 'APR',
    source: from('racunovodstvo', 'član 44'),
    unread: true,
  },
  {
    title: 'Porez na imovinu, prijava',
    description: 'Za nekretnine u knjigama firme, sa utvrđenim porezom za tekuću godinu.',
    profiles: ['doo', 'preduzetnik-knjige'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 3,
    authority: 'Lokalna poreska administracija',
    formName: 'PPI-1',
    source: from('imovina', 'član 33g'),
    unread: true,
  },
  {
    title: 'Poreska prijava preduzetnika',
    description: 'Prijava za prihode od samostalne delatnosti za prethodnu godinu.',
    profiles: ['preduzetnik-knjige'],
    recurrence: 'yearly',
    dayOfMonth: 15,
    month: 4,
    authority: TAX,
    formName: 'PPDG-1S',
    source: from('dohodak', 'član 93'),
  },
  {
    title: 'Konsolidovani godišnji finansijski izveštaj',
    description: 'Samo za matične firme koje ga sastavljaju za grupu.',
    profiles: ['doo'],
    recurrence: 'yearly',
    dayOfMonth: 30,
    month: 4,
    authority: 'APR',
    source: from('racunovodstvo', 'član 44'),
    unread: true,
  },
  {
    title: 'Godišnji porez na dohodak građana',
    description: 'Za fizička lica sa prihodom preko propisanog iznosa.',
    profiles: ['pausalac', 'preduzetnik-knjige', 'doo'],
    recurrence: 'yearly',
    dayOfMonth: 15,
    month: 5,
    authority: TAX,
    formName: 'PPDG-2R',
    source: from('dohodak', 'član 92'),
  },
  {
    title: 'Poreska prijava za porez na dobit',
    description: 'Prijava sa poreskim bilansom, za prethodnu godinu.',
    profiles: ['doo'],
    recurrence: 'yearly',
    dayOfMonth: 29,
    month: 6,
    authority: TAX,
    formName: 'PDP',
    source: from('dobit', 'član 63'),
  },
  {
    title: 'Dokumentacija uz finansijski izveštaj, za firme sa revizijom',
    description: 'Odluka o usvajanju, godišnji izveštaj o poslovanju i revizorski izveštaj.',
    profiles: ['doo'],
    recurrence: 'yearly',
    dayOfMonth: 30,
    month: 6,
    authority: 'APR',
    source: from('racunovodstvo', 'član 45'),
    unread: true,
  },
  {
    title: 'Zahtev za prelazak na mesečni PDV',
    description: 'Za tromesečnog obveznika koji to želi od nove godine. Podnosi se od 20.12.',
    profiles: ['vat'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 12,
    authority: TAX,
    source: from('pdv', 'član 48'),
    unread: true,
  },
  {
    title: 'Popis na kraju godine',
    description: 'Zalihe, osnovna sredstva i obaveze, sa odlukom o popisu.',
    profiles: ['doo', 'preduzetnik-knjige'],
    recurrence: 'yearly',
    dayOfMonth: 31,
    month: 12,
    source: from('racunovodstvo', 'član 20'),
  },
];

export async function seedDeadlines(payload: Payload): Promise<void> {
  await seedGlobal(
    payload,
    'deadlines',
    { items: DEADLINES.map((one) => ({ ...one })) },
    (current) => Array.isArray(current.items) && current.items.length > 0,
  );
}

/** The two that were wrong, as they stood, and the title of what replaces each. */
const WRONG = [
  {
    title: 'PPP-PD za zarade isplaćene prethodnog meseca',
    dayOfMonth: 5,
    month: null,
    now: 'Doprinosi kada zarada za prethodni mesec nije isplaćena',
  },
  {
    title: 'Godišnji finansijski izveštaj za APR',
    dayOfMonth: 30,
    month: 6,
    now: 'Godišnji finansijski izveštaj za APR',
  },
];

type Row = Record<string, unknown>;

/**
 * The same on a calendar that already runs. A row somebody changed in the
 * admin is theirs: only the two wrong ones, exactly as they were seeded, are
 * written again, and what is missing is added at the end.
 */
export function correctedDeadlines(items: Row[]): Row[] | null {
  let changed = false;
  const out = items.map((row) => {
    const wrong = WRONG.find(
      (one) =>
        one.title === row.title &&
        one.dayOfMonth === row.dayOfMonth &&
        (one.month === null || one.month === row.month),
    );
    const right = DEADLINES.find((one) => one.title === (wrong?.now ?? row.title));
    if (wrong && right) {
      changed = true;
      return { ...row, ...right };
    }
    if (right && !row.source) {
      changed = true;
      return { ...row, source: right.source };
    }
    return row;
  });
  for (const one of DEADLINES) {
    if (out.some((row) => row.title === one.title)) continue;
    out.push({ ...one });
    changed = true;
  }
  return changed ? out : null;
}

export async function correctDeadlines(payload: Payload): Promise<void> {
  const current = (await payload.findGlobal({
    slug: 'deadlines',
    locale: 'sr',
    depth: 0,
    overrideAccess: true,
  })) as unknown as { items?: Row[] | null };
  if (!current.items?.length) return;
  const items = correctedDeadlines(current.items);
  if (!items) return;
  await payload.updateGlobal({
    slug: 'deadlines',
    locale: 'sr',
    data: { items } as never,
    overrideAccess: true,
  });
}

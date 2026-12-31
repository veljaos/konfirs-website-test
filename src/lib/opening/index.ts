import { missingFor, type Gate } from '@/lib/legal/gates';
import { resolveNbs, resolveSef, rows } from '@/lib/connections/store';
import { vault } from '@/lib/connections/vault';
import type { Payload, Where } from 'payload';
import { VERIFY_MARK, PLACEHOLDER_MARK } from '@/lib/blocks/placeholders';
import { countUnread } from '@/lib/payload/unread';

/**
 * What is still missing before the site is opened, in words Veljko can act on.
 *
 * It reads the settings, the keys and the content as they are, so it is
 * never a list somebody has to keep. `pnpm check:opening` prints it.
 */
export interface Missing {
  /** "Bez ovoga ne može", or "može i posle". */
  must: boolean;
  area: 'Server' | 'Podešavanja' | 'Tekstovi' | 'Brojevi' | 'Cene' | 'Akademija' | 'Pretraga';
  what: string;
  /** Where the answer is typed. */
  where: string;
}

type Env = Record<string, string | undefined>;
type Row = Record<string, unknown>;

const SERVER = '.env na serveru';

/** What stays closed while a text it rests on is a draft. */
const CLOSED_WITHOUT: Record<Gate, string> = {
  privateSale: 'Fizička lica ne mogu ništa da kupe',
  watchedExam: 'Nadzirani ispit ne može da počne',
  knowledge: 'Pretplata na Bazu znanja se ne prodaje',
  liro: 'Liro Business Apps se ne naručuje na sajtu',
};

/** The keys and addresses that only a server has. */
export function missingOnServer(env: Env): Missing[] {
  const out: Missing[] = [];
  const need = (must: boolean, names: string[], what: string) => {
    const empty = names.filter((name) => !env[name]?.trim());
    if (empty.length)
      out.push({ must, area: 'Server', what, where: `${SERVER}: ${empty.join(', ')}` });
  };

  need(true, ['DATABASE_URI'], 'Adresa baze');
  if (!env.PAYLOAD_SECRET || env.PAYLOAD_SECRET.startsWith('change-me')) {
    out.push({
      must: true,
      area: 'Server',
      what: 'Tajna za prijave nije napravljena',
      where: `${SERVER}: PAYLOAD_SECRET`,
    });
  }
  if (!env.NEXT_PUBLIC_ROOT_DOMAIN || env.NEXT_PUBLIC_ROOT_DOMAIN.endsWith('localhost')) {
    out.push({
      must: true,
      area: 'Server',
      what: 'Sajt ne zna svoju pravu adresu',
      where: `${SERVER}: NEXT_PUBLIC_ROOT_DOMAIN`,
    });
  }
  need(true, ['COOKIE_DOMAIN'], 'Jedna prijava za svih pet sajtova');
  need(true, ['RESEND_API_KEY', 'EMAIL_FROM', 'EMAIL_OFFICE'], 'Slanje imejla');
  need(true, ['LIRO_FOLIO_API_KEY'], 'Liro Folio, bez koga nema predračuna, fakture ni dokumenta');
  need(true, ['AKADEMIJA_DOCUMENTS_API_KEY', 'AKADEMIJA_NUMBER_KEY'], 'Potvrde i sertifikati');
  need(true, ['WEBAUTHN_RP_ID', 'WEBAUTHN_ORIGINS'], 'Prijava otiskom prsta ili licem');
  need(false, ['AKADEMIJA_BADGE_KEY'], 'Digitalna značka uz sertifikat');
  need(false, ['EMBEDDING_API_KEY'], 'Pretraga po smislu. Bez nje pretraga radi po rečima');
  need(false, ['NEXT_PUBLIC_LIRO_DEMO_URL'], 'Demo za Liro Business Apps. Do tada nema dugmeta');
  need(false, ['NEXT_PUBLIC_UMAMI_SCRIPT_URL'], 'Brojanje poseta');

  if (env.KONFIRS_INDEXABLE?.trim() !== 'true') {
    out.push({
      must: true,
      area: 'Server',
      what: 'Sajt je zatvoren za Google. Ovo se uključuje poslednje, na dan otvaranja',
      where: `${SERVER}: KONFIRS_INDEXABLE=true`,
    });
  }
  return out;
}

export async function openingList(payload: Payload, env: Env = process.env): Promise<Missing[]> {
  const out = missingOnServer(env);
  const add = (must: boolean, area: Missing['area'], what: string, where: string) =>
    out.push({ must, area, what, where });
  const global = async (slug: string) =>
    (await payload.findGlobal({
      slug: slug as never,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Row;
  const count = async (collection: string, where?: Where) =>
    (
      await payload.count({
        collection: collection as never,
        ...(where ? { where } : {}),
        overrideAccess: true,
      })
    ).totalDocs;

  /* --------------------------------------------------------- settings */

  const billing = await global('billing');
  const naplata = 'Admin → Naplata i predračun';
  for (const [key, what] of [
    ['companyName', 'Naziv firme'],
    ['address', 'Adresa firme'],
    ['pib', 'PIB firme'],
    ['mb', 'Matični broj firme'],
    ['bankName', 'Naziv banke'],
    ['signatory', 'Ko potpisuje predračun'],
  ] as const) {
    if (!said(billing[key])) add(true, 'Podešavanja', `${what} nije upisan`, naplata);
  }
  if (!said(billing.bankAccount) && !(billing.accounts as unknown[] | undefined)?.length) {
    add(true, 'Podešavanja', 'Račun za uplatu nije upisan', naplata);
  }
  if (!said(billing.activityCode)) {
    add(false, 'Podešavanja', 'Šifra delatnosti nije upisana', naplata);
  }

  /* ---------------------------------------------------------- figures */

  const parameters = await global('calculatorParameters');
  const year = new Date().getFullYear();
  const years = (parameters.years as Row[] | undefined) ?? [];
  for (const row of years.filter((one) => Number(one.year) >= year && !one.confirmed)) {
    add(
      false,
      'Brojevi',
      `Vrednosti za ${String(row.year)}. nisu potvrđene, pa kalkulatori to i pišu`,
      'Admin → Vrednosti za kalkulatore',
    );
  }
  const statutory = await global('statutoryFigures');
  const kamata = 'Admin → Kamata i otpremnina';
  if (!statutory.interestConfirmed) {
    add(false, 'Brojevi', 'Kalkulator zatezne kamate nije potvrđen', kamata);
  }
  if (!statutory.severanceConfirmed) {
    add(false, 'Brojevi', 'Kalkulator otpremnine nije potvrđen', kamata);
  }
  if ((await count('holidays')) === 0) {
    add(
      true,
      'Brojevi',
      'Nema nijednog neradnog dana, pa se rokovi pogrešno računaju',
      'Admin → Neradni dani',
    );
  }

  /* ------------------------------------------------------------ texts */

  const unread = await countUnread(payload);
  for (const { slug, label, count: many } of unread.by) {
    add(
      slug === 'documents',
      'Tekstovi',
      `${label}, još nepročitano: ${String(many)}`,
      `Admin → ${label} → „Nepročitani”`,
    );
  }
  for (const [mark, must, words] of [
    [VERIFY_MARK, true, 'Na objavljenoj strani stoji oznaka „proveriti”'],
    [PLACEHOLDER_MARK, false, 'Delovi koji čekaju tekst, pa se ne prikazuju'],
  ] as const) {
    for (const { what, slugs } of await marked(payload, mark)) {
      add(must, 'Tekstovi', `${words}: ${slugs.join(', ')}`, `Admin → ${what}`);
    }
  }

  /* --------------------------------------------------------- akademija */

  const academy = await global('academy');
  const obuke = 'Admin → Akademija';
  if (!said(academy.proctoringConsent) || !academy.retentionDays) {
    add(
      false,
      'Akademija',
      'Nadzirani ispit ne može da se ponudi: fali pristanak ili rok čuvanja snimka',
      obuke,
    );
  }
  for (const [gate, closed] of Object.entries(CLOSED_WITHOUT) as [Gate, string][]) {
    const missing = await missingFor(payload, gate);
    if (missing.length) {
      add(
        false,
        'Tekstovi',
        `${closed}. Nisu potvrđeni: ${missing.join(', ')}`,
        'Admin → Pravni tekstovi i Dokumenta firme',
      );
    }
  }
  if (env.KONFIRS_SHOW_SAMPLES?.trim() === 'true') {
    add(true, 'Akademija', 'Posetioci vide izmišljene obuke', `${SERVER}: KONFIRS_SHOW_SAMPLES`);
  }
  if ((await count('courses', { and: [published, { sample: { not_equals: true } }] })) === 0) {
    add(false, 'Akademija', 'Nema nijedne objavljene obuke', 'Admin → Obuke');
  }
  const typed = await rows(payload);
  const keys = 'Admin → Veze i ključevi';
  if (!resolveNbs(typed, env)) {
    add(
      false,
      'Podešavanja',
      'Kursna lista se ne preuzima: fali pristup servisu Narodne banke',
      keys,
    );
  }
  const sef = resolveSef(typed, env);
  if (!sef) add(false, 'Podešavanja', 'Fakture se ne šalju na SEF: nema ključa', keys);
  else if (sef.mode === 'test') {
    add(true, 'Podešavanja', 'Fakture idu na probni SEF, a ne na pravi', keys);
  }
  if (!vault(env.SETTINGS_ENCRYPTION_KEY).open) {
    add(
      false,
      'Podešavanja',
      'Ključevi ne mogu da se upišu iz admina: nema ključa za šifrovanje',
      `${SERVER}: SETTINGS_ENCRYPTION_KEY`,
    );
  }
  return out;
}

const published: Where = { _status: { equals: 'published' } };
const said = (value: unknown): boolean => typeof value === 'string' && value.trim() !== '';

/** Published documents with a mark in the text. The part that has it is not drawn. */
async function marked(
  payload: Payload,
  mark: string,
): Promise<{ what: string; slugs: string[] }[]> {
  const out: { what: string; slugs: string[] }[] = [];
  for (const [collection, what] of [
    ['pages', 'Strane'],
    ['posts', 'Blog'],
    ['knowledgeBase', 'Baza znanja'],
    ['documents', 'Dokumenti'],
  ] as const) {
    const { docs } = await payload.find({
      collection,
      where: published,
      pagination: false,
      depth: 0,
      overrideAccess: true,
      locale: 'sr',
    });
    const slugs = (docs as unknown as Row[])
      .filter((doc) => {
        const text = JSON.stringify({ ...doc, placeholderNote: null, reviewNote: null });
        return text.includes(mark);
      })
      .map((doc) => `/${String(doc.slug)}`);
    if (slugs.length) out.push({ what, slugs });
  }
  return out;
}

export function printed(list: Missing[]): string {
  const lines: string[] = [];
  for (const [must, title] of [
    [true, 'BEZ OVOGA NE MOŽE'],
    [false, 'MOŽE I POSLE'],
  ] as const) {
    const part = list.filter((one) => one.must === must);
    lines.push('', `${title} (${String(part.length)})`);
    if (!part.length) lines.push('  Ništa.');
    for (const area of [...new Set(part.map((one) => one.area))]) {
      lines.push('', `  ${area}`);
      for (const one of part.filter((row) => row.area === area)) {
        lines.push(`    - ${one.what}`, `        ${one.where}`);
      }
    }
  }
  return lines.join('\n');
}

import { toPlain } from '../../src/lib/content-sheet/rich-text';
import type { Payload } from 'payload';
import { DRAFT_NOTE, HUB_ANSWERS, KPDV_SUMMARY, LIKVIDACIJA, TOPIC_DRAFTS } from '../seed/drafts';

/**
 * One-time: the drafts of 22.12.2026. into a database seeded before them.
 *
 * A sentence is replaced only where the field still holds the seed's own
 * marker, word for word. Anything Veljko has written stays, on the same
 * page and in the next field.
 *
 * A page that takes a draft is taken off the site until he has read it: a
 * draft reads like a finished sentence, unlike the marker it replaces,
 * which no visitor ever saw. A page where nothing was replaced is left in
 * the state it was in.
 *
 * Safe to run twice: after the first time there is no marker to find.
 */
const DRAFTS = new Map<string, string>([
  [
    '[PLACEHOLDER] Veljko piše koliko koji korak traje i šta tačno ide u kom roku. Dok to ne stigne, ovde stoje samo nazivi koraka.',
    LIKVIDACIJA.intro,
  ],
  ['[PLACEHOLDER] Veljko piše šta se tačno donosi i ko potpisuje.', LIKVIDACIJA.steps[0].weDo],
  ['[PLACEHOLDER] Veljko piše kako teče oglas i koliko traje.', LIKVIDACIJA.steps[1].weDo],
  ['[PLACEHOLDER] Veljko piše šta se podnosi i kojim redom.', LIKVIDACIJA.steps[2].weDo],
  ['[PLACEHOLDER] Veljko piše šta se radi sa imovinom koja preostane.', LIKVIDACIJA.steps[3].weDo],
  [
    '[PLACEHOLDER] Veljko piše šta ostaje posle brisanja i koliko dugo se čuva dokumentacija.',
    LIKVIDACIJA.steps[4].weDo,
  ],
  ['[PLACEHOLDER] Veljko piše napomenu o troškovima postupka i naknadama APR-a.', LIKVIDACIJA.note],
  ['[PLACEHOLDER] Veljko piše šta tačno treba od osnivačkih akata.', LIKVIDACIJA.papers[0]],
  ['[PLACEHOLDER] Veljko piše koje godine i koje izvode treba pripremiti.', LIKVIDACIJA.papers[1]],
  ['[PLACEHOLDER] Veljko piše koje ugovore i obaveze treba prijaviti.', LIKVIDACIJA.papers[2]],
  ['[PLACEHOLDER] Veljko piše šta ako nešto od ovoga nedostaje.', LIKVIDACIJA.papersNote],
  [
    '[PLACEHOLDER] Veljko piše kada firma ne može u likvidaciju, pre svega kada ne može da izmiri obaveze, i šta se tada radi umesto toga. Ovo je važno da stoji pre nego što iko bilo šta plati.',
    LIKVIDACIJA.wrongRoad,
  ],
  ['[PLACEHOLDER] Veljko piše koliko postupak realno traje.', LIKVIDACIJA.answers[0]],
  ['[PLACEHOLDER] Veljko piše odgovor i upućuje na pravi postupak.', LIKVIDACIJA.answers[1]],
  ['[PLACEHOLDER] Veljko piše šta se radi sa zaposlenima i u kom roku.', LIKVIDACIJA.answers[2]],
  [
    '[PLACEHOLDER] Veljko piše koliko se čuva dokumentacija i ko za šta odgovara.',
    LIKVIDACIJA.answers[3],
  ],
  [
    '[PLACEHOLDER] Veljko piše šta strani osnivač prilaže, šta se overava, koliko traje i šta ide u APR.',
    TOPIC_DRAFTS['osnivanje-doo-za-strane-osnivace'].sr,
  ],
  [
    '[PLACEHOLDER] Veljko writes what a foreign founder provides, what has to be notarised, how long it takes and what goes to the business registry.',
    TOPIC_DRAFTS['osnivanje-doo-za-strane-osnivace'].en,
  ],
  [
    '[PLACEHOLDER] Veljko piše ko mora da ima punomoćnika, šta punomoćnik radi i za šta odgovara.',
    TOPIC_DRAFTS['poreski-punomocnik'].sr,
  ],
  [
    '[PLACEHOLDER] Veljko writes who needs a representative, what the representative does and what they are liable for.',
    TOPIC_DRAFTS['poreski-punomocnik'].en,
  ],
  [
    '[PLACEHOLDER] Veljko piše šta ulazi u mesečni izveštaj i kako teče saradnja sa finansijama u matičnoj firmi.',
    TOPIC_DRAFTS['knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu'].sr,
  ],
  [
    '[PLACEHOLDER] Veljko writes what the monthly report holds and how the work runs with a finance team abroad.',
    TOPIC_DRAFTS['knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu'].en,
  ],
  [
    '[PLACEHOLDER] Veljko piše ko ima obavezu, koji su rokovi i šta studija sadrži.',
    TOPIC_DRAFTS['transferne-cene'].sr,
  ],
  [
    '[PLACEHOLDER] Veljko writes who is obliged, what the deadlines are and what the study holds.',
    TOPIC_DRAFTS['transferne-cene'].en,
  ],
  [
    '[PLACEHOLDER] Veljko piše kako se primenjuje ugovor o izbegavanju dvostrukog oporezivanja i šta treba od potvrda.',
    TOPIC_DRAFTS['dividende-i-porez-po-odbitku'].sr,
  ],
  [
    '[PLACEHOLDER] Veljko writes how a double tax treaty is applied and which certificates are needed.',
    TOPIC_DRAFTS['dividende-i-porez-po-odbitku'].en,
  ],
  [
    '[PLACEHOLDER] Veljko piše odgovor, zajedno sa tim šta može preko punomoćja.',
    HUB_ANSWERS.founder.sr,
  ],
  ['[PLACEHOLDER] Veljko piše kako to izgleda u praksi.', HUB_ANSWERS.auditor.sr],
  [
    '[PLACEHOLDER] Veljko writes the answer, and what a power of attorney covers.',
    HUB_ANSWERS.founder.en,
  ],
  ['[PLACEHOLDER] Veljko writes what that looks like in practice.', HUB_ANSWERS.auditor.en],
  ['[PLACEHOLDER] Veljko piše šta kPDV radi, u dve rečenice.', KPDV_SUMMARY],
]);

/** The five steps share one marker for their time, so the title says which. */
const UNDATED = '[PLACEHOLDER] rok';
const WHEN = new Map<string, string>([
  ['Odluka o pokretanju likvidacije', LIKVIDACIJA.steps[0].when],
  ['Registracija i oglas poveriocima', LIKVIDACIJA.steps[1].when],
  ['Popis, poreski bilans i prijave', LIKVIDACIJA.steps[2].when],
  ['Izveštaj likvidacionog upravnika i deoba', LIKVIDACIJA.steps[3].when],
  ['Brisanje iz registra', LIKVIDACIJA.steps[4].when],
]);

export const DRAFTED_PAGES = [
  'likvidacija',
  'poslovanje-u-srbiji-za-strance',
  ...Object.keys(TOPIC_DRAFTS),
];

/** The same value with every marker that has a draft replaced, and how many. */
export function withDrafts(value: unknown): { value: unknown; filled: number } {
  if (typeof value === 'string') {
    const draft = DRAFTS.get(value.trim());
    return draft === undefined ? { value, filled: 0 } : { value: draft, filled: 1 };
  }
  if (Array.isArray(value)) {
    let filled = 0;
    const rows = value.map((row) => {
      const next = withDrafts(row);
      filled += next.filled;
      return next.value;
    });
    return { value: rows, filled };
  }
  if (value && typeof value === 'object') {
    let filled = 0;
    const out: Record<string, unknown> = {};
    for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
      const next = withDrafts(one);
      out[key] = next.value;
      filled += next.filled;
    }
    const when = out.when === UNDATED ? WHEN.get(String(out.title ?? '')) : undefined;
    if (when) {
      out.when = when;
      filled += 1;
    }
    return { value: out, filled };
  }
  return { value, filled: 0 };
}

export async function roundTenDrafts(payload: Payload): Promise<void> {
  let written = 0;

  for (const slug of DRAFTED_PAGES) {
    const found = await payload.find({
      collection: 'pages',
      where: { and: [{ site: { equals: 'www' } }, { slug: { equals: slug } }] },
      locale: 'sr',
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    });
    const page = found.docs[0];
    if (!page) continue;

    let filled = 0;
    for (const locale of ['sr', 'en'] as const) {
      const row = (await payload.findByID({
        collection: 'pages',
        id: page.id,
        locale,
        fallbackLocale: false as never,
        depth: 0,
        draft: true,
        overrideAccess: true,
      })) as unknown as Record<string, unknown>;
      const next = withDrafts(row.blocks);
      if (next.filled === 0) continue;
      filled += next.filled;
      await payload.update({
        collection: 'pages',
        id: page.id,
        locale,
        data: {
          blocks: next.value as never,
          placeholderNote: DRAFT_NOTE,
          holdUntilWritten: true,
          _status: 'draft',
        },
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
    }
    if (filled) {
      written += 1;
      console.log(`  /${slug}: ${String(filled)} nacrta upisano, strana je nacrt`);
    }
  }

  const programs = await payload.find({
    collection: 'programs',
    where: { slug: { equals: 'kpdv' } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  });
  const kpdv = programs.docs[0] as { id: number; summary?: unknown; _status?: string } | undefined;
  const summary = kpdv ? withDrafts(kpdv.summary) : { value: null, filled: 0 };
  if (kpdv && summary.filled) {
    await payload.update({
      collection: 'programs',
      id: kpdv.id,
      data: { summary: summary.value as never, _status: (kpdv._status ?? 'draft') as never },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    written += 1;
    console.log('  kPDV: opis upisan');
  }

  written += await plainBiographies(payload);

  if (!written) console.log('  Nema više nijedne oznake koju nacrt zamenjuje.');
}

/**
 * A biography is a plain field, and the seed used to put an editor's
 * document in it: the admin showed a line of code where a sentence belongs.
 */
async function plainBiographies(payload: Payload): Promise<number> {
  const authors = await payload.find({
    collection: 'authors',
    limit: 0,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  let done = 0;
  for (const author of authors.docs as { id: number; bio?: unknown }[]) {
    if (typeof author.bio !== 'string' || !author.bio.startsWith('{"root"')) continue;
    await payload.update({
      collection: 'authors',
      id: author.id,
      data: { bio: toPlain(JSON.parse(author.bio)).text },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    done += 1;
    console.log('  Biografija autora: iz zapisa urednika u običan tekst');
  }
  return done;
}

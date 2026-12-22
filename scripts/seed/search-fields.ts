import type { Payload } from 'payload';
import { SOURCES, pathOf, type Source } from '../../src/lib/search/documents';
import { SEEDED_SYNONYMS } from '../../src/lib/search/meili';
import { PAGE_METADATA, type PageMetadata } from '../../src/lib/search/metadata';
import { ROUTE_PAGES } from '../../src/lib/search/routes';
import { sitesServing } from '../../src/lib/routes';
import { fold, tokens } from '../../src/lib/search/serbian';

/**
 * The first "Ključne reči" and "Pitanja na koja odgovara", per document.
 *
 * Two sources, the better one first. `fixtures/search-metadata.json` holds
 * words and questions written from each page's own content; a document that
 * is not in it gets the other names for what it is about, out of the
 * synonym list. Nothing else is invented.
 *
 * Only an empty field is filled. One somebody has written in, a single word
 * included, is theirs and stays as it is, and `related` is never touched:
 * what an editor chose beats what a machine guessed.
 *
 * The questions here are not the ones the search is measured with. A test
 * holds that (`eval-guard.test.ts`): a page that literally contains the
 * eval's question is found because of that and not because the search is
 * any good.
 */

export interface FieldsReport {
  /** `site:path`, and which of the two fields was written. */
  filled: { key: string; keywords: number; questions: number }[];
  /** A page already carrying something in a field the file also has words for. */
  kept: string[];
  /** A live page with a newer draft: writing would touch somebody's open work. */
  open: string[];
  /** Pages that are code: their words are read from the file by the index. */
  inCode: string[];
  /** Keys that match no document at all. */
  unresolved: string[];
  /** Pages still holding the names an earlier seed guessed from the synonyms. */
  guesses: string[];
  /** Documents outside the file that got other names from the synonym list. */
  named: number;
}

const filledIn = (value: unknown): boolean => Array.isArray(value) && value.length > 0;
const asRows = (words: string[]) => words.map((text) => ({ text }));

/**
 * `replaceGuesses` also replaces keywords an earlier seed put there, and
 * only when the list is word for word what the machine would write today:
 * one word added or removed by a person and it is theirs. It is off unless
 * somebody asks, because the rule is that a field with something in it
 * stays.
 */
export async function fillSearchFields(
  payload: Payload,
  options: { replaceGuesses?: boolean } = {},
): Promise<FieldsReport> {
  const report: FieldsReport = {
    filled: [],
    kept: [],
    open: [],
    inCode: [],
    unresolved: [],
    guesses: [],
    named: 0,
  };
  const seen = new Set<string>();

  for (const source of SOURCES) {
    const latest = await rowsOf(payload, source, true);
    // Payload updates on top of the newest version. A live page with an
    // unpublished draft over it would come out of an update as that draft.
    const live = source.drafts ? await rowsOf(payload, source, false) : latest;
    const statusOf = new Map(live.map((row) => [row.id, row._status]));

    for (const row of latest) {
      const site = source.site ?? String(row.site ?? '');
      const slug = String(row.slug ?? '');
      if (!site || !slug) continue;
      const key = `${site}:${pathOf(source, slug)}`;
      const words = PAGE_METADATA[key];
      if (words) seen.add(key);

      const machine = words?.keywords.length ? isGuess(row, source) : false;
      if (machine && !options.replaceGuesses) report.guesses.push(key);
      const current = machine && options.replaceGuesses ? { ...row, keywords: [] } : row;
      const data = words ? emptyOnly(current, words) : guessed(row, source);
      if (words && !data.keywords && !data.questions) {
        if (filledIn(row.keywords) || filledIn(row.questions)) report.kept.push(key);
        continue;
      }
      if (!data.keywords && !data.questions) continue;

      if (statusOf.get(row.id) === 'published' && row._status === 'draft') {
        report.open.push(key);
        continue;
      }

      await payload.update({
        collection: source.collection as never,
        id: row.id as number,
        data: {
          ...(data.keywords ? { keywords: asRows(data.keywords) } : {}),
          ...(data.questions ? { questions: asRows(data.questions) } : {}),
        } as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });

      if (words) {
        report.filled.push({
          key,
          keywords: data.keywords?.length ?? 0,
          questions: data.questions?.length ?? 0,
        });
      } else {
        report.named += 1;
      }
    }
  }

  const code = new Set(
    ROUTE_PAGES.flatMap((entry) =>
      sitesServing(entry.route).map((site) => `${site}:${entry.path ?? `/${entry.route}`}`),
    ),
  );
  for (const key of Object.keys(PAGE_METADATA)) {
    if (seen.has(key)) continue;
    (code.has(key) ? report.inCode : report.unresolved).push(key);
  }
  return report;
}

/** The step of `pnpm seed`: the same work, in four lines. */
export async function seedSearchFields(payload: Payload): Promise<void> {
  const report = await fillSearchFields(payload);
  console.log(
    `  ključne reči i pitanja upisani na ${String(report.filled.length)} strana, ` +
      `drugi nazivi na još ${String(report.named)}`,
  );
  for (const key of report.unresolved) console.warn(`  nema strane za ${key}, preskočeno`);
}

async function rowsOf(
  payload: Payload,
  source: Source,
  draft: boolean,
): Promise<Record<string, unknown>[]> {
  const found = await payload.find({
    collection: source.collection as never,
    limit: 0,
    pagination: false,
    depth: 0,
    draft,
    overrideAccess: true,
  });
  return found.docs as Record<string, unknown>[];
}

/** What the file has for this page, minus every field that already holds something. */
function emptyOnly(row: Record<string, unknown>, words: PageMetadata): Partial<PageMetadata> {
  return {
    ...(words.keywords.length && !filledIn(row.keywords) ? { keywords: words.keywords } : {}),
    ...(words.questions.length && !filledIn(row.questions) ? { questions: words.questions } : {}),
  };
}

/** The other names for a document the file does not know. */
function guessed(row: Record<string, unknown>, source: Source): Partial<PageMetadata> {
  if (filledIn(row.keywords)) return {};
  const words = otherNames(ownWords(row, source));
  return words.length ? { keywords: words } : {};
}

/** Are these keywords exactly what the seed itself wrote? */
function isGuess(row: Record<string, unknown>, source: Source): boolean {
  if (!filledIn(row.keywords)) return false;
  const now = (row.keywords as { text?: unknown }[]).map((one) => String(one.text ?? ''));
  const guess = otherNames(ownWords(row, source));
  return now.length === guess.length && now.every((word, index) => word === guess[index]);
}

function ownWords(row: Record<string, unknown>, source: Source): string {
  return [row[source.titleField], ...source.excerptFields.map((field) => row[field])]
    .filter((one) => typeof one === 'string')
    .join(' ');
}

/** The names for this text that the text itself does not use. */
function otherNames(text: string): string[] {
  const said = new Set(tokens(text));
  const out = new Set<string>();

  for (const word of said) {
    for (const other of SEEDED_SYNONYMS[word] ?? []) {
      if (!said.has(fold(other))) out.add(other);
    }
  }
  return [...out].slice(0, 6);
}

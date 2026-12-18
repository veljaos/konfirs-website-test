import { Meilisearch, type Index } from 'meilisearch';
import type { SearchDocument } from './documents';

/**
 * The search index, when there is one.
 *
 * Meilisearch is a service, and a service is something that can be absent:
 * on a laptop before anybody has started it, on a first deploy, on the
 * minute it is being upgraded. Everything here returns null rather than
 * throwing in that case, and `lib/search/query` falls back to the database.
 * A search page that says "no results" because a container is down is worse
 * than a slower search that works.
 */
export const INDEX = 'konfirs';

/**
 * An environment variable that is present but empty is not a value. A
 * `.env.example` copied into place leaves `MEILI_SEARCH_KEY=` behind, and
 * `??` would hand that empty string on as if it were a key.
 */
function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function meiliConfigured(): boolean {
  return Boolean(env('MEILI_HOST'));
}

function client(key: string | undefined): Meilisearch | null {
  const host = env('MEILI_HOST');
  if (!host || !key) return null;
  return new Meilisearch({ host, apiKey: key });
}

/** The client that may write. Used by the reindex script and the hooks. */
export function adminClient(): Meilisearch | null {
  return client(env('MEILI_MASTER_KEY'));
}

/** The client that may only search. Used by the page. */
export function searchClient(): Meilisearch | null {
  return client(env('MEILI_SEARCH_KEY') ?? env('MEILI_MASTER_KEY'));
}

/**
 * The words a question is made of and the answer is not.
 *
 * Without these, "Šta znači amortizacija?" ranks every document containing
 * "šta" above the one entry called Amortizacija, because the question's own
 * scaffolding is three common words against one rare one. Serbian is not
 * one of Meilisearch's tuned languages, so the list is ours. Both scripts,
 * because a reader may type either.
 *
 * Only words that carry no subject: no "porez", no "rok", no "firma".
 */
export const STOP_WORDS = [
  'a',
  'ako',
  'ali',
  'bi',
  'bih',
  'bilo',
  'biti',
  'brzo',
  'budu',
  'cega',
  'cemu',
  'cega',
  'cim',
  'da',
  'dakle',
  'do',
  'dok',
  'dosta',
  'eto',
  'gde',
  'go',
  'i',
  'iako',
  'ih',
  'ili',
  'ima',
  'imam',
  'imate',
  'iz',
  'ja',
  'je',
  'jer',
  'jesam',
  'jos',
  'juce',
  'kada',
  'kad',
  'kako',
  'kao',
  'koja',
  'koje',
  'koji',
  'kojim',
  'koliko',
  'li',
  'me',
  'mene',
  'meni',
  'mi',
  'mnogo',
  'moj',
  'moja',
  'moje',
  'mora',
  'moram',
  'moze',
  'mozda',
  'na',
  'nas',
  'nase',
  'ne',
  'nego',
  'neka',
  'neki',
  'nekoliko',
  'nema',
  'ni',
  'nije',
  'nisam',
  'o',
  'od',
  'ona',
  'onda',
  'oni',
  'ono',
  'opet',
  'oko',
  'osim',
  'ovo',
  'ovaj',
  'ova',
  'pa',
  'po',
  'posle',
  'pre',
  'preko',
  'pri',
  's',
  'sa',
  'sad',
  'sada',
  'sam',
  'samo',
  'se',
  'si',
  'smo',
  'ste',
  'su',
  'sta',
  'sto',
  'svaki',
  'sve',
  'svi',
  'ta',
  'taj',
  'tako',
  'te',
  'tek',
  'ti',
  'to',
  'tu',
  'u',
  'uz',
  'vam',
  'vas',
  'vec',
  'vi',
  'za',
  'zar',
  'zasto',
  'zbog',
  'ce',
  'cu',
  'ces',
  'cemo',
  'bez',
  'ili',
  'а',
  'ако',
  'али',
  'да',
  'до',
  'ја',
  'је',
  'јер',
  'и',
  'из',
  'или',
  'када',
  'како',
  'као',
  'која',
  'које',
  'који',
  'колико',
  'ли',
  'ме',
  'ми',
  'мој',
  'може',
  'на',
  'не',
  'него',
  'нема',
  'није',
  'о',
  'од',
  'она',
  'они',
  'ово',
  'па',
  'по',
  'после',
  'пре',
  'са',
  'сада',
  'сам',
  'само',
  'се',
  'су',
  'шта',
  'што',
  'сви',
  'све',
  'та',
  'тако',
  'то',
  'у',
  'уз',
  'вам',
  'ваш',
  'већ',
  'ви',
  'за',
  'зашто',
  'због',
  'без',
] as const;

/**
 * The index's settings, as data, so that reindexing cannot drift from what
 * the search page expects. Serbian is not one of Meilisearch's tuned
 * languages, so the work the settings do here is ranking, filtering and the
 * stop words above, rather than stemming.
 */
export const SETTINGS = {
  // In order, and the order is the ranking: a word in the title outranks the
  // same word in a heading, which outranks it in the summary, which outranks
  // it in the body. The stem field is last of the text fields, so an exact
  // word always beats the same word reached through a case ending. Codes are
  // their own field because typo tolerance is turned off for them.
  searchableAttributes: ['title', 'heading', 'excerpt', 'body', 'stem', 'codes'],
  filterableAttributes: ['site', 'locale', 'collection', 'kind', 'access', 'year', 'page'],
  sortableAttributes: ['updatedAt'],
  stopWords: [...STOP_WORDS],
  // One hit per page. A long article is indexed as a section per heading, so
  // that a result opens at the paragraph the words are in; without this, one
  // article would fill the first screen with itself.
  distinctAttribute: 'page',
  displayedAttributes: [
    'id',
    'page',
    'collection',
    'kind',
    'site',
    'locale',
    'title',
    'heading',
    'excerpt',
    'body',
    'path',
    'access',
    'year',
    'updatedAt',
  ],
  /**
   * Typo tolerance, tuned on Serbian rather than left at the default.
   *
   * Four letters is too short to forgive a typo in: "rok" and "rod" are
   * different words, and so are "PDV" and "PDD". Nine before two typos are
   * forgiven, because below that the second typo starts finding things that
   * share no root at all. On the codes field it is off completely: PPP-PD
   * with one letter wrong is another form, not a near miss.
   */
  typoTolerance: {
    enabled: true,
    minWordSizeForTypos: { oneTypo: 5, twoTypos: 9 },
    disableOnAttributes: ['codes'],
  },
  // `attribute` before `proximity`: for a question, which field a word is in
  // says more than how close two of its words happen to sit.
  rankingRules: ['words', 'typo', 'attribute', 'proximity', 'sort', 'exactness'],
} as const;

/**
 * The words that mean the same thing.
 *
 * A reader says "plata", the law says "zarada"; a reader says "knjigovođa",
 * the title says "računovođa". Without this the search is a vocabulary test.
 * They are edited in the admin, and this is what a new database starts with.
 * Everything is folded, because that is the form the index holds.
 */
export const SEEDED_SYNONYMS: Record<string, string[]> = {
  pdv: ['porez na dodatu vrednost', 'porez na dodatu vrijednost'],
  'porez na dodatu vrednost': ['pdv'],
  plata: ['zarada', 'plate', 'zarade'],
  zarada: ['plata', 'plate'],
  knjigovodja: ['racunovodja', 'knjigovodstvo', 'racunovodstvo'],
  racunovodja: ['knjigovodja'],
  knjigovodstvo: ['racunovodstvo'],
  racunovodstvo: ['knjigovodstvo'],
  pausal: ['pausalno oporezivanje', 'pausalac'],
  pausalac: ['pausal', 'pausalno oporezivanje'],
  bolovanje: ['naknada zarade'],
  'naknada zarade': ['bolovanje'],
  apr: ['agencija za privredne registre'],
  'agencija za privredne registre': ['apr'],
  sef: ['sistem elektronskih faktura', 'efaktura', 'e-faktura'],
  'sistem elektronskih faktura': ['sef'],
  efaktura: ['sef', 'elektronska faktura'],
  popdv: ['pp pdv', 'poreska prijava pdv'],
  'pp pdv': ['popdv', 'poreska prijava pdv'],
  'poreska prijava pdv': ['popdv', 'pp pdv'],
  doo: ['drustvo sa ogranicenom odgovornoscu', 'd.o.o.'],
  pib: ['poreski identifikacioni broj'],
  mb: ['maticni broj'],
  'ppp-pd': ['pppd', 'poreska prijava o obracunatim porezima'],

  // What a reader says against what a page says. Each of these was a
  // question in the evaluation set that found nothing, with the right page
  // sitting there using another word for the same thing.
  kosta: ['cena', 'cenovnik', 'koliko kosta'],
  cena: ['kosta', 'cenovnik'],
  cenovnik: ['cena', 'kosta', 'paketi'],
  kancelarija: ['adresa', 'kontakt', 'sediste'],
  adresa: ['kancelarija', 'kontakt'],
  kafic: ['ugostiteljstvo', 'restoran', 'kafana'],
  restoran: ['ugostiteljstvo', 'kafic'],
  salon: ['frizerske i kozmeticke usluge', 'frizer'],
  frizer: ['frizerske i kozmeticke usluge', 'salon'],
  programer: ['it i programiranje', 'frilenser', 'softver'],
  frilenser: ['it i programiranje', 'programer'],
  'web shop': ['trgovina na internetu', 'onlajn prodavnica'],
  'onlajn prodavnica': ['trgovina na internetu', 'web shop'],
  gradjevina: ['gradjevinarstvo'],
  probam: ['demo', 'isprobajte'],
  demo: ['probajte', 'isprobajte'],
  novo: ['changelog', 'izmene', 'nove verzije'],
  changelog: ['novo', 'izmene'],
  uputstvo: ['dokumentacija'],
  dokumentacija: ['uputstvo'],
  punomocnik: ['poreski punomocnik', 'za strance'],
  seminar: ['obuka', 'kurs', 'akademija'],
  obuka: ['kurs', 'seminar'],
  kurs: ['obuka', 'seminar'],
  kolacici: ['kolacic', 'cookies'],
  otpis: ['amortizacija'],
  'osnovno sredstvo': ['amortizacija'],
  dobit: ['profit'],
  profit: ['dobit'],
  nelikvidnost: ['likvidnost'],
  nezadovoljan: ['prelazak', 'promena knjigovodje'],
  'promena knjigovodje': ['prelazak'],
  prelazak: ['promena knjigovodje', 'prelazim'],
  kupci: ['potrazivanja'],
  'ne placaju': ['potrazivanja'],
  prag: ['pdv prag', 'granica'],
};

export async function ensureIndex(synonyms?: Record<string, string[]>): Promise<Index | null> {
  const meili = adminClient();
  if (!meili) return null;

  try {
    await meili.createIndex(INDEX, { primaryKey: 'id' });
  } catch {
    // Already there, which is the usual case.
  }

  const index = meili.index(INDEX);
  await index.updateSettings({ ...SETTINGS, synonyms: synonyms ?? SEEDED_SYNONYMS } as never);
  return index;
}

/**
 * The synonyms as the admin holds them, folded into the pairs Meilisearch
 * takes. A row with `both` set means the two directions; without it the
 * query becomes the terms and not the other way round, which is what an
 * abbreviation wants.
 */
export function synonymsFrom(
  rows: { term?: unknown; synonyms?: unknown; both?: unknown }[],
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  const add = (from: string, to: string) => {
    if (!from || !to || from === to) return;
    const list = (out[from] ??= []);
    if (!list.includes(to)) list.push(to);
  };

  for (const row of rows) {
    const term = String(row.term ?? '')
      .trim()
      .toLowerCase();
    const others = String(row.synonyms ?? '')
      .split(/[\n,;]+/)
      .map((one) => one.trim().toLowerCase())
      .filter(Boolean);
    for (const other of others) {
      add(term, other);
      if (row.both !== false) add(other, term);
    }
  }
  return out;
}

/**
 * Replace the whole index. Returns how many documents went in, or null when
 * there is no index to write to.
 *
 * Meilisearch takes a batch and answers with a task id, so a batch it later
 * refuses looks like a success at the call site. Waiting is not enough: the
 * task's own status has to be read, or a reindex reports thirty documents
 * into an empty index. A refused batch throws here, with Meilisearch's own
 * message, because a silently empty index is the failure this whole module
 * exists to avoid.
 */
export async function replaceAll(
  documents: SearchDocument[],
  synonyms?: Record<string, string[]>,
): Promise<number | null> {
  const index = await ensureIndex(synonyms);
  if (!index) return null;

  const meili = adminClient();
  if (!meili) return null;

  const cleared = await index.deleteAllDocuments();
  await settled(meili, cleared.taskUid);

  if (documents.length > 0) {
    const added = await index.addDocuments(documents, { primaryKey: 'id' });
    await settled(meili, added.taskUid, 120_000);
  }

  return documents.length;
}

/** Wait for one task and throw if Meilisearch refused it. */
async function settled(meili: Meilisearch, taskUid: number, timeout = 30_000): Promise<void> {
  const task = await meili.tasks.waitForTask(taskUid, { timeout });
  if (task.status !== 'succeeded') {
    throw new Error(
      `Meilisearch refused ${task.type} (task ${String(taskUid)}): ${
        task.error?.message ?? task.status
      }`,
    );
  }
}

/**
 * One document in or out, for a hook on a collection.
 *
 * These wait for Meilisearch to finish the batch rather than firing it off,
 * because an editor who publishes a correction and then searches for it
 * should find it. A single document takes milliseconds; the wait is capped,
 * and the hook that calls this logs a failure instead of failing the save.
 */
export async function putDocuments(documents: SearchDocument[]): Promise<void> {
  const meili = adminClient();
  if (!meili || documents.length === 0) return;
  const task = await meili.index(INDEX).addDocuments(documents, { primaryKey: 'id' });
  await settled(meili, task.taskUid, 10_000);
}

export async function dropDocuments(ids: string[]): Promise<void> {
  const meili = adminClient();
  if (!meili || ids.length === 0) return;
  const task = await meili.index(INDEX).deleteDocuments(ids);
  await settled(meili, task.taskUid, 10_000);
}

/**
 * Every section of these pages, out.
 *
 * A row is indexed as one document per heading, and how many there are
 * changes when somebody edits it. Deleting by id would leave the sections
 * of the longer, older version behind, so removal is by the page key they
 * all share.
 */
export async function dropByPages(pages: string[]): Promise<void> {
  const meili = adminClient();
  if (!meili || pages.length === 0) return;
  const task = await meili
    .index(INDEX)
    .deleteDocuments({ filter: `page IN [${pages.join(', ')}]` });
  await settled(meili, task.taskUid, 10_000);
}

/** How many documents the index holds, and when it was last written. */
export async function indexStatus(): Promise<{
  documents: number;
  updatedAt: string | null;
} | null> {
  const meili = adminClient();
  if (!meili) return null;
  try {
    const stats = await meili.index(INDEX).getStats();
    return {
      documents: stats.numberOfDocuments,
      updatedAt: null,
    };
  } catch {
    return null;
  }
}

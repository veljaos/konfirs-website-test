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
  /*
   * The wrapping of a message somebody writes rather than types into a
   * search box. Round 8: every one of these is in half the documents on
   * the site, so left in they decide the ranking and the two words that
   * matter do not. `lib/search/serbian.ts` drops them from the query; the
   * index drops them from the documents, so the two agree.
   */
  'treba',
  'trebalo',
  'trebam',
  'potrebno',
  'potreban',
  'potrebna',
  'hocu',
  'hoce',
  'hteo',
  'htela',
  'zelim',
  'molim',
  'molimo',
  'pozdrav',
  'zdravo',
  'postovani',
  'hvala',
  'unapred',
  'jel',
  'jeli',
  'dal',
  'neko',
  'nekome',
  'kaze',
  'kazete',
  'recite',
  'pitanje',
  'pitanja',
  'jedno',
  'interesuje',
  'zanima',
  'zanimalo',
  'pomoc',
  'pomoci',
  'dobar',
  'dan',
  'lep',
  'lepo',
  'srdacan',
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
  // The order is the weight: `attribute` ranking reads it. A question an
  // editor wrote is the strongest match there is, because it is the whole
  // of what a reader typed; the keywords sit just under the title, which is
  // what round 7c asked for; the body is last, as it always was.
  searchableAttributes: [
    'questions',
    'title',
    'keywords',
    'titleStem',
    'heading',
    'excerpt',
    'body',
    'stem',
    'codes',
  ],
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
/**
 * The terms whose list works in one direction only.
 *
 * "Cena knjigovodstva" should lead to Računovodstvo and the questionnaire,
 * but somebody reading Računovodstvo is not asking about a price, so the
 * reverse would drag the wrong pages into half the searches. Same for the
 * form code: PPP-PD leads to porez po odbitku, not the other way round.
 */
export const ONE_WAY_SYNONYMS = new Set(['ppp-pd', 'ponuda', 'cena knjigovodstva']);

export const SEEDED_SYNONYMS: Record<string, string[]> = {
  adresa: ['kontakt', 'kancelarija', 'javite se'],
  'agencija za privredne registre': ['apr'],
  'aktiva i pasiva': ['bilans stanja'],
  amortizacija: ['otpis', 'otpis osnovnog sredstva'],
  'angazovanje na kratko': ['ugovor o delu', 'ugovor na kratko'],
  apr: ['agencija za privredne registre'],
  'bilans stanja': ['aktiva i pasiva'],
  bolovanje: ['naknada zarade'],
  'brisanje firme': ['likvidacija', 'zatvaranje firme', 'gasenje firme'],
  bruto: ['bruto zarada'],
  'bruto zarada': ['bruto'],
  cena: ['kosta', 'cenovnik'],
  'cena knjigovodstva': ['racunovodstvo', 'upitnik'],
  cenovnik: ['cena', 'kosta', 'paketi'],
  cfo: ['finansijski direktor'],
  changelog: ['nove verzije', 'sta je novo', 'novo', 'izmene'],
  'citac kartice': ['liro bridge', 'potpis licnom kartom'],
  demo: ['probajte', 'isprobajte'],
  dobit: ['profit'],
  dokumentacija: ['uputstvo'],
  doo: ['drustvo sa ogranicenom odgovornoscu', 'd.o.o.'],
  'dopunski rad': ['honorarni posao', 'posao pored stalnog'],
  'dugovanja kupaca': ['potrazivanja', 'nenaplaceno'],
  'e-commerce': ['web shop', 'online prodavnica', 'internet prodaja', 'trgovina na internetu'],
  'e-faktura': ['sef', 'sistem elektronskih faktura', 'efaktura'],
  efaktura: ['sef', 'sistem elektronskih faktura', 'e-faktura', 'elektronska faktura'],
  esir: ['fiskalizacija', 'fiskalna kasa', 'fiskalni racun', 'kasa'],
  'finansijski direktor': ['cfo'],
  'finansijski izvestaj': [
    'zavrsni racun',
    'finansiski izvestaj',
    'godisnji finansijski izvestaj',
    'gfi',
  ],
  'finansiski izvestaj': [
    'zavrsni racun',
    'finansijski izvestaj',
    'godisnji finansijski izvestaj',
    'gfi',
  ],
  fiskalizacija: ['fiskalna kasa', 'fiskalni racun', 'kasa', 'esir'],
  'fiskalna kasa': ['fiskalizacija', 'fiskalni racun', 'kasa', 'esir'],
  'fiskalni racun': ['fiskalizacija', 'fiskalna kasa', 'kasa', 'esir'],
  freelancer: ['frilenser', 'it', 'programiranje', 'programer'],
  frilenser: ['freelancer', 'it', 'programiranje', 'programer', 'it i programiranje'],
  frizer: ['frizerske i kozmeticke usluge', 'salon'],
  'gasenje firme': ['likvidacija', 'zatvaranje firme', 'brisanje firme'],
  gfi: [
    'zavrsni racun',
    'finansijski izvestaj',
    'finansiski izvestaj',
    'godisnji finansijski izvestaj',
  ],
  'godisnji finansijski izvestaj': [
    'zavrsni racun',
    'finansijski izvestaj',
    'finansiski izvestaj',
    'gfi',
  ],
  gradjevina: ['gradjevinarstvo'],
  'honorarni posao': ['dopunski rad', 'posao pored stalnog'],
  'internet prodaja': ['web shop', 'online prodavnica', 'trgovina na internetu', 'e-commerce'],
  it: ['frilenser', 'freelancer', 'programiranje', 'programer'],
  'javite se': ['kontakt', 'adresa', 'kancelarija'],
  kafic: ['restoran', 'ugostiteljstvo', 'kafana'],
  kancelarija: ['kontakt', 'adresa', 'javite se', 'sediste'],
  kasa: ['fiskalizacija', 'fiskalna kasa', 'fiskalni racun', 'esir'],
  knjigovodja: ['racunovodja', 'knjigovodstvo', 'racunovodstvo'],
  knjigovodstvo: ['knjigovodja', 'racunovodja', 'racunovodstvo'],
  kolacici: ['kolacic', 'cookies'],
  konsalting: ['konsultant', 'konsultantske usluge'],
  konsultant: ['konsultantske usluge', 'konsalting'],
  'konsultantske usluge': ['konsultant', 'konsalting'],
  kontakt: ['adresa', 'kancelarija', 'javite se'],
  'kontrola poreske': ['poreska kontrola', 'poreska inspekcija'],
  kosta: ['cena', 'cenovnik', 'koliko kosta'],
  kupci: ['potrazivanja'],
  kurs: ['srednji kurs', 'kursna lista', 'nbs kurs', 'obuka', 'seminar'],
  'kursna lista': ['kurs', 'srednji kurs', 'nbs kurs'],
  'licni dohodak': ['plata', 'zarada'],
  likvidacija: ['zatvaranje firme', 'gasenje firme', 'brisanje firme'],
  'liro bridge': ['citac kartice', 'potpis licnom kartom'],
  mb: ['maticni broj'],
  'menjam knjigovodju': ['prelazak', 'promena knjigovodje'],
  'na ruke': ['neto', 'neto zarada'],
  'naknada zarade': ['bolovanje'],
  'nbs kurs': ['kurs', 'srednji kurs', 'kursna lista'],
  'ne placaju': ['potrazivanja'],
  nelikvidnost: ['likvidnost'],
  nenaplaceno: ['potrazivanja', 'dugovanja kupaca'],
  neto: ['na ruke', 'neto zarada'],
  'neto zarada': ['neto', 'na ruke'],
  nezadovoljan: ['prelazak', 'promena knjigovodje'],
  'nove verzije': ['changelog', 'sta je novo'],
  novo: ['changelog', 'izmene', 'nove verzije'],
  obuka: ['kurs', 'seminar'],
  'onlajn prodavnica': ['trgovina na internetu', 'web shop'],
  'online prodavnica': ['web shop', 'internet prodaja', 'trgovina na internetu', 'e-commerce'],
  'open source': ['otvoreni kod'],
  osnivanje: ['otvaranje firme', 'registracija firme'],
  'osnovno sredstvo': ['amortizacija'],
  otpis: ['amortizacija', 'otpis osnovnog sredstva'],
  'otpis osnovnog sredstva': ['amortizacija', 'otpis'],
  'otvaranje firme': ['osnivanje', 'registracija firme'],
  'otvoreni kod': ['open source'],
  pausal: ['pausalac', 'pausalno oporezivanje'],
  pausalac: ['pausal', 'pausalno oporezivanje'],
  'pausalno oporezivanje': ['pausal', 'pausalac'],
  pdv: ['porez na dodatu vrednost', 'porez na dodatu vrijednost'],
  pib: ['poreski identifikacioni broj'],
  plata: ['zarada', 'licni dohodak', 'plate', 'zarade'],
  ponuda: ['upitnik'],
  'poreska inspekcija': ['poreska kontrola', 'kontrola poreske'],
  'poreska kontrola': ['poreska inspekcija', 'kontrola poreske'],
  'poreska prijava pdv': ['pp pdv'],
  'poreski punomocnik': ['porezni punomocnik', 'tax representative'],
  'porez na dodatu vrednost': ['pdv'],
  'porezni punomocnik': ['poreski punomocnik', 'tax representative'],
  'posao pored stalnog': ['dopunski rad', 'honorarni posao'],
  'potpis licnom kartom': ['liro bridge', 'citac kartice'],
  potrazivanja: ['dugovanja kupaca', 'nenaplaceno'],
  'povezana lica': ['transferne cene', 'transfer pricing'],
  'pp pdv': ['poreska prijava pdv'],
  'ppp-pd': ['porez po odbitku', 'neto bruto', 'pppd', 'poreska prijava o obracunatim porezima'],
  prag: ['pdv prag', 'granica'],
  prelazak: ['promena knjigovodje', 'menjam knjigovodju', 'prelazim'],
  probam: ['demo', 'isprobajte'],
  profit: ['dobit'],
  programer: ['frilenser', 'freelancer', 'it', 'programiranje', 'it i programiranje', 'softver'],
  programiranje: ['frilenser', 'freelancer', 'it', 'programer'],
  'promena knjigovodje': ['prelazak', 'menjam knjigovodju'],
  punomocnik: ['poreski punomocnik', 'za strance'],
  racunovodja: ['knjigovodja', 'knjigovodstvo', 'racunovodstvo'],
  racunovodstvo: ['knjigovodja', 'racunovodja', 'knjigovodstvo'],
  'registracija firme': ['osnivanje', 'otvaranje firme'],
  restoran: ['kafic', 'ugostiteljstvo'],
  salon: ['frizerske i kozmeticke usluge', 'frizer'],
  sef: ['sistem elektronskih faktura', 'e-faktura', 'efaktura'],
  seminar: ['obuka', 'kurs', 'akademija'],
  'sistem elektronskih faktura': ['sef', 'e-faktura', 'efaktura'],
  'srednji kurs': ['kurs', 'kursna lista', 'nbs kurs'],
  'sta je novo': ['changelog', 'nove verzije'],
  'tax representative': ['poreski punomocnik', 'porezni punomocnik'],
  'transfer pricing': ['transferne cene', 'povezana lica'],
  'transferne cene': ['transfer pricing', 'povezana lica'],
  'trgovina na internetu': ['web shop', 'online prodavnica', 'internet prodaja', 'e-commerce'],
  ugostiteljstvo: ['kafic', 'restoran'],
  'ugovor na kratko': ['ugovor o delu', 'angazovanje na kratko'],
  'ugovor o delu': ['ugovor na kratko', 'angazovanje na kratko'],
  uputstvo: ['dokumentacija'],
  'web shop': [
    'online prodavnica',
    'internet prodaja',
    'trgovina na internetu',
    'e-commerce',
    'onlajn prodavnica',
  ],
  zarada: ['plata', 'licni dohodak', 'plate'],
  'zatvaranje firme': ['likvidacija', 'gasenje firme', 'brisanje firme'],
  'zavrsni racun': [
    'finansijski izvestaj',
    'finansiski izvestaj',
    'godisnji finansijski izvestaj',
    'gfi',
  ],
  gradjevinsku: ['gradjevinarstvo', 'gradjevinski'],
  gradjevinski: ['gradjevinarstvo'],
  gradjevinska: ['gradjevinarstvo'],
  gradjevinarstvo: ['gradjevinski', 'gradjevinska'],
  amortizuje: ['amortizacija'],
  amortizovati: ['amortizacija'],
  otpisuje: ['amortizacija', 'otpis'],
  popisu: ['popis', 'inventar'],
  ulazak: ['prag', 'ulazim', 'registracija'],
  ulazim: ['prag', 'ulazak'],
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

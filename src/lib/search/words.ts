import { QUESTION_WORDS, tokens } from './serbian';

/**
 * The words a question is made of and the answer is not.
 *
 * Without these, "Šta znači amortizacija?" ranks every document containing
 * "šta" above the one entry called Amortizacija, because the question's own
 * scaffolding is three common words against one rare one. Both scripts, because
 * a reader may type either.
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
  'dok',
  'dosta',
  'eto',
  'gde',
  'go',
  'iako',
  'ih',
  'ili',
  'ima',
  'imam',
  'imate',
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
  // As they are said, and so as they are typed.
  'kolko',
  'jel',
  'dal',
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
  'ona',
  'onda',
  'oni',
  'ono',
  'opet',
  'osim',
  'ovo',
  'ovaj',
  'ova',
  'pa',
  'posle',
  'preko',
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
  'vam',
  'vec',
  'vi',
  'zar',
  'zasto',
  'zbog',
  'ce',
  'cu',
  'ces',
  'cemo',
  'ili',
  'а',
  'ако',
  'али',
  'да',
  'ја',
  'је',
  'јер',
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
  'не',
  'него',
  'нема',
  'није',
  'она',
  'они',
  'ово',
  'па',
  'после',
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
  'вам',
  'ваш',
  'већ',
  'ви',
  'зашто',
  'због',
  /*
   * The wrapping of a message somebody writes rather than types into a
   * search box. Round 8: every one of these is in half the documents on
   * the site, so left in they decide the ranking and the two words that
   * matter do not. They go out of the query and out of the
   * documents, so the two agree.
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
  'interesuje',
  'zanima',
  'zanimalo',
] as const;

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
  // The site writes "imejl" and nothing else; people type all of these.
  imejl: ['email', 'e-mail', 'mejl', 'mail', 'e-pošta', 'e-adresa'],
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
  'trgovina na internetu': [
    'web shop',
    'webshop',
    'online prodavnica',
    'internet prodaja',
    'e-commerce',
  ],
  ugostiteljstvo: ['kafic', 'restoran'],
  'ugovor na kratko': ['ugovor o delu', 'angazovanje na kratko'],
  'ugovor o delu': ['ugovor na kratko', 'angazovanje na kratko'],
  uputstvo: ['dokumentacija'],
  // One word, as people write it, and the way it is said in Serbian. Round
  // 9 named "webshop" as a query that found nothing; it found nothing
  // because nobody had written it down.
  webshop: ['web shop', 'online prodavnica', 'trgovina na internetu', 'internet prodaja'],
  'veb shop': ['web shop', 'trgovina na internetu'],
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

/** One phrase and the phrases it also means, in one direction. */
export interface Synonym {
  from: string;
  to: string[];
}

/** A row of "Sinonimi u pretrazi", as Payload hands it over. */
export interface SynonymRow {
  term?: unknown;
  synonyms?: unknown;
  both?: unknown;
}

/** The list a database starts with, in the shape the admin keeps it in. */
export const SEEDED_ROWS: SynonymRow[] = Object.entries(SEEDED_SYNONYMS).map(([term, others]) => ({
  term,
  synonyms: others.join(', '),
  both: !ONE_WAY_SYNONYMS.has(term),
}));

/**
 * The synonyms as the admin holds them, as pairs the search can follow.
 *
 * A row with `both` set is a group: any phrase of it leads to all the
 * others. Without it the term leads to its list and nothing leads back,
 * which is what an abbreviation wants.
 */
export function synonymsFrom(rows: SynonymRow[]): Synonym[] {
  const out: Synonym[] = [];
  for (const row of rows) {
    const term = String(row.term ?? '').trim();
    const others = String(row.synonyms ?? '')
      .split(/[\n,;]+/)
      .map((one) => one.trim())
      .filter(Boolean);
    if (!term || others.length === 0) continue;

    out.push({ from: term, to: others });
    if (row.both === false) continue;
    for (const one of others) {
      out.push({ from: one, to: [term, ...others.filter((other) => other !== one)] });
    }
  }
  return out;
}

const STOP = new Set<string>([
  ...QUESTION_WORDS,
  ...STOP_WORDS.map((word) => tokens(word).join('')),
]);

/** Whether a folded word says nothing about the subject. */
export function saysNothing(word: string): boolean {
  return STOP.has(word);
}

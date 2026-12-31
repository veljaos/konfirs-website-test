import { describe, expect, it } from 'vitest';
import type { SearchDocument } from '../documents';
import { ENGLISH_PAIRS, englishStem } from '../english';
import { SURE_FROM } from '../query';
import { buildIndex, correction, cut, distance, rank, terms } from '../ranker';
import { SEEDED_ROWS, STOP_WORDS, synonymsFrom, type SynonymRow } from '../words';

const page = (path: string, title: string, more: Partial<SearchDocument> = {}): SearchDocument => ({
  id: `pages_${path}_sr`,
  page: `pages_${path}_sr`,
  collection: 'pages',
  kind: 'strana',
  site: 'www',
  locale: 'sr',
  title,
  heading: '',
  excerpt: '',
  body: '',
  questions: '',
  keywords: '',
  year: null,
  path,
  access: 'public',
  updatedAt: '2026-12-23T00:00:00.000Z',
  ...more,
});

const index = (documents: SearchDocument[], rows: SynonymRow[] = SEEDED_ROWS) =>
  buildIndex(documents.map(cut), synonymsFrom(rows), documents[0]?.locale ?? 'sr');

const LONG = `${'Vodimo knjige, godišnji obračun, popis i svaku odluku. '.repeat(20)}`;
const SITE = [
  page('/pocetna', 'Konfirs', { body: `${LONG} Trgovina, likvidacija, amortizacija, porez.` }),
  page('/recnik/amortizacija', 'Amortizacija', {
    kind: 'pojam',
    body: 'Trošenje osnovnog sredstva.',
  }),
  page('/dokumenti/odluka-o-popisu', 'Odluka o popisu', {
    kind: 'dokument',
    excerpt: 'Za godišnji popis imovine.',
  }),
  page('/finansijski-direktor', 'Finansijski direktor', { body: LONG }),
  page('/trgovina', 'Trgovina na internetu', { body: 'Prodaja preko sajta.' }),
  page('/likvidacija', 'Likvidacija firme', { body: 'Kako se firma briše iz registra.' }),
  page('/porez-2026', 'Porez na dobit 2026', { year: 2026 }),
  page('/porez-2027', 'Porez na dobit 2027', { year: 2027 }),
  page('/porez', 'Porez na dobit', { body: 'Opšta pravila.' }),
  page('/klijent', 'Vaš klijent je Vaš'),
];
const site = index(SITE);
const first = (query: string, options = {}) => rank(site, query, options).results[0]?.page.path;

describe('the page that is the answer goes first', () => {
  it('its name beats a long page that has every word somewhere', () => {
    expect(first('Treba mi odluka za godišnji popis')).toBe('/dokumenti/odluka-o-popisu');
    expect(first('Šta je amortizacija?')).toBe('/recnik/amortizacija');
  });

  it('in either script, without diacritics and in any case', () => {
    for (const query of ['Шта је амортизација', 'amortizacijom', 'o amortizaciji']) {
      expect(first(query), query).toBe('/recnik/amortizacija');
    }
  });

  it('with a letter wrong, swapped or missing, and says how it is spelled', () => {
    for (const query of ['amortizcaija', 'amortizcija']) {
      expect(first(query), query).toBe('/recnik/amortizacija');
      expect(correction(site, query), query).toBe('amortizacija');
    }
    expect(correction(site, 'amortizacija')).toBeNull();
    expect(correction(site, 'amortizacijom')).toBeNull();
  });

  it('never takes a short word for another one', () => {
    const shop = index([
      page('/isto', 'Iste cene', { body: 'Cene su same po sebi iste.' }),
      page('/porez', 'Porez', { body: 'Porez se plaća.' }),
    ]);
    // "sarmu" is not "same", and "porze" is "porez" with two letters swapped.
    expect(correction(shop, 'recept za sarmu')).toBeNull();
    expect(rank(shop, 'recept za sarmu').results).toEqual([]);
    expect(rank(shop, 'porze').results[0]?.page.path).toBe('/porez');
  });

  it('counts a word it does not know against every page', () => {
    const [half] = rank(site, 'likvidacija kupatila').results;
    expect(half?.page.path).toBe('/likvidacija');
    expect(half?.coverage).toBeLessThan(0.5);
  });

  it('a line that says the whole question beats a page that shares a word', () => {
    const two = index([
      page('/otvaranje-racuna', 'Otvaranje računa', { keywords: 'otvoreni račun · račun u banci' }),
      page('/osnivanje-firme', 'Osnivanje firme', {
        questions: 'Hoću da otvorim firmu, odakle da počnem?',
      }),
      ...SITE,
    ]);
    expect(rank(two, 'kako da otvorim firmu').results[0]?.page.path).toBe('/osnivanje-firme');
    expect(rank(two, 'kako da otvorim firmu', { typing: true }).results[0]?.page.path).toBe(
      '/osnivanje-firme',
    );
  });

  it('shows the contact page and the legal texts only when they are asked for', () => {
    const with_contact = index([
      ...SITE,
      page('/kontakt', 'Kontakt', { body: 'Pišite nam o porezu i firmi.', excerpt: 'Porez.' }),
    ]);
    const paths = (query: string) => rank(with_contact, query).results.map((one) => one.page.path);
    expect(paths('porez firma')).not.toContain('/kontakt');
    expect(paths('kontakt')[0]).toBe('/kontakt');
  });

  it('while the last word is still being typed', () => {
    expect(first('amor')).toBeUndefined();
    expect(first('amor', { typing: true })).toBe('/recnik/amortizacija');
  });

  it('and nothing at all for words that are nowhere', () => {
    expect(rank(site, 'zzzqqq').results).toEqual([]);
    expect(rank(site, 'kako da li').results).toEqual([]);
  });

  it('one word that is known is enough, whatever stands around it', () => {
    expect(first('postvoani molim vas hitno likvidacija za radinka')).toBe('/likvidacija');
  });
});

describe('a code is matched letter for letter', () => {
  const forms = index([page('/a', 'Obrazac M4'), page('/b', 'Obrazac M8')]);
  it('and never corrected into its neighbour', () => {
    expect(rank(forms, 'M8').results.map((one) => one.page.path)).toEqual(['/b']);
    expect(rank(forms, 'M5').results).toEqual([]);
  });
});

describe('synonyms', () => {
  it('match as a phrase with a stop word in it', () => {
    for (const query of ['web shop', 'webshop', 'online prodavnica']) {
      expect(first(query), query).toBe('/trgovina');
    }
  });

  it('go both ways only when the row says so', () => {
    const documents = [page('/upitnik', 'Upitnik'), page('/ponuda', 'Ponuda')];
    const one = index(documents, [{ term: 'ponuda', synonyms: 'upitnik', both: false }]);
    expect(rank(one, 'ponuda').results).toHaveLength(2);
    expect(rank(one, 'upitnik').results).toHaveLength(1);
    const both = index(documents, [{ term: 'ponuda', synonyms: 'upitnik', both: true }]);
    expect(rank(both, 'upitnik').results).toHaveLength(2);
  });

  it('count for less than the word itself', () => {
    const documents = [page('/zarada', 'Zarada'), page('/plata', 'Plata')];
    const found = rank(index(documents), 'plata').results.map((one) => one.page.path);
    expect(found).toEqual(['/plata', '/zarada']);
  });
});

describe('what a filter leaves', () => {
  it('a year in the question leaves out the pages about another one', () => {
    const paths = rank(site, 'porez na dobit 2027', { year: 2027 }).results.map(
      (one) => one.page.path,
    );
    expect(paths[0]).toBe('/porez-2027');
    expect(paths).toContain('/porez');
    expect(paths).not.toContain('/porez-2026');
  });

  it('a kind narrows the list and not the counts', () => {
    const all = rank(site, 'popis i amortizacija');
    const terms = rank(site, 'popis i amortizacija', { kind: 'pojam' });
    expect(terms.results.map((one) => one.page.kind)).toEqual(['pojam']);
    expect(terms.counts).toEqual(all.counts);
  });

  it('only the hosts asked for', () => {
    expect(rank(site, 'amortizacija', { sites: ['liro'] }).results).toEqual([]);
  });
});

describe('a page is one result, opened where the words are', () => {
  const article = [
    page('/blog/firma', 'Zatvaranje firme', { body: 'Uvod.' }),
    page('/blog/firma#rokovi', 'Zatvaranje firme', {
      id: 'pages_1_s1',
      heading: 'Rokovi',
      body: 'Sve traje oko tri meseca.',
    }),
    page('/blog/firma#porezi', 'Zatvaranje firme', {
      id: 'pages_1_s2',
      heading: 'Porezi',
      body: 'Porezi se plaćaju pre brisanja.',
    }),
  ];
  const found = index(article);
  const open = (query: string) => rank(found, query).results.map((one) => one.document.path);

  it('at the section that says it', () => {
    expect(open('zatvaranje firme porezi')).toEqual(['/blog/firma#porezi']);
    expect(open('rokovi')).toEqual(['/blog/firma#rokovi']);
  });

  it('and at the top when the name says it all', () => {
    expect(open('zatvaranje firme')).toEqual(['/blog/firma']);
  });
});

describe('how much of the question is answered', () => {
  it('is all of it for a page about it, and little for one that only touches it', () => {
    expect(rank(site, 'likvidacija firme').results[0]?.coverage).toBeCloseTo(1);
    const far = rank(site, 'likvidacija brodogradilišta u stečajnom postupku').results[0];
    expect(far?.coverage).toBeLessThan(0.5);
  });
});

/**
 * A word that names a page is never a stop word.
 *
 * Round 8 swept up "jedno" and "klijent" with the greetings, and two pages
 * could not be found by their own names.
 */
describe('a question that tells a story', () => {
  const story = index([
    page('/prica', 'O nama', { body: 'Šef je ljutit, a posao čeka.' }),
    page('/imovina', 'Odluka o popisu', { body: 'Imovina se popisuje jednom godišnje.' }),
    page('/kasa', 'Fiskalna kasa', { body: 'Kasa u salonu.' }),
  ]);
  const asked = (query: string) => rank(story, query).results[0];

  it('is about the words that name something here, and not about the rest', () => {
    expect(asked('šef ljutit posao čeka a treba popis')?.page.path).toBe('/imovina');
  });

  it('and is never answered by a page without the word that decides', () => {
    const near = asked('bakšiš u kasi');
    expect(near?.page.path).toBe('/kasa');
    expect(near?.coverage).toBeLessThan(SURE_FROM);
    expect(asked('fiskalna kasa')?.coverage).toBe(1);
  });

  it('while grammar and a sum never decide', () => {
    expect(asked('koliki je popis za 80000')?.coverage).toBeGreaterThanOrEqual(SURE_FROM);
    expect(asked('hoću popis uopšte')?.coverage).toBeGreaterThanOrEqual(SURE_FROM);
  });
});

describe('a page can be found by its own name', () => {
  it.each(['Jedno pitanje', 'Arhiva pitanja', 'Vaš klijent je Vaš', 'Trgovina na internetu'])(
    '%s',
    (name) => {
      expect(terms(name, 'sr')).not.toEqual([]);
    },
  );

  it('and the wrapping of a message is still dropped', () => {
    for (const word of ['pozdrav', 'hvala', 'jel', 'molim', 'unapred']) {
      expect(STOP_WORDS as readonly string[]).toContain(word);
    }
  });
});

describe('English is an index of its own', () => {
  const english = index([
    page('/accounting', 'Accounting', { locale: 'en', body: 'Invoices and payroll.' }),
    page('/about', 'About us', { locale: 'en' }),
  ]);

  it('with its own endings and its own empty words', () => {
    expect(rank(english, 'who does the invoicing').results[0]?.page.path).toBe('/accounting');
    expect(englishStem('companies')).toBe(englishStem('company'));
    expect(englishStem('taxes')).toBe(englishStem('tax'));
    expect(englishStem('business')).toBe('business');
  });
});

describe('the distance between two spellings', () => {
  it('counts two swapped letters as one mistake and gives up early', () => {
    expect(distance('porez', 'poerz', 2)).toBe(1);
    expect(distance('porez', 'poreza', 1)).toBe(1);
    expect(distance('porez', 'zarada', 2)).toBe(3);
  });
});

/**
 * Ten times today's site, on the machine the tests run on.
 *
 * The target is a query under 30 ms at the ninety-fifth percentile with
 * 5,000 documents, so that growing the site is never a reason to bring a
 * search service back.
 */
describe('speed', () => {
  it('answers in under 30 ms with 5,000 documents', () => {
    // A made-up language with the shape of a real one: a few words that are
    // everywhere and a long tail that is rare.
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const parts = ['ra', 'ko', 'mi', 'lju', 'ste', 'pro', 'vod', 'gra', 'nic', 'zem', 'blo', 'dun'];
    const word = (at: number) =>
      [at % 12, Math.floor(at / 12) % 12, Math.floor(at / 144) % 12, Math.floor(at / 1728) % 12]
        .map((one) => parts[one])
        .join('');
    const text = (length: number) =>
      Array.from({ length }, () => word(Math.floor(random() ** 3 * 20_000))).join(' ');
    const many = Array.from({ length: 5000 }, (_, at) =>
      page(`/strana-${String(at)}`, text(5), {
        id: String(at),
        excerpt: text(20),
        body: text(250),
        keywords: text(6),
      }),
    );
    const big = index(many);

    const times: number[] = [];
    for (let at = 0; at < 200; at += 1) {
      // Every third question has a word nobody ever wrote, the slow case.
      const query = `${text(6)}${at % 3 === 0 ? ` ${word(at * 97)}x` : ''}`;
      // The best of three: what the ranker takes, and not what another program
      // on the same machine took from it while the suite was running.
      const took = [0, 1, 2].map(() => {
        const start = performance.now();
        rank(big, query);
        return performance.now() - start;
      });
      times.push(Math.min(...took));
    }
    times.sort((one, two) => one - two);
    const p95 = times[Math.floor(times.length * 0.95)]!;
    console.log(
      `  5000 dokumenata: mediana ${times[100]!.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`,
    );
    expect(p95).toBeLessThan(30);
  }, 60_000);
});

describe('the English words of the trade', () => {
  it('finds the price when somebody asks for the cost', () => {
    const pages = [
      page('/pricing', 'Price list', { locale: 'en' }),
      page('/modules', 'Modules', { locale: 'en' }),
    ];
    const english = buildIndex(pages.map(cut), ENGLISH_PAIRS, 'en');
    expect(rank(english, 'how much does it cost').results[0]?.page.path).toBe('/pricing');
  });
});

import { describe, expect, it } from 'vitest';
import { namedFirst, type SearchHit } from '../query';
import {
  SEEDED_SYNONYMS,
  indexedPhrase,
  searchablePhrase,
  searchableSynonyms,
  STOP_WORDS,
} from '../meili';
import { lexicalQuery } from '../serbian';

/**
 * A synonym has to be written in the form the index holds.
 *
 * Round 9 found the one defect that made three queries return nothing at
 * all. Meilisearch takes its stop words out of every document and out of
 * every query, and then matches a synonym phrase exactly as it was pushed.
 * "Trgovina na internetu" holds "na": the document is indexed without it,
 * the query loses it too, and the synonym keeps it and matches neither.
 * "Web shop", "webshop" and "online prodavnica" found nothing, with the
 * synonym correctly set in the admin.
 */
describe('a phrase on its way to the index', () => {
  it('loses the stop words, because the index already has', () => {
    expect(searchablePhrase('trgovina na internetu')).toBe('trgovina internetu');
    expect(searchablePhrase('Trgovina Na Internetu')).toBe('trgovina internetu');
    // "preko" is a stop word too, so it goes the same way.
    expect(searchablePhrase('prodaja preko interneta')).toBe('prodaja interneta');
  });

  it('folds the diacritics, because the index holds the folded form', () => {
    expect(searchablePhrase('knjigovođa')).toBe('knjigovodja');
    expect(searchablePhrase('PAUŠAL')).toBe('pausal');
  });

  it('comes back empty when there is nothing but stop words in it', () => {
    expect(searchablePhrase('da li')).toBe('');
    expect(searchablePhrase('   ')).toBe('');
  });
});

describe('the synonyms as they are pushed', () => {
  const pushed = searchableSynonyms(SEEDED_SYNONYMS);

  it('writes every key in the form a query arrives in', () => {
    // A key is compared against what is left of the query, so normalising a
    // key twice has to change nothing. A key that fails this can never
    // match, which is exactly what "trgovina na internetu" did.
    const wrong = Object.keys(pushed).filter((term) => searchablePhrase(term) !== term);
    expect(wrong).toEqual([]);
  });

  it('writes every value in the form the document holds', () => {
    // A value is matched against the documents as a phrase, so it keeps
    // every word. Folding is all that is applied.
    const wrong: string[] = [];
    for (const others of Object.values(pushed)) {
      for (const other of others) if (indexedPhrase(other) !== other) wrong.push(other);
    }
    expect(wrong).toEqual([]);
  });

  it('keeps the pairs that matter', () => {
    expect(pushed['web shop']).toContain('trgovina na internetu');
    expect(pushed['trgovina internetu']).toContain('web shop');
    expect(pushed.webshop).toContain('trgovina na internetu');
  });

  it('drops a phrase that is only stop words, instead of pushing one that cannot match', () => {
    const made = searchableSynonyms({
      'da li': ['porez'],
      porez: ['da li', 'porezi'],
    });
    // "da li" cannot be written in a form the index holds, so it is not a
    // key and it is not a value. What is left is the pairing that can work.
    expect(made).toEqual({ porez: ['porezi'] });
  });

  it('never maps a phrase to itself', () => {
    const made = searchableSynonyms({ 'trgovina internetu': ['trgovina internetu'] });
    expect(Object.keys(made)).toEqual([]);
  });
});

/**
 * A word that names a page is never a stop word.
 *
 * Round 8 added the words a person wraps a question in — pozdrav, hvala,
 * jel — and swept up four that name things on this site with them:
 * "Jedno pitanje" is a service on Intelligence, "Vaš klijent je Vaš" is a
 * page on Liro. With those as stop words the index held neither name and
 * neither page could be found by its own name.
 *
 * Round 10 measured "pitanje" and "vas" again and put them back among the
 * words taken out of a query, where they help more questions than they
 * hurt. They stay out of the index's own stop words, so the documents still
 * hold the whole name, and a page typed by its whole name goes first
 * whatever is left of the query (`namedFirst`).
 */
describe('a page can be found by its own name', () => {
  const NAMES = [
    'Jedno pitanje',
    'Arhiva pitanja',
    'Vaš klijent je Vaš',
    'Trgovina na internetu',
    'Odluka o popisu',
    'Dan državnosti',
  ];

  it.each(NAMES)('%s survives the index', (name) => {
    expect(searchablePhrase(name)).not.toBe('');
  });

  it.each(NAMES)('%s survives the query', (name) => {
    expect(lexicalQuery(name).trim()).not.toBe('');
  });

  it('stays whole in the index, whatever the query loses', () => {
    for (const word of ['jedno', 'pitanje', 'vas', 'klijent']) {
      expect(STOP_WORDS as readonly string[], word).not.toContain(word);
    }
  });

  it('goes first when the whole of it was typed', () => {
    const hit = (title: string) => ({ title, path: `/${title}` }) as SearchHit;
    const hits = [hit('Konsalting i usluge'), hit('Vaš klijent je Vaš'), hit('Jedno pitanje')];
    expect(namedFirst(hits, 'vas klijent je vas')[0]?.title).toBe('Vaš klijent je Vaš');
    expect(namedFirst(hits, 'Једно питање')[0]?.title).toBe('Jedno pitanje');
    expect(namedFirst(hits, 'klijent')).toEqual(hits);
  });

  it('still drops the wrapping of a message', () => {
    for (const word of ['pozdrav', 'hvala', 'jel', 'molim', 'unapred']) {
      expect(STOP_WORDS as readonly string[]).toContain(word);
    }
  });
});

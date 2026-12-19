import type { Payload } from 'payload';
import { ONE_WAY_SYNONYMS, SEEDED_SYNONYMS } from '../../src/lib/search/meili';
import { upsert } from './helpers';

/**
 * The synonyms a new database starts with.
 *
 * Without them the search is a vocabulary test: a reader says "plata", the
 * law says "zarada", and the one who fails the test is the one who needed
 * the answer most. The list lives in code as the starting point and in the
 * admin as the thing Veljko edits; the seed copies one into the other once,
 * and never touches a row again.
 */
export async function seedSearch(payload: Payload): Promise<void> {
  for (const [term, synonyms] of Object.entries(SEEDED_SYNONYMS)) {
    await upsert(
      payload,
      'searchSynonyms',
      { term: { equals: term } },
      { term, synonyms: synonyms.join(', '), both: !ONE_WAY_SYNONYMS.has(term) },
    );
  }

  /*
   * Form codes, and the ways people write them.
   *
   * A code is never corrected towards a neighbour, so this list is the
   * whole of the tolerance. Where the page that answers a code is not
   * written yet, the row carries no address: the search then falls back to
   * the words, and Veljko fills the address when the page exists.
   */
  for (const form of FORM_ALIASES) {
    await upsert(
      payload,
      'formAliases',
      { code: { equals: form.code } },
      {
        code: form.code,
        aliases: form.aliases.join(', '),
        path: form.path ?? '',
        site: form.site ?? 'insights',
        title: form.title ?? '',
      },
    );
  }

  /*
   * The two questions whose answer is a page, not a ranking.
   *
   * Konfirs has no price list for bookkeeping, so "koliko košta" has one
   * honest answer: the service page and the questionnaire, after which the
   * price is given in writing. And somebody asking about trainings wants
   * the Akademija, which ranking will not find from the word "obuka" alone
   * while the catalogue is small.
   */
  for (const pin of SEEDED_PINS) {
    await upsert(payload, 'searchPins', { query: { equals: pin.query } }, pin);
  }
}

const FORM_ALIASES: {
  code: string;
  aliases: string[];
  path?: string;
  site?: string;
  title?: string;
}[] = [
  {
    code: 'PPP-PD',
    aliases: ['PPPD', 'PPD', 'PP PD', 'PPP PD', 'PP-PD', 'pojedinačna poreska prijava'],
    path: '/recnik/ppp-pd',
    site: 'insights',
    title: 'PPP-PD',
  },
  // No page for these two yet: Veljko writes the terms, then fills the
  // address here. Until then the row only teaches the search that the
  // spellings are one thing.
  { code: 'PP ODO', aliases: ['PODO', 'ODO', 'PP-ODO', 'PPODO'] },
  { code: 'PP PDV', aliases: ['PPPDV', 'PP-PDV', 'PDV prijava', 'poreska prijava PDV'] },
];

const SEEDED_PINS: {
  query: string;
  path: string;
  title: string;
  excerpt: string;
  site: string;
}[] = [
  {
    query: 'koliko košta vaše knjigovodstvo',
    path: '/racunovodstvo',
    title: 'Računovodstvo',
    excerpt: 'Cenu dajemo pisano, posle upitnika i pogleda u knjige.',
    site: 'www',
  },
  {
    query: 'cena knjigovodstva',
    path: '/racunovodstvo',
    title: 'Računovodstvo',
    excerpt: 'Cenu dajemo pisano, posle upitnika i pogleda u knjige.',
    site: 'www',
  },
  {
    query: 'imate li obuke',
    path: '/',
    title: 'Konfirs Akademija',
    excerpt: 'Obuke, seminari i kursevi, sa katalogom svega što je objavljeno.',
    site: 'akademija',
  },
  {
    query: 'kada počinju obuke',
    path: '/kursevi',
    title: 'Katalog obuka',
    excerpt: 'Svaka obuka sa datumom početka, ili oznakom da ide svojim tempom.',
    site: 'akademija',
  },
];

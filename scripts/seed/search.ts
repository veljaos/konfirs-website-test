import type { Payload } from 'payload';
import { SEEDED_SYNONYMS } from '../../src/lib/search/meili';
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
      { term, synonyms: synonyms.join(', '), both: true },
    );
  }
}

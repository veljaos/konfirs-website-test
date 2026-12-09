/**
 * Postgres gives every row a numeric id, so a relationship field is written
 * as a number. Ids arrive from forms and headers as strings, and a string
 * would be rejected by the generated types and by the database.
 *
 * These two helpers are the single place that conversion happens, so a change
 * of id strategy is one file rather than every call site.
 */

/**
 * The id of an optional relationship, however it arrives: a number at depth
 * 0, a numeric string from a form, or the populated row itself once Payload
 * has fetched it. The populated case is not a nicety: a page read at depth 2
 * gets objects, and a helper that answered null for those turned a working
 * page into a 404.
 */
export function relationId(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
  if (value !== null && typeof value === 'object' && 'id' in value) {
    return relationId((value as { id: unknown }).id);
  }
  return null;
}

export function relationIds(value: unknown): number[] {
  const list = Array.isArray(value) ? value : [];
  return list.map(relationId).filter((id): id is number => id !== null);
}

/**
 * The id of a relationship however it arrives: a number at depth 0, an object
 * with an id once Payload has populated it, or a numeric string from a form.
 *
 * It throws rather than returning null, because every caller is code that has
 * just read the row and knows the relationship is required. A null there
 * would travel into a query and come back as "no rows", which is the hardest
 * kind of bug to see.
 */
export function refId(value: unknown): number {
  const direct = relationId(value);
  if (direct !== null) return direct;
  throw new Error('A relationship that should have been set is empty.');
}

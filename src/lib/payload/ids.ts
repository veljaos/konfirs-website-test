/**
 * Postgres gives every row a numeric id, so a relationship field is written
 * as a number. Ids arrive from forms and headers as strings, and a string
 * would be rejected by the generated types and by the database.
 *
 * These two helpers are the single place that conversion happens, so a change
 * of id strategy is one file rather than every call site.
 */

export function relationId(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
  return null;
}

export function relationIds(value: unknown): number[] {
  const list = Array.isArray(value) ? value : [];
  return list.map(relationId).filter((id): id is number => id !== null);
}

import { createHash } from 'node:crypto';

/**
 * The document's fingerprint: SHA-256 over the canonical JSON of what it
 * prints.
 *
 * Canonical as RFC 8785 has it, so that the same document always hashes the
 * same whatever order the fields happened to be in: keys sorted by their code
 * units, no whitespace, numbers as JavaScript writes them. The hash is
 * printed on the document and seeds the patterns on it, so it has to be
 * reproducible by anybody holding the same data, including whoever checks it
 * years from now.
 */

export type Canonical =
  string | number | boolean | null | Canonical[] | { [key: string]: Canonical };

export function canonicalJson(value: Canonical): string {
  if (value === null || typeof value === 'boolean' || typeof value === 'number') {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new TypeError('A fingerprint cannot be taken over an infinite number.');
    }
    return JSON.stringify(value);
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;

  const keys = Object.keys(value).sort((first, second) =>
    first < second ? -1 : first > second ? 1 : 0,
  );
  const pairs = keys
    .filter((key) => value[key] !== undefined)
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key] as Canonical)}`);
  return `{${pairs.join(',')}}`;
}

export function fingerprint(value: Canonical): string {
  return createHash('sha256').update(canonicalJson(value), 'utf8').digest('hex');
}

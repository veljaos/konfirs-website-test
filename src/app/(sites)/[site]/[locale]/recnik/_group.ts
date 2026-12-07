/**
 * Grouping the glossary by first letter.
 *
 * Serbian in Latin script has digraphs — Dž, Lj, Nj — which are single
 * letters in the alphabet but two characters in a string. They are grouped
 * under their first character here rather than given headings of their own:
 * a reader scanning an index looks for D, L and N, and three extra headings
 * with one term each help nobody. If Veljko wants the strict alphabet, this
 * is the one function to change.
 */

type Row = Record<string, unknown>;

export function firstLetter(term: string): string {
  const first = term.trim().charAt(0).toLocaleUpperCase('sr-RS');
  return /[0-9]/.test(first) ? '#' : first || '#';
}

export function groupByLetter(rows: Row[]): [string, Row[]][] {
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const letter = firstLetter(String(row.term ?? ''));
    const list = groups.get(letter);
    if (list) list.push(row);
    else groups.set(letter, [row]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'sr-RS'));
}

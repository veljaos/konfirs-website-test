/**
 * A code list is pasted, not typed.
 *
 * A šifarnik is hundreds of rows: payment codes, municipality codes, the
 * activity classification. Entering those into an array field in the admin
 * one row at a time is not work anybody would do twice, and whoever
 * maintains the list already has it in a spreadsheet or in a file from the
 * authority that publishes it. So the list is one text field, and this
 * reads a table out of whatever was pasted into it.
 *
 * It accepts what a person actually has to hand: a copy out of Excel, which
 * is tab separated; a file from an authority, which in Serbia is usually
 * semicolon separated; and an ordinary comma separated file. The separator
 * is worked out from the header line rather than asked for, because being
 * asked is one more thing to get wrong.
 *
 * The first line is the header, and it names the columns that the page and
 * the exports then use. A line starting with `#` is a note to whoever
 * maintains the list and is not a row.
 */

export interface CodeTable {
  columns: string[];
  rows: string[][];
}

const SEPARATORS = ['\t', ';', ',', '|'] as const;

/**
 * The separator that splits the header into the most columns.
 *
 * A header that does not split at all is a list of one column, and the
 * answer is then the comma: it does not matter which, and saying so keeps
 * the answer the same from one call to the next.
 */
export function sniffSeparator(header: string): string {
  let best = ',';
  let most = 1;
  for (const candidate of SEPARATORS) {
    const count = splitLine(header, candidate).length;
    if (count > most) {
      most = count;
      best = candidate;
    }
  }
  return best;
}

/** One line into cells, honouring the quoting rules of RFC 4180. */
function splitLine(line: string, separator: string): string[] {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i] as string;
    if (quoted) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"' && cell.trim() === '') {
      quoted = true;
      cell = '';
      continue;
    }
    if (char === separator) {
      cells.push(cell.trim());
      cell = '';
      continue;
    }
    cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

/**
 * Everything after the header, squared off to the header's width: a short
 * row is padded and a long one is cut, so the page never has to ask whether
 * a cell exists. A row whose cells are all empty is dropped.
 */
export function parseTable(text: string): CodeTable {
  const lines = text
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '' && !line.trimStart().startsWith('#'));

  const header = lines[0];
  if (header === undefined) return { columns: [], rows: [] };

  const separator = sniffSeparator(header);
  const columns = splitLine(header, separator);

  const rows: string[][] = [];
  for (const line of lines.slice(1)) {
    const cells = splitLine(line, separator);
    const row = columns.map((_column, index) => cells[index] ?? '');
    if (row.some((cell) => cell !== '')) rows.push(row);
  }

  return { columns, rows };
}

/**
 * The rows that hold the words searched for, all of them, in any column and
 * in any order. Case and Serbian diacritics are ignored, so `sifra` finds
 * `šifra`: the person searching is at a keyboard that may not have our
 * letters on it.
 */
export function filterRows(table: CodeTable, query: string): string[][] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return table.rows;
  return table.rows.filter((row) => {
    const haystack = fold(row.join(' '));
    return words.every((word) => haystack.includes(word));
  });
}

const FOLDED: Record<string, string> = {
  š: 's',
  đ: 'd',
  č: 'c',
  ć: 'c',
  ž: 'z',
};

function fold(value: string): string {
  return value
    .toLowerCase()
    .replace(/[šđčćž]/g, (char) => FOLDED[char] ?? char)
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '');
}

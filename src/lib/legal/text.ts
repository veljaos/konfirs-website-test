/**
 * The one way a legal text is written: an empty line starts a paragraph,
 * lines that begin with "- " are a list, lines that begin with "|" are a
 * table whose first row is its head, and `[words](/address)` is a link.
 *
 * Rich text would carry more, and none of it belongs in a contract. This
 * reads the same on the page, in the search and on the printed document.
 */
export type LegalBlock =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] };

const cells = (line: string): string[] =>
  line
    .replace(/^\|/, '')
    .replace(/\|\s*$/, '')
    .split('|')
    .map((cell) => cell.trim());

export function readLegal(source: string): LegalBlock[] {
  const out: LegalBlock[] = [];
  for (const part of source.replaceAll('\r', '').split(/\n\s*\n/)) {
    let open: { mark: string; lines: string[] } | null = null;
    const close = () => {
      if (!open) return;
      const { mark, lines } = open;
      open = null;
      if (mark === '-')
        out.push({ kind: 'list', items: lines.map((line) => line.slice(2).trim()) });
      else if (mark === '|') {
        const [head = [], ...rows] = lines
          .map(cells)
          .filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)));
        out.push({
          kind: 'table',
          head,
          rows: rows.map((row) => head.map((_, at) => row[at] ?? '')),
        });
      } else out.push({ kind: 'text', text: lines.join(' ') });
    };
    for (const line of part.split('\n').map((one) => one.trim())) {
      if (!line) continue;
      const mark = line.startsWith('- ') ? '-' : line.startsWith('|') ? '|' : '';
      if (open && (open as { mark: string }).mark !== mark) close();
      open ??= { mark, lines: [] };
      open.lines.push(line);
    }
    close();
  }
  return out;
}

export interface LegalSpan {
  text: string;
  href?: string;
}

/** A sentence in pieces, with its links taken out of the brackets. */
export function spans(text: string): LegalSpan[] {
  const out: LegalSpan[] = [];
  let from = 0;
  for (const match of text.matchAll(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*|mailto:[^)\s]+)\)/g,
  )) {
    if (match.index > from) out.push({ text: text.slice(from, match.index) });
    out.push({ text: String(match[1]), href: String(match[2]) });
    from = match.index + match[0].length;
  }
  if (from < text.length) out.push({ text: text.slice(from) });
  return out;
}

export const withoutLinks = (text: string): string =>
  spans(text)
    .map((span) => span.text)
    .join('');

export type LegalValues = Record<string, string>;

const NAME = /\{\{([a-z_]+)\}\}/g;

/** The names in double braces a text asks for. */
export const namesIn = (text: string): string[] => [
  ...new Set([...text.matchAll(NAME)].map((match) => String(match[1]))),
];

export const fillLegal = (text: string, values: LegalValues): string =>
  text
    .replace(NAME, (whole, name: string) => values[name] ?? whole)
    // The number comes from the settings, so its word has to follow it.
    .replace(
      /(?<![\d.,])(\d+) (mesec[ia]|dana|godina)(?!\p{L})/gu,
      (_whole, number: string, unit) =>
        `${number} ${counted(Number(number), unit === 'meseca' ? 'meseci' : (unit as Unit))}`,
    );

type Unit = 'meseci' | 'dana' | 'godina';
const COUNTED: Record<Unit, [one: string, few: string]> = {
  meseci: ['mesec', 'meseca'],
  dana: ['dan', 'dana'],
  godina: ['godina', 'godine'],
};

/** 1 mesec, 3 meseca, 12 meseci, 21 dan. */
function counted(number: number, unit: Unit): string {
  const last = number % 10;
  const teen = number % 100 >= 11 && number % 100 <= 14;
  if (last === 1 && !teen) return COUNTED[unit][0];
  return last >= 2 && last <= 4 && !teen ? COUNTED[unit][1] : unit;
}

/** A whole text without its links, for a place that shows plain words. */
export const plainText = (source: {
  lead: string;
  articles: { heading: string; text: string }[];
}): string =>
  [source.lead, ...source.articles.map((one) => `${one.heading}\n${withoutLinks(one.text)}`)]
    .filter(Boolean)
    .join('\n\n');

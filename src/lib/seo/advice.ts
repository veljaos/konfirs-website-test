import { DESCRIPTION_MAX, DESCRIPTION_MIN, TITLE_MAX } from './words';

/**
 * What is worth having before a post goes out. Advice: nothing here stops
 * anybody. The one thing that does is the unwritten-text rule, and it lives
 * with the other refusals in the publish guards.
 */
export interface PostDraft {
  title: string;
  description: string;
  tldr: string;
  body: unknown;
  hasCover: boolean;
  coverAlt: string;
  hasAuthor: boolean;
  hasReviewer: boolean;
  hasYear: boolean;
}

export interface Advice {
  done: boolean;
  text: string;
}

interface Node {
  type?: string;
  text?: string;
  fields?: { url?: string; linkType?: string; doc?: unknown };
  children?: Node[];
  root?: Node;
}

function walk(node: Node | null | undefined, see: (one: Node) => void): void {
  if (!node || typeof node !== 'object') return;
  see(node);
  for (const child of node.children ?? []) walk(child, see);
}

const OURS = /^https?:\/\/(?:[a-z]+\.)?konfirs\.com(?:[/?#]|$)/i;
/** A law, a rulebook or a rate: something a reader will want to check. */
const NEEDS_SOURCE =
  /\bzakon(?:a|u|om|i|ima)?\b|\bpravilnik|\buredb[aeiou]|službeni glasnik|sl\. ?glasnik|\bstop[aeiu]\b|\d\s?%/i;

export function readBody(body: unknown): { ours: number; outside: number; text: string } {
  const root = (body as Node | null)?.root ?? (body as Node | null);
  const ours = new Set<string>();
  let outside = 0;
  let text = '';
  walk(root, (node) => {
    if (typeof node.text === 'string') text += `${node.text} `;
    if (node.type !== 'link' && node.type !== 'autolink') return;
    const url = node.fields?.url ?? '';
    if (node.fields?.linkType === 'internal') ours.add(JSON.stringify(node.fields.doc));
    else if (/^\/(?!\/)/.test(url) || OURS.test(url)) ours.add(url.replace(/[?#].*$/, ''));
    else if (/^https?:/i.test(url)) outside += 1;
  });
  return { ours: ours.size, outside, text };
}

/** Sentences, without counting the point after an ordinal or in "d.o.o.". */
export function sentences(text: string): number {
  return (
    text
      .replace(/\b(?:d\.o\.o|a\.d|npr|tj|itd|čl|st|br|sl)\./gi, 'x')
      .match(/[^.!?]+[.!?]+(?=\s+[A-ZČĆŽŠĐ„]|\s*$)/g) ?? []
  ).length;
}

export function postAdvice(post: PostDraft): Advice[] {
  const { ours, outside, text } = readBody(post.body);
  const title = post.title.length;
  const description = post.description.length;
  return [
    {
      done: title > 0 && title <= TITLE_MAX,
      text: `Naslov za Google do ${String(TITLE_MAX)} znakova (sada ${String(title)})`,
    },
    {
      done: description >= DESCRIPTION_MIN && description <= DESCRIPTION_MAX,
      text: `Opis za Google od ${String(DESCRIPTION_MIN)} do ${String(DESCRIPTION_MAX)} znakova (sada ${String(description)})`,
    },
    {
      done: sentences(post.tldr) === 3,
      text: `Sažetak u tri rečenice (sada ${String(sentences(post.tldr))})`,
    },
    {
      done: post.hasCover && post.coverAlt.trim() !== '',
      text:
        post.hasCover && !post.coverAlt.trim()
          ? 'Naslovna slika ima opis za one koji je ne vide (slika je tu, opis nije)'
          : 'Naslovna slika, sa opisom za one koji je ne vide',
    },
    { done: ours >= 2, text: `Bar dva linka ka našim stranama (sada ${String(ours)})` },
    {
      done: !NEEDS_SOURCE.test(text) || outside > 0,
      text: NEEDS_SOURCE.test(text)
        ? 'Izvor za svaki propis i svaku stopu: tekst ih pominje, a nema linka ka propisu'
        : 'Izvor za svaki propis i svaku stopu',
    },
    { done: post.hasAuthor && post.hasReviewer, text: 'Autor i osoba koja je pregledala tekst' },
    { done: post.hasYear, text: 'Godina za koju tekst važi' },
  ];
}

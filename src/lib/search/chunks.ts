/**
 * A document, cut into the pieces a reader would quote.
 *
 * A whole article is the wrong unit for a vector: an embedding of two
 * thousand words is an average of everything in them, and the one paragraph
 * that answers the question is lost in it. A single sentence is the wrong
 * unit too: it carries no context, so "u tom slučaju rok je 15 dana" means
 * nothing on its own.
 *
 * A few paragraphs is the unit that works: long enough to stand alone, short
 * enough to be about one thing. The title is prefixed to every chunk, so a
 * passage from the middle of an article still knows what article it is in,
 * and the first chunk is the title and the summary alone: the vector for
 * what the document is called, which is what a one-word question asks for.
 */

/** About this many characters per chunk, counted in whole paragraphs. */
const TARGET = 900;

/** A chunk shorter than this is folded into the one before it. */
const MINIMUM = 180;

/** The hard cap: a paragraph longer than this is split on sentences. */
const LIMIT = 1600;

export interface Chunk {
  /** 0, 1, 2 … within its document. */
  position: number;
  text: string;
}

/** Paragraphs, with the runs of blank lines and stray spaces taken out. */
function paragraphs(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/** A paragraph that is longer than the cap, cut on sentence ends. */
function sentences(text: string): string[] {
  const parts = text.split(/(?<=[.!?:])\s+/);
  const out: string[] = [];
  let current = '';
  for (const part of parts) {
    if (current && current.length + part.length + 1 > TARGET) {
      out.push(current);
      current = part;
      continue;
    }
    current = current ? `${current} ${part}` : part;
  }
  if (current) out.push(current);
  return out;
}

/**
 * The chunks of one document.
 *
 * `title` is repeated at the top of each one. It costs a few tokens and it
 * buys the thing that matters: every chunk is self-describing, so a hit can
 * be shown as a passage of a named article rather than as a loose paragraph.
 */
export function chunksOf(title: string, body: string, summary = ''): Chunk[] {
  const blocks: string[] = [];
  for (const part of paragraphs(body)) {
    if (part.length > LIMIT) blocks.push(...sentences(part));
    else blocks.push(part);
  }

  const joined: string[] = [];
  let current = '';
  for (const block of blocks) {
    if (current && current.length + block.length + 1 > TARGET) {
      joined.push(current);
      current = block;
      continue;
    }
    current = current ? `${current}\n${block}` : block;
  }
  if (current) {
    // A last scrap is part of the paragraph before it, not a chunk of its own.
    if (current.length < MINIMUM && joined.length > 0) {
      joined[joined.length - 1] = `${joined[joined.length - 1] ?? ''}\n${current}`;
    } else {
      joined.push(current);
    }
  }

  const head = title.trim();

  // The first chunk is the name of the thing, and its summary if it has one.
  // Without it, a glossary entry called "Amortizacija" with two hundred
  // words under it is one vector of mostly prose, and the question "šta
  // znači amortizacija" lands on whichever long page talks about everything.
  // A short, precise vector for the name is what answers that question.
  const name = summary.trim() ? `${head}\n\n${summary.trim()}` : head;
  const out: Chunk[] = head ? [{ position: 0, text: name }] : [];

  joined.forEach((text) => {
    out.push({
      position: out.length,
      text: head ? `${head}\n\n${text}` : text,
    });
  });

  return out;
}

/**
 * What an editor wrote about the page, as passages of their own.
 *
 * A question is closest to another question. Folded into the text they
 * would be one sentence of many; on its own, "Kako da promenim
 * knjigovođu?" is exactly what somebody types, and the page it is written
 * on is the answer. The keywords go in together, under the title.
 *
 * Their positions are below zero, which is how the search knows they are a
 * way in and not text to print under a result.
 */
export function askedChunks(title: string, questions: string, keywords: string): Chunk[] {
  const asked = questions
    .split(' \u00b7 ')
    .map((one) => one.trim())
    .filter(Boolean);
  const texts = keywords.trim() ? [...asked, `${title.trim()}: ${keywords.trim()}`] : asked;
  return texts.map((text, index) => ({ position: -1 - index, text }));
}

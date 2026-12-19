import type { Payload } from 'payload';

/**
 * One-time: what round 7c changed in text and in fields, applied to a
 * database that was seeded before it.
 *
 * Three things:
 *  - POPDV is abolished from 01.01.2027, so it is not asked for anywhere;
 *  - every Rečnik term now has its definition in a field of its own, and on
 *    an older database that text sits in the rich-text body;
 *  - the two pages that must not go live half written get their box ticked.
 *
 * Safe to run twice: a sentence that is already the new one is not found,
 * a term that already has a definition is left alone, and a box that is
 * already ticked is not written again.
 */

/** Whole strings replaced, wherever they are found. */
const SENTENCES: [string, string][] = [
  [
    'Bruto bilans za tekuću godinu, poslednje prijave (PPP-PD, POPDV ili PP PDV) i poslednji završni račun.',
    'Bruto bilans za tekuću godinu, poslednje prijave (PPP-PD i PP PDV) i poslednji završni račun.',
  ],
  // Written into O nama earlier in this same round, and out again: round
  // six took every sentence about telephones off the site, and this was
  // one more wording of the same thing.
  [
    'Telefon ne objavljujemo. Pišite nam i odgovor stiže pisano, radnim danom u roku od 24 sata.',
    'Isti podaci stoje na svakom predračunu i računu koji dobijete.',
  ],
];

function rewrite(value: unknown, depth = 0): { value: unknown; changed: boolean } {
  if (depth > 12) return { value, changed: false };

  if (typeof value === 'string') {
    let next = value;
    for (const [from, to] of SENTENCES) if (next === from) next = to;
    return { value: next, changed: next !== value };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const kept = value.map((row) => {
      const next = rewrite(row, depth + 1);
      changed = changed || next.changed;
      return next.value;
    });
    return { value: kept, changed };
  }

  if (value && typeof value === 'object') {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
      const next = rewrite(one, depth + 1);
      changed = changed || next.changed;
      out[key] = next.value;
    }
    return { value: out, changed };
  }

  return { value, changed: false };
}

/** Every paragraph of a Lexical document, in order, as plain text. */
function paragraphs(body: unknown): string[] {
  const root = (body as { root?: { children?: unknown[] } } | null)?.root;
  if (!root || !Array.isArray(root.children)) return [];

  const out: string[] = [];
  for (const node of root.children as Record<string, unknown>[]) {
    if (node.type !== 'paragraph') continue;
    const text = (Array.isArray(node.children) ? node.children : [])
      .map((child) => String((child as Record<string, unknown>).text ?? ''))
      .join('')
      .trim();
    if (text) out.push(text);
  }
  return out;
}

/**
 * The definition moves out of the body and into its own field.
 *
 * Round 7c made the definition the first thing a term carries: two to four
 * plain sentences, printed under the heading. Everything a term had before
 * is in the rich-text body, so the paragraphs move across and the body is
 * emptied, which is what the term pages have been rendering all along.
 * A term whose body holds more than four sentences keeps the body: the
 * first paragraphs become the definition only where they are the whole of
 * it, and anything else is Veljko's to split.
 */
async function definitionsOutOfTheBody(payload: Payload): Promise<number> {
  const found = await payload.find({
    collection: 'glossary',
    limit: 0,
    pagination: false,
    depth: 0,
    draft: true,
    overrideAccess: true,
  });

  let touched = 0;
  for (const row of found.docs as unknown as Record<string, unknown>[]) {
    if (String(row.definition ?? '').trim() !== '') continue;
    const parts = paragraphs(row.body);
    if (!parts.length) continue;

    const text = parts.join('\n\n');
    const sentences = text
      .split(/(?<![0-9])[.!?]+(?:\s+|$)/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (sentences.length < 2 || sentences.length > 4) {
      console.log(
        `  „${String(row.term ?? '')}”: ${String(sentences.length)} rečenica, ostaje Veljku da podeli`,
      );
      continue;
    }

    await payload.update({
      collection: 'glossary',
      id: row.id as number,
      data: { definition: text, body: null } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    touched += 1;
    console.log(`  „${String(row.term ?? '')}”: definicija je u svom polju`);
  }
  return touched;
}

/** The pages whose empty text would mislead whoever opens them. */
const HELD = ['pravno/opsta-pravila-poslovanja', 'za-strance'];

async function holdTheUnwrittenPages(payload: Payload): Promise<number> {
  let touched = 0;
  for (const slug of HELD) {
    const found = await payload.find({
      collection: 'pages',
      where: { and: [{ site: { equals: 'www' } }, { slug: { equals: slug } }] },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    });
    const row = found.docs[0] as unknown as Record<string, unknown> | undefined;
    if (!row || row.holdUntilWritten === true) continue;

    await payload.update({
      collection: 'pages',
      id: row.id as number,
      data: { holdUntilWritten: true } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    touched += 1;
    console.log(`  /${slug}: ne objavljuje se dok nije napisana`);
  }
  return touched;
}

export async function roundSevenCCopy(payload: Payload): Promise<void> {
  let touched = 0;
  touched += await definitionsOutOfTheBody(payload);
  touched += await holdTheUnwrittenPages(payload);

  for (const collection of ['pages', 'posts', 'services', 'courses'] as const) {
    const found = await payload.find({
      collection,
      limit: 0,
      pagination: false,
      depth: 0,
      draft: true,
      overrideAccess: true,
    });

    for (const doc of found.docs as unknown as Record<string, unknown>[]) {
      const { id, createdAt: _c, updatedAt: _u, ...rest } = doc;
      const next = rewrite(rest);
      if (!next.changed) continue;

      await payload.update({
        collection,
        id: id as number,
        data: next.value as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      touched += 1;
      console.log(`  ${collection} #${String(id)}: POPDV izlazi iz teksta`);
    }
  }

  // The synonym list is edited in the admin, so the row may be Veljko's.
  // It is removed all the same: the form does not exist from 2027.
  const synonyms = await payload.find({
    collection: 'searchSynonyms',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  for (const row of synonyms.docs as unknown as Record<string, unknown>[]) {
    const term = String(row.term ?? '');
    const list = String(row.synonyms ?? '');
    if (term !== 'popdv' && !/\bpopdv\b/i.test(list)) continue;

    if (term === 'popdv') {
      await payload.delete({
        collection: 'searchSynonyms',
        id: row.id as number,
        overrideAccess: true,
      });
      console.log('  sinonim „popdv” je obrisan');
    } else {
      const kept = list
        .split(/[\n,]/)
        .map((one) => one.trim())
        .filter((one) => one && !/^popdv$/i.test(one));
      await payload.update({
        collection: 'searchSynonyms',
        id: row.id as number,
        data: { synonyms: kept.join(', ') },
        overrideAccess: true,
      });
      console.log(`  sinonim „${term}”: POPDV izlazi sa spiska`);
    }
    touched += 1;
  }

  if (!touched) console.log('  Sve je već po sedmoj rundi.');
}

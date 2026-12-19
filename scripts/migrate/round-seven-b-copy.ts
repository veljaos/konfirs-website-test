import type { Payload } from 'payload';

/**
 * One-time: the sentences round 7b changed, applied to a database that was
 * seeded before them.
 *
 * The seed only creates. Every one of these was changed in the seed and so
 * changed nothing anywhere the seed had already run, which is the whole
 * reason Veljko kept reading copy we had replaced.
 *
 * Safe to run twice: a sentence that is already the new one is not found.
 */

/** Whole strings replaced, wherever they are found. */
const SENTENCES: [string, string][] = [
  // Znanje promised the Akademija as something still to come. It is here.
  [
    'Kursevi i obuke idu na Konfirs akademiju, kada bude spremna.',
    'Kursevi, obuke i seminari su na Konfirs Akademiji.',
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

/**
 * The blocks and the rows that gained a field this round.
 *
 * A new field is empty on a database that already exists, which for two of
 * these means the page keeps the old shape: the home page's three equal
 * cards, and a calculator card with no large line on it. The seed sets them
 * for a fresh database; this sets them for everybody else.
 */
const BENTO_HEADINGS = ['Iz bloga', 'Najnovije sa bloga'];

const SAMPLES: Record<string, string> = {
  'neto-bruto': 'Bruto → neto',
  'pausalni-porez': 'Paušal mesečno',
  'troskovi-prve-godine': 'Prva godina',
  'pdv-prag': 'PDV prag',
  'isplati-li-se': 'Uz zaposlenje',
  'kursna-lista': 'Kurs na dan',
  'test-samostalnosti': '9 kriterijuma',
};

async function bentoOnMarketingPages(payload: Payload): Promise<number> {
  const found = await payload.find({
    collection: 'pages',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  let touched = 0;
  for (const doc of found.docs as unknown as Record<string, unknown>[]) {
    const blocks = Array.isArray(doc.blocks) ? (doc.blocks as Record<string, unknown>[]) : [];
    let changed = false;
    const next = blocks.map((block) => {
      if (
        block.blockType === 'postList' &&
        BENTO_HEADINGS.includes(String(block.heading ?? '')) &&
        block.layout !== 'bento'
      ) {
        changed = true;
        return { ...block, layout: 'bento' };
      }
      return block;
    });
    if (!changed) continue;
    await payload.update({
      collection: 'pages',
      id: doc.id as number,
      data: { blocks: next as never },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    touched += 1;
    console.log(
      `  „${String(doc.title ?? '')}”: spisak tekstova je sada raspored različitih veličina`,
    );
  }
  return touched;
}

async function calculatorSamples(payload: Payload): Promise<number> {
  const found = await payload.find({
    collection: 'calculators',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  let touched = 0;
  for (const row of found.docs as unknown as Record<string, unknown>[]) {
    const sample = SAMPLES[String(row.slug ?? '')];
    if (!sample || typeof row.sample === 'string') continue;
    await payload.update({
      collection: 'calculators',
      id: row.id as number,
      data: { sample } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    touched += 1;
    console.log(`  kalkulator „${String(row.name ?? '')}” dobija „${sample}”`);
  }
  return touched;
}

export async function roundSevenBCopy(payload: Payload): Promise<void> {
  let touched = 0;
  touched += await bentoOnMarketingPages(payload);
  touched += await calculatorSamples(payload);

  for (const collection of ['pages', 'posts', 'services', 'courses'] as const) {
    const found = await payload.find({
      collection,
      limit: 0,
      pagination: false,
      depth: 0,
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
      console.log(`  ${collection} #${String(id)}`);
    }
  }

  if (!touched) console.log('  Sve rečenice su već nove.');
}

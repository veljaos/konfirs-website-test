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

export async function roundSevenBCopy(payload: Payload): Promise<void> {
  let touched = 0;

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

import type { Payload } from 'payload';

/**
 * One-time: the handover page stops being about a „portfelj”.
 *
 * Veljko's note in round 7b: accountants do not call their own clients a
 * portfolio. It is a knjigovodstvena kancelarija, and those are klijenti. A
 * page that opens with the wrong word reads as though somebody outside the
 * trade wrote it, which on this page is the one thing it must not do.
 *
 * The page keeps everything it had and changes its address; the old one
 * answers with a permanent redirect, which lives in code (`RETIRED_PATHS`)
 * so that it works on a database nobody has migrated.
 *
 * Safe to run twice: a page that is already at the new address is not found,
 * and a sentence that no longer holds the word is not changed.
 */

const OLD_SLUG = 'predaja-portfelja';
const NEW_SLUG = 'predaja-kancelarije';

/** Whole strings replaced, wherever they are found. */
const SENTENCES: [string, string][] = [
  ['Predaja portfelja', 'Predaja knjigovodstvene kancelarije'],
  [
    'Predaja portfelja, uz dogovor koji stoji na papiru.',
    'Predaja knjigovodstvene kancelarije, bez prekida za Vaše klijente.',
  ],
  [
    'Ako se povlačite iz posla, klijenti ne moraju da ostanu bez knjigovođe preko noći. Preuzimamo portfelj uz prelazni period i uz Vaše uslove.',
    'Ako se povlačite iz posla, Vaši klijenti ne moraju da ostanu bez knjigovođe preko noći. Preuzimamo kancelariju uz prelazni period i uz Vaše uslove.',
  ],
  ['Handing over a portfolio', 'Handing over a practice'],
];

/**
 * The word inside a longer sentence.
 *
 * Only these three forms appear in what we wrote, and replacing a word by a
 * pattern everywhere would be a way to damage a sentence Veljko wrote
 * himself. Each of these is a phrase, not a word on its own.
 */
const PHRASES: [string, string][] = [
  ['predaju portfelja', 'predaju kancelarije'],
  ['predaje portfelja', 'predaje kancelarije'],
  ['Predaja portfelja', 'Predaja knjigovodstvene kancelarije'],
  ['Preuzimamo portfelj', 'Preuzimamo kancelariju'],
  ['/predaja-portfelja', '/predaja-kancelarije'],
];

function rewrite(value: unknown, depth = 0): { value: unknown; changed: boolean } {
  if (depth > 12) return { value, changed: false };

  if (typeof value === 'string') {
    let next = value;
    for (const [from, to] of SENTENCES) if (next === from) next = to;
    for (const [from, to] of PHRASES) next = next.split(from).join(to);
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

export async function officeNotPortfolio(payload: Payload): Promise<void> {
  let touched = 0;

  // The page itself, in every language it is written in.
  for (const locale of ['sr', 'en'] as const) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: OLD_SLUG } },
      locale,
      limit: 5,
      depth: 0,
      overrideAccess: true,
    });
    for (const doc of found.docs as unknown as Record<string, unknown>[]) {
      const { id, createdAt: _c, updatedAt: _u, ...rest } = doc;
      const next = rewrite(rest).value as Record<string, unknown>;
      next.slug = NEW_SLUG;
      await payload.update({
        collection: 'pages',
        id: id as number,
        locale,
        data: next as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      touched += 1;
      console.log(`  strana #${String(id)} (${locale}) je sada /${NEW_SLUG}`);
    }
  }

  // Everything else that names it: the menus, the footer, the copy of other
  // pages, and the posts that link to it.
  for (const collection of ['pages', 'posts', 'services'] as const) {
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

  for (const locale of ['sr', 'en'] as const) {
    const settings = (await payload.findGlobal({
      slug: 'siteSettings',
      locale,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>;
    const next = rewrite(settings);
    if (!next.changed) continue;
    await payload.updateGlobal({
      slug: 'siteSettings',
      locale,
      data: next.value as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    touched += 1;
    console.log(`  podešavanja (${locale})`);
  }

  if (!touched) console.log('  Reč je već svuda zamenjena.');
}

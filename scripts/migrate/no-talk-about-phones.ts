import type { Payload } from 'payload';

/**
 * One-time: take the sentences about not having a telephone out of the
 * database.
 *
 * Veljko's reasoning in round 6: people in Serbia like telephones, and a
 * site that announces it does not do them turns those people away before
 * they read anything else. There is still no number and no booking anywhere;
 * the site simply stops saying so.
 *
 * The seed only creates, so changing the seed changes nothing where it has
 * already run. This does the rewriting, once, and says what it changed.
 *
 * It is safe to run twice: a sentence that is already gone is not found.
 */

/** Whole sentences that go, wherever they are found. */
const SENTENCES = [
  'Ne držimo telefon. Sve ide pisano, da ostane zapisano i da odgovor bude proveren.',
  'Nemamo telefon i to je odluka, ne nedostatak.',
  'Poresko pitanje zaslužuje odgovor koji može da se sačuva, pošalje dalje i pročita ponovo kroz godinu. Telefonski razgovor ne ostavlja ništa od toga. Zato se sve piše: Vaše pitanje i naš odgovor.',
  'Telefon nemamo, da bi svaki odgovor ostao zapisan.',
  'Telefon ne tražimo i nemamo polje za njega.',
  'Bez telefona, sve pisano.',
  'Bez telefona i bez zakazivanja.',
  'Ne. Nemamo telefon za podršku i to je odluka.',
  'Vi ne zovete nikoga.',
  'Bez poziva i bez prezentacije.',
  'Bez poziva, bez prezentacije i bez sastanka.',
  'Bez poziva i bez sastanka za koji morate da nađete vreme.',
  'Bez poziva i bez obaveze.',
];

/** Whole blocks and whole FAQ entries that go, by what they say. */
const HEADINGS = ['Zašto nema telefona'];
const QUESTIONS = ['Zašto nema telefona?', 'Da li ću morati da zovem telefonom?'];

/** The replacement for a note that was nothing but the sentence about phones. */
const FOOTER_NOTE = 'Odgovaramo pisano, na Vašu e-adresu, radnim danom u roku od 24 sata.';

function cleanText(value: string): string {
  let out = value;
  for (const sentence of SENTENCES) out = out.replace(sentence, '');
  return out.replace(/\s{2,}/g, ' ').trim();
}

/** Every string in a document, rewritten; blocks and questions dropped. */
function clean(value: unknown, depth = 0): { value: unknown; changed: boolean } {
  if (depth > 10) return { value, changed: false };

  if (typeof value === 'string') {
    const next = cleanText(value);
    return { value: next, changed: next !== value };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const kept: unknown[] = [];
    for (const row of value) {
      const entry = row as Record<string, unknown> | null;
      const heading = typeof entry?.heading === 'string' ? entry.heading : '';
      const question = typeof entry?.question === 'string' ? entry.question : '';
      if (HEADINGS.includes(heading) || QUESTIONS.includes(question)) {
        changed = true;
        continue;
      }
      const cleaned = clean(row, depth + 1);
      changed = changed || cleaned.changed;
      kept.push(cleaned.value);
    }
    return { value: kept, changed };
  }

  if (value && typeof value === 'object') {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [key, one] of Object.entries(value as Record<string, unknown>)) {
      const cleaned = clean(one, depth + 1);
      changed = changed || cleaned.changed;
      out[key] = cleaned.value;
    }
    return { value: out, changed };
  }

  return { value, changed: false };
}

export async function noTalkAboutPhones(payload: Payload): Promise<void> {
  let touched = 0;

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
      const cleaned = clean(rest);
      if (!cleaned.changed) continue;

      await payload.update({
        collection,
        id: id as number,
        data: cleaned.value as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      touched += 1;
      console.log(`  ${collection} #${String(id)}`);
    }
  }

  // The footer's own note, on every host.
  const settings = (await payload.findGlobal({
    slug: 'siteSettings',
    depth: 0,
    overrideAccess: true,
  })) as { sites?: Record<string, unknown>[] };

  const sites = Array.isArray(settings.sites) ? settings.sites : [];
  let footers = 0;
  const next = sites.map((row) => {
    const contact = (row.contact ?? {}) as Record<string, unknown>;
    const note = typeof contact.note === 'string' ? contact.note : '';
    const cleaned = cleanText(note);
    if (cleaned === note) return row;
    footers += 1;
    return { ...row, contact: { ...contact, note: cleaned || FOOTER_NOTE } };
  });

  if (footers) {
    await payload.updateGlobal({
      slug: 'siteSettings',
      data: { sites: next } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  footer na ${String(footers)} sajta`);
  }

  if (!touched && !footers) console.log('  Nema više nijedne rečenice o telefonu.');
}

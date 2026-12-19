import type { Payload } from 'payload';
import { SOURCES } from '../../src/lib/search/documents';
import { SEEDED_SYNONYMS } from '../../src/lib/search/meili';
import { fold, tokens } from '../../src/lib/search/serbian';

/**
 * The first pass at "Ključne reči", for content that already exists.
 *
 * Round 7c gave every content type a Pretraga i veze tab. On a database
 * that already has two hundred documents, three empty fields on each is a
 * job nobody will finish by hand, so this fills the one that can be filled
 * honestly: the other names for what a text is about, taken from the
 * synonym list Veljko edits. Nothing is invented. A word is suggested only
 * because somebody already wrote it down as meaning the same thing, and
 * only when the text does not already use it.
 *
 * Two fields are deliberately left empty.
 *
 * `questions` is Veljko's. It would have been easy to copy the questions
 * out of `fixtures/search-eval.json` into the pages they expect, and the
 * eval would have jumped: every question would be found because the page
 * would literally contain it. That is measuring the ruler with itself. The
 * panel in the admin suggests, the soft check asks for three, and the
 * number stays honest.
 *
 * `related` is Veljko's too: what an editor chose beats what a machine
 * guessed, and seeding guesses into the field would destroy the difference.
 *
 * Runs once per document: a field somebody has touched is never rewritten.
 */
export async function seedSearchFields(payload: Payload): Promise<void> {
  let touched = 0;

  for (const source of SOURCES) {
    const found = await payload
      .find({
        collection: source.collection as never,
        limit: 0,
        pagination: false,
        depth: 0,
        draft: true,
        overrideAccess: true,
      })
      .catch(() => null);
    if (!found) continue;

    for (const raw of found.docs) {
      const row = raw as Record<string, unknown>;
      if (Array.isArray(row.keywords) && row.keywords.length > 0) continue;

      const text = [
        String(row[source.titleField] ?? ''),
        ...source.excerptFields.map((field) => String(row[field] ?? '')),
      ]
        .filter(Boolean)
        .join(' ');
      const words = otherNames(text);
      if (!words.length) continue;

      await payload.update({
        collection: source.collection as never,
        id: row.id as number,
        data: { keywords: words.map((word) => ({ text: word })) } as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      touched += 1;
    }
  }

  console.log(`  ključne reči upisane na ${String(touched)} dokumenata`);
}

/** The names for this text that the text itself does not use. */
function otherNames(text: string): string[] {
  const said = new Set(tokens(text));
  const out = new Set<string>();

  for (const word of said) {
    for (const other of SEEDED_SYNONYMS[word] ?? []) {
      if (!said.has(fold(other))) out.add(other);
    }
  }
  return [...out].slice(0, 6);
}

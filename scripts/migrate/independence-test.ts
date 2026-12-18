import type { Payload } from 'payload';

/**
 * One-time: the independence test stops being an article and becomes a
 * calculator.
 *
 * Veljko's decision. The same nine criteria were explained in a blog post, in
 * a Baza znanja entry and in a question on the Računovodstvo page, and a
 * reader with a contract in front of them still had to work out which of them
 * were true of their own arrangement. The calculator asks exactly that.
 *
 * What this does, in order: creates the calculator if the seed has not, with
 * the criteria as placeholders for Veljko to write; deletes the post, the
 * entry and the question; drops the worry from the questionnaire's saved
 * answers; and points the Rečnik term at the calculator. The deleted
 * addresses answer with a permanent redirect to it, which is in the code
 * rather than here, so it works on a database nobody has migrated.
 *
 * Safe to run twice: everything is checked before it is written, and a thing
 * that is already gone is left gone.
 */

const CALCULATOR = {
  slug: 'test-samostalnosti',
  name: 'Test samostalnosti',
  kind: 'test-samostalnosti',
  description:
    'Štiklirate kriterijume koji važe za Vaš aranžman i odmah vidite na kojoj ste strani granice. Zamenjuje tekst koji je iste kriterijume objašnjavao u prozi.',
  answers: 'Da li Vaš aranžman prolazi test samostalnosti, po devet kriterijuma.',
};

const QUESTION = 'Šta je test samostalnosti i da li me se tiče?';

export async function independenceTest(payload: Payload): Promise<void> {
  const calculatorId = await ensureCalculator(payload);
  await dropPost(payload);
  await dropEntry(payload);
  await dropQuestion(payload);
  await dropWorry(payload);
  await pointTheTerm(payload, calculatorId);
}

async function ensureCalculator(payload: Payload): Promise<string | number | null> {
  const found = await payload.find({
    collection: 'calculators',
    where: { and: [{ site: { equals: 'www' } }, { slug: { equals: CALCULATOR.slug } }] },
    limit: 1,
    overrideAccess: true,
  });
  if (found.docs[0]) return found.docs[0].id;

  const created = await payload.create({
    collection: 'calculators',
    data: {
      site: 'www',
      ...CALCULATOR,
      inputs: [{ text: 'Ugovor koji potpisujete' }, { text: 'Kako posao zaista teče' }],
      assumptions: [
        { text: 'Gleda se stvarni odnos, ne naziv ugovora.' },
        {
          text: 'Ishod zavisi od celog ugovora, pa je ovo provera pre razgovora sa računovođom.',
        },
      ],
      criteria: Array.from({ length: 9 }, (_, index) => ({
        text: `[PLACEHOLDER] kriterijum ${String(index + 1)} iz zakona, doslovno`,
      })),
      failThreshold: 5,
      placeholderNote: 'Kriterijumi i prag čekaju Veljkov tekst.',
    } as never,
    overrideAccess: true,
  });
  console.log('  kalkulator „Test samostalnosti” je napravljen');
  return created.id;
}

async function dropPost(payload: Payload): Promise<void> {
  const found = await payload.find({
    collection: 'posts',
    where: { slug: { equals: 'test-samostalnosti-sta-gledati-pre-potpisa' } },
    limit: 10,
    overrideAccess: true,
  });
  for (const doc of found.docs) {
    await payload.delete({ collection: 'posts', id: doc.id, overrideAccess: true });
    console.log('  tekst „Test samostalnosti: šta pogledati pre potpisa” je obrisan');
  }
}

async function dropEntry(payload: Payload): Promise<void> {
  const found = await payload.find({
    collection: 'knowledgeBase',
    where: { slug: { equals: 'test-samostalnosti-u-praksi' } },
    limit: 10,
    overrideAccess: true,
  });
  for (const doc of found.docs) {
    await payload.delete({ collection: 'knowledgeBase', id: doc.id, overrideAccess: true });
    console.log(
      '  unos u Bazi znanja „Test samostalnosti, kako se primenjuje u praksi” je obrisan',
    );
  }
}

/**
 * The question on the Računovodstvo page, wherever an editor has moved it.
 * Pages carry their blocks as JSON, so the search is for the sentence rather
 * than for a position in a list.
 */
async function dropQuestion(payload: Payload): Promise<void> {
  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'www' } },
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  for (const page of pages.docs) {
    const blocks = page.blocks as unknown;
    if (!Array.isArray(blocks)) continue;
    let touched = false;
    const next = blocks.map((block) => {
      if (!block || typeof block !== 'object') return block;
      let out: Record<string, unknown> = block as Record<string, unknown>;
      // The FAQ block calls its rows `items`; the calculator block calls
      // them `questions`. The sentence is looked for in both.
      for (const field of ['items', 'questions'] as const) {
        const rows = out[field];
        if (!Array.isArray(rows)) continue;
        const kept = rows.filter(
          (row) =>
            !(
              row &&
              typeof row === 'object' &&
              String((row as { question?: unknown }).question ?? '').trim() === QUESTION
            ),
        );
        if (kept.length === rows.length) continue;
        touched = true;
        out = { ...out, [field]: kept };
      }
      return out;
    });
    if (!touched) continue;
    await payload.update({
      collection: 'pages',
      id: page.id,
      data: { blocks: next } as never,
      overrideAccess: true,
    });
    console.log(`  pitanje o testu samostalnosti je sklonjeno sa strane „${String(page.title)}”`);
  }
}

/**
 * The worry is no longer offered, so an answer that carries it would be an
 * answer to a question nobody can ask. The rest of the lead is untouched.
 */
async function dropWorry(payload: Payload): Promise<void> {
  // Not a `where` on the field: the value is no longer one of the select's
  // options, so Payload refuses to query by it. The rows are read and
  // filtered here instead.
  const leads = await payload.find({
    collection: 'leads',
    limit: 1000,
    depth: 0,
    overrideAccess: true,
  });
  for (const lead of leads.docs) {
    const held = (lead as unknown as { problems?: unknown }).problems;
    const problems = Array.isArray(held) ? (held as string[]) : [];
    const kept = problems.filter((problem) => problem !== 'test-samostalnosti');
    if (kept.length === problems.length) continue;
    await payload.update({
      collection: 'leads',
      id: lead.id,
      data: { problems: kept } as never,
      overrideAccess: true,
    });
    console.log(`  briga „test samostalnosti” je sklonjena sa upitnika ${String(lead.id)}`);
  }
}

/** The Rečnik term stays, and now points at the thing that answers it. */
async function pointTheTerm(payload: Payload, calculatorId: string | number | null): Promise<void> {
  if (calculatorId === null) return;
  const found = await payload.find({
    collection: 'glossary',
    where: { slug: { equals: 'test-samostalnosti' } },
    limit: 1,
    overrideAccess: true,
  });
  const term = found.docs[0];
  if (!term) return;
  const already = (term as { calculators?: unknown }).calculators;
  const ids = Array.isArray(already)
    ? already.map((entry) =>
        entry && typeof entry === 'object' && 'id' in entry
          ? (entry as { id: string | number }).id
          : (entry as string | number),
      )
    : [];
  if (ids.some((id) => String(id) === String(calculatorId))) return;
  await payload.update({
    collection: 'glossary',
    id: term.id,
    data: { calculators: [...ids, calculatorId] } as never,
    overrideAccess: true,
  });
  console.log('  pojam „Test samostalnosti” sada vodi na kalkulator');
}

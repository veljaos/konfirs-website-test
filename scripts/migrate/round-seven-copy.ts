import type { Payload } from 'payload';

/**
 * One-time: the copy decisions of round seven, applied to a database that was
 * seeded before them.
 *
 * Three things, all on the Akademija.
 *
 * The site promised "potvrdu ili sertifikat" in four places. Under the rule
 * that has been in force since round six, a completed training gives a
 * Sertifikat and nothing else automatically; a Potvrda o pohađanju is a plain
 * letter asked for from the account. So the pages stop offering a choice that
 * is not offered.
 *
 * The home page described trainings and linked to the catalogue, without a
 * single course on it. The catalogue's own cards go on it, right under the
 * hero, through the new `trainingList` block.
 *
 * And the waiting list on the page said "kada bude nove obuke".
 *
 * Safe to run twice: every change is checked before it is written, and a page
 * that already reads the new way is left alone.
 */

const SENTENCES: [string, string][] = [
  [
    'Obuke, seminari i kursevi za vlasnike i za knjigovođe. Lekcije se čitaju, znanje se proverava, a na kraju dobijate potvrdu ili sertifikat sa brojem koji svako može da proveri.',
    'Obuke, seminari i kursevi za vlasnike i za knjigovođe. Lekcije se čitaju, znanje se proverava, a na kraju dobijate sertifikat sa brojem koji svako može da proveri.',
  ],
  [
    'Lekcije se čitaju i gledaju svojim tempom, znanje se proverava testom, a na kraju dobijate potvrdu ili sertifikat sa brojem koji svako može da proveri. Prve obuke počinju 1. januara 2027.',
    'Lekcije se čitaju i gledaju svojim tempom, znanje se proverava testom, a na kraju dobijate sertifikat sa brojem koji svako može da proveri. Prve obuke počinju 1. januara 2027.',
  ],
  [
    'Potvrdu o završenoj obuci ili sertifikat, sa brojem i adresom na kojoj svako može da proveri da je naš.',
    'Sertifikat sa brojem i adresom na kojoj svako može da proveri da je naš. Ako Vam uz njega treba i obična potvrda o pohađanju, tražite je iz svog naloga.',
  ],
  [
    'Ovako izgleda. Potvrda kaže da ste obuku završili; sertifikat kaže da ste položili ispit i izdaje se samo tamo gde obuka to traži.',
    'Ovako izgleda. Sertifikat dobijate kada ispunite uslov za završetak obuke. Potvrda o pohađanju je obično pismo koje tražite iz naloga kada Vam zatreba.',
  ],
  ['Javite mi kada bude nove obuke', 'Javite mi kada bude novih obuka'],
];

/** The block the home page was missing: the catalogue's cards. */
const CATALOGUE = {
  blockType: 'trainingList',
  eyebrow: 'Obuke',
  heading: 'Šta je trenutno u ponudi.',
  intro:
    'Svaka obuka kaže kada počinje, koliko traje, šta košta i koji dokument se dobija na kraju.',
  count: 6,
  kind: 'all',
  pricing: 'all',
  startingSoon: false,
  moreLabel: 'Pogledajte sve obuke',
  anchor: 'obuke',
};

export async function roundSevenCopy(payload: Payload): Promise<void> {
  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'akademija' } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  for (const page of pages.docs as unknown as Record<string, unknown>[]) {
    const before = JSON.stringify({ blocks: page.blocks, seo: page.seo });
    let text = before;
    for (const [from, to] of SENTENCES)
      text = text.split(JSON.stringify(from).slice(1, -1)).join(JSON.stringify(to).slice(1, -1));

    const changed = text !== before;
    const parsed = JSON.parse(text) as { blocks?: Record<string, unknown>[]; seo?: unknown };
    const blocks = Array.isArray(parsed.blocks) ? parsed.blocks : [];

    // The catalogue goes straight after the hero, so it is the first thing
    // under the first screen rather than the fifth section down.
    const home = page.slug === 'pocetna';
    const hasCatalogue = blocks.some((block) => block.blockType === 'trainingList');
    if (home && !hasCatalogue) {
      const hero = blocks.findIndex((block) => block.blockType === 'heroBand');
      blocks.splice(hero + 1, 0, { ...CATALOGUE });
    }

    if (!changed && !(home && !hasCatalogue)) continue;

    await payload.update({
      collection: 'pages',
      id: page.id as string | number,
      data: { blocks, seo: parsed.seo } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(
      `  ${String(page.slug)}: ${changed ? 'rečenice o dokumentu su ispravljene' : ''}${
        changed && home && !hasCatalogue ? ', ' : ''
      }${home && !hasCatalogue ? 'katalog je dodat ispod heroja' : ''}`,
    );
  }
}

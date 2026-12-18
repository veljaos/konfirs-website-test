import type { Payload } from 'payload';
import { LOCALES } from '@/lib/i18n/locales';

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

/**
 * The Liro price cards, as round seven's review asked for them.
 *
 * The sentence that said who a package is for sat under the features as a
 * note, where it read as a footnote. It belongs under the name, which is
 * where somebody looks when they are deciding. And the recommended package
 * says so on a badge, rather than being the only one with a filled button
 * and no explanation of why.
 */
async function liroPlans(payload: Payload): Promise<void> {
  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'liro' } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  for (const page of pages.docs as unknown as Record<string, unknown>[]) {
    const blocks = Array.isArray(page.blocks) ? (page.blocks as Record<string, unknown>[]) : [];
    let changed = false;

    for (const block of blocks) {
      if (block.blockType !== 'priceList') continue;
      const plans = Array.isArray(block.plans) ? (block.plans as Record<string, unknown>[]) : [];
      for (const plan of plans) {
        if (typeof plan.note === 'string' && plan.note && !plan.description) {
          plan.description = plan.note;
          plan.note = null;
          changed = true;
        }
        if (plan.highlight === true && !plan.badge) {
          plan.badge = 'Najčešći izbor';
          changed = true;
        }
      }
    }

    if (!changed) continue;
    await payload.update({
      collection: 'pages',
      id: page.id as string | number,
      data: { blocks } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  ${String(page.slug)}: opis paketa je ispod naziva, preporuka nosi oznaku`);
  }
}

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

  await liroPlans(payload);
  await liroPricingHero(payload);
  await konfirsClientsBanner(payload);
}

/**
 * The pricing page's hero, shortened so the cards are on the first screen.
 *
 * "Cenovnik" was the page's title, the hero's eyebrow and the section's
 * eyebrow, one under the other, and the hero's own button offered the same
 * thing each card offers. Both go, and the lead takes the one sentence the
 * reassurance line was carrying.
 */
async function liroPricingHero(payload: Payload): Promise<void> {
  // The page is found once, by its Serbian slug, and then rewritten once per
  // language: its English version has its own slug ("pricing"), so looking it
  // up by the Serbian one in the English locale finds nothing, and a
  // localized field is written only for the locale the call runs in.
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: 'liro' } }, { slug: { equals: 'cenovnik' } }] },
    limit: 5,
    depth: 0,
    overrideAccess: true,
  });

  for (const row of found.docs) {
    for (const locale of LOCALES) {
      const page = (await payload.findByID({
        collection: 'pages',
        id: row.id,
        depth: 0,
        locale,
        fallbackLocale: false,
        overrideAccess: true,
      })) as unknown as Record<string, unknown>;

      const blocks = Array.isArray(page.blocks) ? (page.blocks as Record<string, unknown>[]) : [];
      const hero = blocks.find((block) => block.blockType === 'heroBand');
      // `primaryCta` is cleared field by field rather than set to null:
      // Payload's own validation reads `.label` off a group and throws on a
      // null one. So "is there still a button" asks about the label.
      const button = hero?.primaryCta as { label?: unknown } | null | undefined;
      if (!hero || (!hero.label && !button?.label)) continue;

      hero.label = null;
      hero.primaryCta = { label: null, href: null };
      hero.lead =
        locale === 'en'
          ? 'One price per company, with two users. The accountant has access at no charge, on every plan.'
          : 'Jedna cena po firmi, sa dva korisnika. Knjigovođa pristupa bez naknade, u svakom planu.';
      hero.reassurance = null;

      await payload.update({
        collection: 'pages',
        id: row.id,
        data: { blocks } as never,
        locale,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      console.log(`  cenovnik (${locale}): heroj je kraći, bez ponovljenog naslova i bez dugmeta`);
    }
  }
}

/**
 * The sentence about Konfirs's own bookkeeping clients becomes a banner.
 *
 * It was the second half of the note under the add-ons table, which is where
 * a reader looks for small print about add-ons. That a bookkeeping client has
 * Liro Business Apps as part of the service is one of the better reasons to
 * read this page, so it goes on the page, as a quiet strip with a link to
 * Konfirs Računovodstvo.
 */
async function konfirsClientsBanner(payload: Payload): Promise<void> {
  const CLAUSE = ' Klijenti Konfirsovog računovodstva Liro Business Apps dobijaju kao deo usluge.';
  const banner = {
    blockType: 'quietBanner',
    text: 'Klijenti Konfirsovog računovodstva dobijaju Liro Business Apps kao deo usluge.',
    cta: { label: 'Konfirs Računovodstvo', href: 'https://konfirs.com/racunovodstvo' },
  };

  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'liro' } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  for (const page of pages.docs as unknown as Record<string, unknown>[]) {
    const blocks = Array.isArray(page.blocks) ? (page.blocks as Record<string, unknown>[]) : [];
    const prices = blocks.findIndex((block) => block.blockType === 'priceList');
    if (prices < 0) continue;
    if (blocks.some((block) => block.blockType === 'quietBanner')) continue;

    const priceBlock = blocks[prices];
    if (!priceBlock) continue;
    const note = priceBlock.note;
    if (typeof note === 'string' && note.includes(CLAUSE.trim()))
      priceBlock.note = note.replace(CLAUSE, '');
    blocks.splice(prices + 1, 0, banner);

    await payload.update({
      collection: 'pages',
      id: page.id as string | number,
      data: { blocks } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  tiha traka o klijentima računovodstva je dodata na „${String(page.title)}”`);
  }
}

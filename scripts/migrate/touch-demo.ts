import type { Payload } from 'payload';
import { LOCALES } from '@/lib/i18n/locales';

/**
 * One-time: the four screenshots under "Vi dodirnete dva puta" become the
 * thing they were pictures of.
 *
 * The section promised that a whole month is two taps and then showed four
 * screenshots of the application. A picture of a button is not a button. The
 * block that replaces it lets a visitor press both: approve the invoice,
 * confirm the payroll, and watch the trial balance answer.
 *
 * It also switches the configurator on under the Liro price list, where it
 * is the same data assembled by the visitor rather than read off a table.
 *
 * Safe to run twice: a page that already carries the new blocks is left
 * alone.
 */
export async function touchDemo(payload: Payload): Promise<void> {
  await twoTaps(payload);
  await configurator(payload);
  await quickAmounts(payload);
}

/**
 * The amounts a calculator offers as buttons, for the rows the seed created
 * before the field existed. They are a starting point: an editor changes
 * them in the admin, and a calculator that already has some is left alone.
 */
const AMOUNTS: Record<string, number[]> = {
  'neto-bruto': [80000, 120000, 200000],
  'pausalni-porez': [1200000, 3000000, 6000000],
  'pdv-prag': [3000000, 5000000, 7000000],
  'isplati-li-se': [600000, 1200000, 2400000],
};

async function quickAmounts(payload: Payload): Promise<void> {
  for (const [slug, amounts] of Object.entries(AMOUNTS)) {
    const found = await payload.find({
      collection: 'calculators',
      where: { slug: { equals: slug } },
      limit: 5,
      depth: 0,
      overrideAccess: true,
    });
    for (const row of found.docs as unknown as Record<string, unknown>[]) {
      const already = Array.isArray(row.quickAmounts) ? row.quickAmounts : [];
      if (already.length) continue;
      await payload.update({
        collection: 'calculators',
        id: row.id as string | number,
        data: { quickAmounts: amounts.map((amount) => ({ amount })) } as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      console.log(`  brzi iznosi su upisani u kalkulator „${String(row.name)}”`);
    }
  }
}

async function twoTaps(payload: Payload): Promise<void> {
  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'www' } },
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  for (const row of pages.docs) {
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
      const at = blocks.findIndex(
        (block) => block.blockType === 'timelineCards' && block.anchor === 'mesec',
      );
      if (at < 0) continue;

      const old = blocks[at];
      blocks[at] = {
        blockType: 'touchDemo',
        eyebrow: old?.eyebrow ?? null,
        heading: old?.heading ?? null,
        intro:
          locale === 'en'
            ? 'Approve the invoice and confirm the payroll, then look at what changed in the trial balance. Posting is our job; You see the result.'
            : 'Odobrite fakturu i potvrdite plate, pa pogledajte šta se promenilo u bruto bilansu. Knjiženje je naš posao, Vi vidite rezultat.',
        anchor: 'mesec',
      };

      await payload.update({
        collection: 'pages',
        id: row.id,
        data: { blocks } as never,
        locale,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      console.log(`  „Vi dodirnete dva puta” (${locale}) je sada demonstracija, ne četiri slike`);
    }
  }
}

async function configurator(payload: Payload): Promise<void> {
  const pages = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'liro' } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  for (const page of pages.docs as unknown as Record<string, unknown>[]) {
    const blocks = Array.isArray(page.blocks) ? (page.blocks as Record<string, unknown>[]) : [];
    const prices = blocks.find((block) => block.blockType === 'priceList');
    if (!prices || prices.configurator === true) continue;
    prices.configurator = true;

    await payload.update({
      collection: 'pages',
      id: page.id as string | number,
      data: { blocks } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  podešavanje paketa je uključeno na „${String(page.title)}”`);
  }
}

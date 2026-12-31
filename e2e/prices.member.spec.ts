import { expect, test, type Page } from '@playwright/test';
import { api, findOne } from './academy';
import { url } from './pages';
import { haveAccount } from './sign-in';

/**
 * The whole price list from the admin, with no line of code changed.
 *
 * A package, a module, a bundle, a limit of a kind nobody thought of, an
 * add-on, a service and its group are added; a price is changed, the order
 * is changed, something is hidden. After each of them the public page is
 * looked at, because "the admin saved it" was never the question.
 */
const stamp = String(Date.now()).slice(-6);
const named = (what: string) => `Proba ${what} ${stamp}`;
const PAGE = { site: 'liro', path: '/cenovnik' } as const;
const SERVICES = { site: 'www', path: '/cenovnik' } as const;

interface Made {
  doc: { id: number; _order?: string };
}

const admin = (page: Page) => page.goto(url({ site: 'akademija', path: '/admin/cene' }));

async function make(page: Page, collection: string, data: Record<string, unknown>) {
  const made = await api<Made>(page, `/${collection}?locale=sr`, { method: 'POST', data });
  return made.doc;
}

/** The public page as a stranger gets it, on a tab of its own. */
async function publicPage(page: Page, where: typeof PAGE | typeof SERVICES): Promise<Page> {
  const other = await page.context().newPage();
  await other.goto(url(where), { waitUntil: 'domcontentloaded' });
  return other;
}

/** Types into one cell of the screen "Cene" and saves, as Veljko does. */
async function price(page: Page, name: string, cells: Record<string, string>): Promise<void> {
  await admin(page);
  await page.getByLabel('Traži po nazivu').fill(name);
  for (const [label, value] of Object.entries(cells)) {
    await page.getByLabel(`${label}, ${name}`, { exact: true }).fill(value);
  }
  await page.getByRole('button', { name: /^Sačuvaj/ }).click();
  await expect(page.getByText(/Sačuvano redova/).first()).toBeVisible();
}

test.describe.configure({ mode: 'serial' });

test('the price list is changed from the admin alone', async ({ page }) => {
  test.skip(!haveAccount, 'needs the account from the seed');
  test.setTimeout(120_000);
  page.setDefaultTimeout(15_000);
  await admin(page);
  const made: [string, number][] = [];
  const keep = async (collection: string, data: Record<string, unknown>) => {
    const doc = await make(page, collection, data);
    made.unshift([collection, doc.id]);
    return doc;
  };

  const product = await findOne<{ id: number }>(
    page,
    'products',
    'where[slug][equals]=liro-business-apps',
  );
  if (!product) throw new Error('No product liro-business-apps.');

  try {
    await test.step('a package appears, without a price and with an enquiry', async () => {
      const plan = await keep('plans', {
        name: named('paket'),
        slug: `proba-paket-${stamp}`,
        product: product.id,
        state: 'shown',
        description: 'Paket koji je dodat iz admina.',
        features: [{ item: 'Jedna stavka' }],
      });
      const seen = await publicPage(page, PAGE);
      const card = seen.locator(`[data-plan="proba-paket-${stamp}"]`);
      await expect(card).toContainText('Na upit');
      await expect(card.getByRole('link', { name: 'Pošaljite upit' })).toBeVisible();
      await seen.close();

      await test.step('a module, an add-on and a limit of a new kind stand in its column', async () => {
        await keep('modules', {
          name: named('modul'),
          product: product.id,
          state: 'shown',
          inPlans: [{ plan: plan.id, state: 'included' }],
        });
        await keep('addOns', {
          name: named('dodatak'),
          unit: 'po vozilu',
          product: product.id,
          state: 'shown',
          plans: [plan.id],
        });
        await keep('limits', {
          name: named('granica'),
          unit: 'vozila',
          product: product.id,
          state: 'shown',
          inPlans: [{ plan: plan.id, amount: 12 }],
        });
        const table = await publicPage(page, PAGE);
        for (const what of ['modul', 'dodatak', 'granica']) {
          await expect(table.getByRole('row', { name: new RegExp(named(what)) })).toBeVisible();
        }
        await expect(table.getByRole('row', { name: new RegExp(named('granica')) })).toContainText(
          '12\u00a0vozila',
        );
        await table.close();
      });
    });

    await test.step('a price typed on "Cene" is on the page, with VAT for a person', async () => {
      await price(page, named('paket'), {
        'Redovna cena': '4.500',
        'Cena za klijente': '3.500',
      });
      const seen = await publicPage(page, PAGE);
      const card = seen.locator(`[data-plan="proba-paket-${stamp}"]`);
      await expect(card.getByText('4.500 RSD')).toBeVisible();
      await expect(card.getByText('3.500 RSD')).toBeVisible();
      await seen.getByText('Fizičko lice', { exact: true }).first().click();
      await expect(card.getByText('5.400 RSD')).toBeVisible();
      await expect(card.getByText('4.500 RSD')).toBeHidden();
      await seen.getByText('Firmu', { exact: true }).first().click();
      await seen.close();
    });

    await test.step('several things for one price', async () => {
      const ids = await api<{ docs: { id: number }[] }>(
        page,
        `/modules?where[product][equals]=${String(product.id)}&limit=2&depth=0`,
      );
      await keep('bundles', {
        name: named('komplet'),
        slug: `proba-komplet-${stamp}`,
        product: product.id,
        state: 'shown',
        items: ids.docs.map((one) => ({ relationTo: 'modules', value: one.id })),
      });
      const seen = await publicPage(page, PAGE);
      await expect(seen.getByRole('heading', { name: named('komplet') })).toBeVisible();
      await seen.close();
    });

    await test.step('the order is the one in the admin', async () => {
      const order = async () => {
        const seen = await publicPage(page, PAGE);
        const keys = await seen
          .locator('[data-plan]')
          .evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.plan));
        await seen.close();
        return keys;
      };
      expect((await order()).at(-1)).toBe(`proba-paket-${stamp}`);
      const first = await findOne<{ id: number; _order: string }>(
        page,
        'plans',
        `where[product][equals]=${String(product.id)}&sort=_order`,
      );
      const mine = made.find(([collection]) => collection === 'plans');
      await api(page, '/reorder', {
        method: 'POST',
        data: {
          collectionSlug: 'plans',
          docsToMove: [mine![1]],
          newKeyWillBe: 'less',
          orderableFieldName: '_order',
          target: { id: first!.id, key: first!._order },
        },
      });
      expect((await order())[0]).toBe(`proba-paket-${stamp}`);
    });

    await test.step('what is hidden is gone from the page and stays in the admin', async () => {
      const mine = made.find(([collection]) => collection === 'plans')!;
      await api(page, `/plans/${String(mine[1])}?locale=sr`, {
        method: 'PATCH',
        data: { state: 'hidden' },
      });
      const seen = await publicPage(page, PAGE);
      await expect(seen.locator('[data-plan]').first()).toBeVisible();
      await expect(seen.locator(`[data-plan="proba-paket-${stamp}"]`)).toHaveCount(0);
      await seen.close();
    });

    await test.step('a service and its group are on /cenovnik, with a price of their own', async () => {
      const group = await keep('servicePriceGroups', { title: named('grupa') });
      await keep('servicePrices', {
        name: named('usluga'),
        slug: `proba-usluga-${stamp}`,
        group: group.id,
        unit: 'po komadu',
        site: 'www',
        active: true,
      });
      await price(page, named('usluga'), {
        'Redovna cena': 'od 7.000',
        'Cena za klijente': 'uključeno',
      });
      const seen = await publicPage(page, SERVICES);
      await expect(seen.getByRole('heading', { name: named('grupa') })).toBeVisible();
      const row = seen.locator(`#usluga-proba-usluga-${stamp}`);
      await expect(row).toContainText('od 7.000 RSD');
      await expect(row).toContainText('uključeno');
      await seen.close();
    });
  } finally {
    // What was added for the test goes, the newest first. Its prices with it.
    for (const [collection, id] of made) {
      await api(page, `/${collection}/${String(id)}`, { method: 'DELETE' });
    }
  }
});

test('a price that looks like a slip is asked about, and a "no" saves nothing', async ({
  page,
}) => {
  test.skip(!haveAccount, 'needs the account from the seed');
  await admin(page);
  const name = 'Osnivanje d.o.o.';
  await page.getByLabel('Traži po nazivu').fill(name);
  const cell = page.getByLabel(`Cena za klijente, ${name}`, { exact: true });
  const before = await cell.inputValue();
  await cell.fill('90.000');
  let asked = '';
  page.once('dialog', (dialog) => {
    asked = dialog.message();
    void dialog.dismiss();
  });
  await page.getByRole('button', { name: /^Sačuvaj/ }).click();
  await expect(page.getByText(/Nije sačuvano/).first()).toBeVisible();
  expect(asked).toContain('Da li ste sigurni?');
  page.on('dialog', (dialog) => void dialog.accept());
  await admin(page);
  await page.getByLabel('Traži po nazivu').fill(name);
  await expect(page.getByLabel(`Cena za klijente, ${name}`, { exact: true })).toHaveValue(before);
});

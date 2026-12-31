import { expect, test as setup } from '@playwright/test';
import { academy, api, PAID_SLUG } from './academy';
import { haveAccount } from './sign-in';

interface Draft {
  id: number;
  document: string;
  lead?: string | null;
  articles: { heading: string; text: string; source?: string | null }[];
  _status: string;
}

/** Left as drafts on purpose: their pages have to stay unreachable. */
const LEFT = ['opsta-pravila-poslovanja', 'licenca-za-programe', 'uslovi-partnerstva'];

const filled = (text: string): string =>
  text
    .replace(/\[PLACEHOLDER\][^\n|]*/g, 'Upisano za proveru.')
    .replace(/\[PROVERITI[^\]]*\]/g, '');

/**
 * The legal texts are drafts until Veljko confirms them, and until then a
 * private person can buy nothing. This looks at that closed door once, and
 * then opens it the way Veljko does: fills the gaps, clears "Tekst još nije
 * pročitan" and publishes.
 */
setup('a private person buys only once the texts are confirmed', async ({ page }) => {
  setup.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
  await page.goto(academy('/kursevi'));

  const { docs } = await api<{ docs: Draft[] }>(page, '/legalTexts?limit=100&depth=0&draft=true');
  const waiting = docs.filter((one) => one._status !== 'published' && !LEFT.includes(one.document));
  const confirmed = new Set(
    docs.filter((one) => one._status === 'published').map((one) => one.document),
  );

  if (!confirmed.size) {
    await page.goto(academy(`/kupovina/${PAID_SLUG}`));
    await page.getByRole('radio', { name: 'Fizičko lice' }).check();
    await expect(page.getByRole('button', { name: 'Kupi i plati' })).toHaveCount(0);
    await expect(page.getByText('Fizičkim licima prodaja još nije otvorena').first()).toBeVisible();
    // A company is not a consumer, so nothing about this stops it.
    await page.getByRole('radio', { name: 'Firma' }).check();
    await expect(page.getByRole('button', { name: 'Kupi i plati' }).first()).toBeVisible();

    // A text with a gap in it is refused, with the reason.
    const gap = waiting.find((one) => JSON.stringify(one.articles).includes('[PLACEHOLDER]'));
    await expect(
      api(page, `/legalTexts/${String(gap?.id)}`, {
        method: 'PATCH',
        data: { _status: 'published', placeholderNote: '' },
      }),
    ).rejects.toThrow(/mesto koje čeka podatak/);
  }

  for (const one of waiting) {
    if (confirmed.has(one.document)) continue;
    await api(page, `/legalTexts/${String(one.id)}`, {
      method: 'PATCH',
      data: {
        lead: filled(one.lead ?? ''),
        articles: one.articles.map((article) => ({ ...article, text: filled(article.text) })),
        placeholderNote: '',
        _status: 'published',
      },
    });
  }
  const assessment = await api<{ docs: { id: number }[] }>(
    page,
    '/firmDocuments?where[kind][equals]=procena-uticaja&limit=1&depth=0',
  );
  await api(page, `/firmDocuments/${String(assessment.docs[0]?.id)}`, {
    method: 'PATCH',
    data: { state: 'confirmed' },
  });
});

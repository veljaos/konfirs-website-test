import { expect, test } from '@playwright/test';
import { haveAccount } from './sign-in';
import { academy, api, findOne, PAID_SLUG } from './academy';

/**
 * The paid path, end to end: a firm buys seats on a pro forma, the payment is
 * marked, somebody takes a seat, attendance is marked, and the Sertifikat is
 * issued and can be verified by a stranger with the number alone.
 *
 * The two administrator steps, marking the payment and marking who was there,
 * go through the API: this test is about the buyer and the learner, and both
 * of those steps are one field in the admin.
 */

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
test.describe.configure({ mode: 'serial' });

interface Order {
  id: number;
  proformaNumber?: string;
  status?: string;
  seats?: number;
  ipsQr?: string;
}
interface Seat {
  id: number;
  token?: string;
  status?: string;
}
interface Certificate {
  id: number;
  number?: string;
  status?: string;
  kind?: string;
}
interface Session {
  id: number;
  attendance?: unknown[];
}

test('a paid seminar: pro forma, payment, seats, attendance, Sertifikat', async ({ page }) => {
  // The training page offers a purchase, not an enrolment.
  await page.goto(academy(`/kursevi/${PAID_SLUG}`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Poreski postupak');

  const buy = page.getByRole('link', { name: 'Kupite' }).first();
  if (await buy.count()) await buy.click();
  else await page.goto(academy(`/kupovina/${PAID_SLUG}`));

  // Two seats, paid by transfer. The company fills itself in from its PIB.
  await page.fill('#checkout-seats', '2');
  await page.fill('#checkout-pib', '114457216');
  const name = page.locator('#checkout-name');
  if (!(await name.inputValue())) await name.fill('Konfirs d.o.o. Beograd');
  await page.getByRole('button', { name: 'Kupite' }).first().click();

  // The order waits for the payment, and says so without promising more. A
  // second run of the suite finds the pro forma from the first, which the
  // page says rather than making another one.
  await expect(page.getByText('Čekamo uplatu')).toBeVisible({ timeout: 20_000 });

  const order = await findOne<Order>(page, 'orders', 'where[kind][equals]=course&sort=-createdAt');
  expect(order?.seats).toBe(2);
  expect(order?.status).toBe('issued');
  expect(order?.proformaNumber).toMatch(/^PF-\d{4}-\d{4}$/);

  // The pro forma itself: its number, and the IPS QR a bank app can read.
  await page.goto(academy(`/nalog/predracun/${String(order?.proformaNumber)}`));
  await expect(page.getByText(String(order?.proformaNumber)).first()).toBeVisible();
  await expect(
    page.locator('img[alt*="IPS"], svg[aria-label*="IPS"], canvas').first(),
  ).toBeVisible();
  expect(order?.ipsQr ?? '').toContain('K:PR');

  // Veljko marks the payment. The seats are made by the order's own hook.
  await api(page, `/orders/${String(order?.id)}`, {
    method: 'PATCH',
    data: { status: 'paid', paidAt: new Date().toISOString() },
  });

  // Paying makes the seats: two bought, the buyer's own taken at once,
  // because somebody who paid should not have to invite themselves.
  await page.goto(academy(`/nalog/obuke/mesta/${String(order?.id)}`));
  await expect(page.getByText(/Kupljeno: 2/)).toBeVisible();
  await expect(page.getByText(/Zauzeto: 1/)).toBeVisible();

  // The other seat is given away, and waits for whoever opens the link.
  await page.fill('#seat-email', 'urednik@konfirs.com');
  await page.getByRole('button', { name: 'Pozovite' }).first().click();
  await expect(page.getByText('urednik@konfirs.com')).toBeVisible();

  const seat = await findOne<Seat>(
    page,
    'courseSeats',
    `where[order][equals]=${String(order?.id)}&where[status][equals]=invited`,
  );
  expect(seat?.token).toBeTruthy();

  // A seminar is finished by being there, so attendance is what issues the
  // document. Marking it recounts every enrolment of the training.
  const course = await findOne<{ id: number }>(page, 'courses', `where[slug][equals]=${PAID_SLUG}`);
  const enrolment = await findOne<{ id: number; user?: number }>(
    page,
    'enrolments',
    `where[course][equals]=${String(course?.id)}&sort=-createdAt`,
  );
  expect(enrolment?.user).toBeTruthy();
  const session = await findOne<Session>(page, 'liveSessions', 'sort=-createdAt');
  await api(page, `/liveSessions/${String(session?.id)}`, {
    method: 'PATCH',
    data: { attendance: [{ user: enrolment?.user, present: true }] },
  });

  // The Sertifikat needs no signature, so it is issued at once.
  await expect
    .poll(
      async () => {
        const row = await findOne<Certificate>(
          page,
          'certificates',
          'where[kind][equals]=sertifikat&sort=-createdAt',
        );
        return row?.status ?? 'none';
      },
      { timeout: 30_000 },
    )
    .toBe('issued');

  const certificate = await findOne<Certificate>(
    page,
    'certificates',
    'where[kind][equals]=sertifikat&sort=-createdAt',
  );

  // A stranger with the number alone sees that it stands, and nothing else.
  await page.goto(academy(`/provera/${String(certificate?.number)}`));
  await expect(page.getByText('Dokument važi.')).toBeVisible();
  await expect(page.getByText(String(certificate?.number))).toBeVisible();
  await expect(page.getByText('Poreski postupak u praksi')).toBeVisible();
  // Four things and no more. The page carries no e-mail address, no score
  // and nothing else about the person; the footer's own address is Konfirs's.
  const main = page.getByRole('main');
  await expect(main).not.toContainText('@');
  await expect(main).not.toContainText('Rezultat');
  await expect(main).not.toContainText('%');
});

import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { academy, api, findOne, PAID_SLUG } from './academy';
import { haveAccount } from './sign-in';

/**
 * The three ways money reaches Konfirs, each walked from end to end.
 *
 * The flow tests beside the code mock the engine and prove the rules. These
 * do not mock it: Liro Folio draws every document, the numbers come out of
 * the real series, and what the buyer is sent is read back out of the mail
 * log. What they are for is the thing a mock cannot show, which is whether
 * the pieces fit: an order, a predračun with one number, a payment matched
 * by that number, an invoice that follows from it or deliberately does not,
 * and one message per step however many times the step is repeated.
 *
 * SEF is the one thing that is stood in for, because Konfirs has no key for
 * the live system. `scripts/sef-mock.mjs` answers the two calls the
 * application makes, and decides by the PIB: one that begins with 9 is
 * registered in SEF. It keeps what it was sent, so the suite can read back
 * that an invoice really arrived there, once, whatever the number of tries.
 */

interface Order {
  id: number;
  proformaNumber?: string;
  paymentReference?: string;
  amount?: number;
  status?: string;
  requiresFiscalReceipt?: boolean;
  right?: {
    applies?: boolean;
    consentText?: string | null;
    opensOn?: string | null;
    contractSentAt?: string | null;
    contractProblem?: string | null;
  } | null;
}
interface Invoice {
  id: number;
  number?: string;
  series?: string;
  amountGross?: number;
  file?: unknown;
  sentAt?: string | null;
  sentHow?: string | null;
  sef?: {
    required?: boolean | null;
    status?: string | null;
    sefId?: string | null;
    sentAt?: string | null;
  } | null;
}
interface Payment {
  id: number;
  status?: string;
  order?: unknown;
}

const LOG = process.env.EMAIL_LOG_FILE;

/** Every message the server has written down, newest last. */
function messages(): {
  to: string[];
  subject: string;
  tag: string | null;
  attachments: string[];
}[] {
  if (!LOG) return [];
  const text = (() => {
    try {
      return readFileSync(LOG, 'utf8');
    } catch {
      return '';
    }
  })();
  return text
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as never);
}

function since(mark: number) {
  return messages().slice(mark);
}

/** What the SEF stand-in has been sent, as it has it. */
async function filedInSef(page: Page): Promise<{ requestId: string; salesInvoiceId: number }[]> {
  const base = process.env.SEF_API_URL;
  if (!base) return [];
  const answer = await page.request.get(`${base}/__mock/invoices`);
  const body = (await answer.json()) as {
    invoices: { requestId: string; salesInvoiceId: number }[];
  };
  return body.invoices;
}

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
test.skip(!LOG, 'Set EMAIL_LOG_FILE so the suite can read what was sent.');
// Liro Folio draws every document here, and it lives in a repository of its
// own. Without it there is nothing to walk, so the journeys stand aside
// rather than pass on a technicality.
test.skip(
  !process.env.LIRO_FOLIO_URL,
  'Set LIRO_FOLIO_URL to the invoice engine to walk the money journeys.',
);

/**
 * One order for the paid seminar, bought through the checkout form, with the
 * buyer the test asks for. Returns the order as the database holds it.
 */
async function buy(
  page: Page,
  buyer: { pib: string; name: string } | null,
  consent = false,
): Promise<Order> {
  // An open order for this training would be handed back instead of a new
  // one, so the ones left by an earlier run are closed first. Cancelled
  // rather than deleted: an order that has been paid has seats and an
  // enrolment hanging off it, and tearing those out would be the test
  // rewriting history rather than starting a new one.
  await page.goto(academy('/nalog/obuke'));
  const open = await api<{ docs: Order[] }>(
    page,
    '/orders?where[status][equals]=issued&where[kind][equals]=course&limit=50&depth=0',
  );
  for (const row of open.docs) {
    // The number goes with it. An order is unique by its predračun number,
    // and a run that cleaned up after itself can leave a cancelled order
    // holding a number the series is about to hand out again.
    await api(page, `/orders/${String(row.id)}`, {
      method: 'PATCH',
      data: { status: 'cancelled', proformaNumber: null, paymentReference: null },
    });
  }

  await page.goto(academy(`/kupovina/${PAID_SLUG}`));
  // One seat is where the stepper starts, so there is nothing to press;
  // waiting for it is how the test knows the form is on the screen.
  await page.getByRole('button', { name: 'Jedno mesto više' }).waitFor();
  if (buyer) {
    await page.fill('#checkout-pib', buyer.pib);
    const name = page.locator('#checkout-name');
    await name.fill(buyer.name);
  } else {
    // A private person: a name and nothing else. The PIB is what decides
    // whether anybody gets an invoice at all, and it is asked of companies.
    await page.getByRole('radio', { name: 'Fizičko lice' }).check();
    // The box about starting at once is never ticked for the buyer.
    await expect(page.locator('[name=consent]')).not.toBeChecked();
    if (consent) await page.locator('[name=consent]').check();
    await page.fill('#checkout-person', 'Jelena Marković');
  }
  await page.getByRole('button', { name: 'Kupi i plati' }).first().click();
  await expect(page.getByText('Čekamo uplatu')).toBeVisible({ timeout: 30_000 });

  const order = await findOne<Order>(page, 'orders', 'where[kind][equals]=course&sort=-createdAt');
  expect(order?.proformaNumber).toMatch(/^KA-P-\d{4}-\d{6}$/);
  return order as Order;
}

/** The payment, entered by hand the way Veljko enters one off a statement. */
async function enterPayment(page: Page, order: Order, payerPib: string | null): Promise<number> {
  const created = await api<{ doc: Payment }>(page, '/payments', {
    method: 'POST',
    data: {
      receivedOn: new Date().toISOString(),
      amount: Number(order.amount ?? 0),
      payerName: 'Uplatilac',
      payerPib,
      model: '97',
      reference: order.paymentReference,
      purpose: `Obuka po predracunu ${String(order.proformaNumber)}`,
      statementNumber: '1',
      status: 'unmatched',
    },
  });
  return created.doc.id;
}

async function settle(page: Page, paymentId: number): Promise<string> {
  const answer = await api<{ ok: boolean; message: string }>(page, '/akademija/uplate', {
    method: 'POST',
    data: { action: 'match', payment: paymentId },
  });
  return answer.message;
}

test('B2B, not in SEF: predračun, payment, avansna faktura, konačna faktura', async ({ page }) => {
  const mark = messages().length;
  const order = await buy(page, { pib: '114457216', name: 'Konfirs d.o.o. Beograd' });

  // The predračun went out, with the PDF on it, under the number the order
  // carries. One number, not two.
  const sent = since(mark).filter((one) => one.tag === 'predracun');
  expect(sent).toHaveLength(1);
  expect(sent[0]?.subject).toBe(`Predračun ${String(order.proformaNumber)}`);
  expect(sent[0]?.attachments).toEqual([`${String(order.proformaNumber)}.pdf`]);

  const proforma = await findOne<Invoice>(
    page,
    'invoices',
    `where[order][equals]=${String(order.id)}&where[series][equals]=P`,
  );
  expect(proforma?.number).toBe(order.proformaNumber);
  expect(proforma?.file).toBeTruthy();

  // The money arrives and is matched by the reference the predračun printed.
  const afterProforma = messages().length;
  const payment = await enterPayment(page, order, '114457216');
  expect(await settle(page, payment)).toContain('Povezano');

  const settled = await findOne<Payment>(page, 'payments', `where[id][equals]=${String(payment)}`);
  expect(settled?.status).toBe('matched');

  const paidOrder = await findOne<Order>(page, 'orders', `where[id][equals]=${String(order.id)}`);
  expect(paidOrder?.status).toBe('paid');

  // The advance invoice followed, and travelled with the payment message.
  const advance = await findOne<Invoice>(
    page,
    'invoices',
    `where[order][equals]=${String(order.id)}&where[series][equals]=A`,
  );
  expect(advance?.number).toMatch(/^KA-A-\d{4}-\d{6}$/);

  const paidMail = since(afterProforma).filter((one) => one.tag === 'uplata');
  expect(paidMail).toHaveLength(1);
  expect(paidMail[0]?.attachments).toEqual([`${String(advance?.number)}.pdf`]);

  // The same statement line, read in again: nothing is issued twice and
  // nothing is sent twice.
  const afterPaid = messages().length;
  const twice = await enterPayment(page, order, '114457216');
  await settle(page, twice);
  const advances = await api<{ docs: Invoice[] }>(
    page,
    `/invoices?where[order][equals]=${String(order.id)}&where[series][equals]=A&limit=10&depth=0`,
  );
  expect(advances.docs).toHaveLength(1);
  expect(since(afterPaid).filter((one) => one.tag === 'uplata')).toHaveLength(0);

  // The training was held, so the final invoice closes the advance. The job
  // does this every morning; here it is called for the day the seminar is
  // held, because that is the day the supply happens.
  const course = await findOne<{ startsOn?: string }>(
    page,
    'courses',
    `where[slug][equals]=${PAID_SLUG}`,
  );
  const held = String(course?.startsOn ?? '').slice(0, 10);
  await api(page, '/akademija/fakture/konacne', { method: 'POST', data: { day: held } });
  const final = await findOne<Invoice>(
    page,
    'invoices',
    `where[order][equals]=${String(order.id)}&where[series][equals]=F`,
  );
  expect(final?.number).toMatch(/^KA-F-\d{4}-\d{6}$/);

  // Nothing is left to pay: the advance covered it.
  expect(Number(final?.amountGross ?? 0)).toBe(Number(advance?.amountGross ?? -1));

  // And it was sent. Before this round the KA-F was drawn and then sat in the
  // database with nobody told about it.
  // This order's own final invoice: the day's job issues one for every
  // order due that day, and on a database that has been used before, that
  // is several. A mail about another order says nothing about this one.
  const finalMail = since(afterPaid).filter(
    (one) =>
      one.tag === 'faktura-f' &&
      (one.attachments ?? []).some((file) => file.includes(String(final?.number))),
  );
  expect(finalMail).toHaveLength(1);
  expect(finalMail[0]?.subject).toBe(`Konačna faktura ${String(final?.number)}`);
  expect(finalMail[0]?.attachments).toEqual([`${String(final?.number)}.pdf`]);
  expect(final?.sentAt).toBeTruthy();
  expect(final?.sentHow).toBe('email');

  // The advance went out attached to the payment message, and says so.
  expect(advance?.sentAt).toBeTruthy();
  expect(advance?.sentHow).toBe('email');

  // Neither belongs in SEF: this buyer is not registered there.
  expect(final?.sef?.required).toBeFalsy();

  // And asking again does not take a second number.
  await api(page, '/akademija/fakture/konacne', { method: 'POST', data: { day: held } });
  const finals = await api<{ docs: Invoice[] }>(
    page,
    `/invoices?where[order][equals]=${String(order.id)}&where[series][equals]=F&limit=10&depth=0`,
  );
  expect(finals.docs).toHaveLength(1);
});

test('B2B, in SEF: no PDF by mail, and both invoices reach SEF once', async ({ page }) => {
  const order = await buy(page, { pib: '900000001', name: 'Elektronska Firma d.o.o.' });

  const mark = messages().length;
  const payment = await enterPayment(page, order, '900000001');
  await settle(page, payment);

  // The advance invoice is issued all the same: an advance payment from a
  // company has to be invoiced whichever way the document travels. What it
  // does not do is travel by e-mail.
  const advance = await findOne<Invoice>(
    page,
    'invoices',
    `where[order][equals]=${String(order.id)}&where[series][equals]=A`,
  );
  expect(advance?.number).toMatch(/^KA-A-\d{4}-\d{6}$/);
  expect(advance?.sef?.required).toBe(true);

  const mail = since(mark).filter((one) => one.tag === 'uplata');
  expect(mail).toHaveLength(1);
  expect(mail[0]?.attachments).toEqual([]);

  // The final invoice follows on the day of supply, and goes the same way.
  const course = await findOne<{ startsOn?: string }>(
    page,
    'courses',
    `where[slug][equals]=${PAID_SLUG}`,
  );
  const held = String(course?.startsOn ?? '').slice(0, 10);
  await api(page, '/akademija/fakture/konacne', { method: 'POST', data: { day: held } });
  const final = await findOne<Invoice>(
    page,
    'invoices',
    `where[order][equals]=${String(order.id)}&where[series][equals]=F`,
  );
  expect(final?.number).toMatch(/^KA-F-\d{4}-\d{6}$/);

  // Both reached SEF, and both say so.
  const filed = await filedInSef(page);
  const numbers = filed.map((one) => one.requestId);
  expect(numbers).toContain(String(advance?.number));
  expect(numbers).toContain(String(final?.number));

  const afterSef = await api<{ docs: Invoice[] }>(
    page,
    `/invoices?where[order][equals]=${String(order.id)}&where[series][not_equals]=P&limit=10&depth=0`,
  );
  for (const row of afterSef.docs) {
    expect(row.sentAt).toBeTruthy();
    expect(row.sentHow).toBe('sef');
    expect(row.sef?.status).toBe('poslato');
    expect(row.sef?.sefId).toBeTruthy();
  }

  // No e-mail carried either of them: a buyer in SEF must not be sent a
  // PDF. The filter is this order's own documents: the day's job issues the
  // final invoice for every order due that day, and a mail about somebody
  // else's order says nothing about this one.
  const ours = [String(advance?.number), String(final?.number)];
  const carried = since(mark).filter(
    (one) =>
      one.tag?.startsWith('faktura-') &&
      (one.attachments ?? []).some((file) => ours.some((number) => file.includes(number))),
  );
  expect(carried).toHaveLength(0);

  // Sent again: the same document comes back, and nothing is filed twice.
  await api(page, '/akademija/fakture/posalji', {
    method: 'POST',
    data: { id: final?.id, force: true },
  });
  const twice = await filedInSef(page);
  expect(twice.filter((one) => one.requestId === String(final?.number))).toHaveLength(1);
  expect(twice.find((one) => one.requestId === String(final?.number))?.salesInvoiceId).toBe(
    filed.find((one) => one.requestId === String(final?.number))?.salesInvoiceId,
  );
});

test('a private person: the payment message, a fiscal receipt, and no invoice', async ({
  page,
}) => {
  const order = await buy(page, null);
  expect(order.requiresFiscalReceipt).toBe(true);

  const mark = messages().length;
  const payment = await enterPayment(page, order, null);
  await settle(page, payment);

  const invoices = await api<{ docs: Invoice[] }>(
    page,
    `/invoices?where[order][equals]=${String(order.id)}&limit=10&depth=0`,
  );
  // The predračun and nothing else: no avansna, no konačna.
  expect(invoices.docs.map((one) => one.series)).toEqual(['P']);

  const mail = since(mark).filter((one) => one.tag === 'uplata');
  expect(mail).toHaveLength(1);
  expect(mail[0]?.attachments).toEqual([]);

  // The order keeps saying a fiscal receipt is owed, because none is attached.
  const paid = await findOne<Order>(page, 'orders', `where[id][equals]=${String(order.id)}`);
  expect(paid?.status).toBe('paid');
  expect(paid?.requiresFiscalReceipt).toBe(true);

  const course = await findOne<{ startsOn?: string }>(
    page,
    'courses',
    `where[slug][equals]=${PAID_SLUG}`,
  );
  await api(page, '/akademija/fakture/konacne', {
    method: 'POST',
    data: { day: String(course?.startsOn ?? '').slice(0, 10) },
  });
  const after = await api<{ docs: Invoice[] }>(
    page,
    `/invoices?where[order][equals]=${String(order.id)}&limit=10&depth=0`,
  );
  expect(after.docs.map((one) => one.series)).toEqual(['P']);
});

interface Withdrawn {
  id: number;
  state?: string;
  amount?: number;
  statement?: string;
}

test('a private person who did not ask to start at once withdraws', async ({ page }) => {
  const mark = messages().length;
  const order = await buy(page, null);
  const number = String(order.proformaNumber);

  // The contract went at once, with the notice and the form in it, and the
  // order says when it opens.
  expect(order.right?.contractProblem ?? null).toBeNull();
  const contract = since(mark).filter((one) => one.tag === 'ugovor');
  expect(contract).toHaveLength(1);
  expect(contract[0]?.attachments).toEqual([`ugovor-${number}.pdf`]);
  expect(order.right?.consentText ?? null).toBeNull();
  expect(order.right?.opensOn).toBeTruthy();

  // Paid, and still closed: nobody asked for it to begin inside the term.
  const payment = await enterPayment(page, order, null);
  await settle(page, payment);
  const mine = await api<{ docs: unknown[] }>(
    page,
    `/enrolments?where[order][equals]=${String(order.id)}&depth=0`,
  );
  expect(mine.docs).toHaveLength(0);

  // The statement, from the list of what was bought.
  await page.goto(academy('/nalog/placanja'));
  await page.locator('li', { hasText: number }).getByRole('link', { name: 'Odustajem' }).click();
  await expect(page.locator('#withdrawal-number')).toHaveValue(number);
  const beforeStatement = messages().length;
  await page.waitForTimeout(2_000);
  await page.getByRole('button', { name: 'Odustajem od kupovine' }).click();
  await expect(page.getByText('Primili smo Vašu izjavu').first()).toBeVisible({ timeout: 30_000 });
  const said = since(beforeStatement).filter((one) => one.tag === 'odustanak');
  expect(said).toHaveLength(1);

  const withdrawal = await findOne<Withdrawn>(
    page,
    'withdrawals',
    `where[order][equals]=${String(order.id)}`,
  );
  expect(withdrawal?.state).toBe('open');
  expect(withdrawal?.amount).toBe(order.amount);

  // The money went back at the bank, and somebody writes the day down.
  await api(page, `/withdrawals/${String(withdrawal?.id)}`, {
    method: 'PATCH',
    data: { returnedOn: new Date().toISOString() },
  });
  const closed = await findOne<Order>(page, 'orders', `where[id][equals]=${String(order.id)}`);
  expect(closed?.status).toBe('cancelled');
  expect(since(beforeStatement).filter((one) => one.tag === 'povracaj')).toHaveLength(1);
});

test('a private person who asked to start at once gets in when the money arrives', async ({
  page,
}) => {
  const order = await buy(page, null, true);
  expect(order.right?.consentText).toContain('Izričito tražim da obuka počne');
  expect(order.right?.opensOn ?? null).toBeNull();
  const payment = await enterPayment(page, order, null);
  await settle(page, payment);
  const paid = await findOne<Order>(page, 'orders', `where[id][equals]=${String(order.id)}`);
  expect(paid?.status).toBe('paid');
  const seats = await api<{ docs: unknown[] }>(
    page,
    `/courseSeats?where[order][equals]=${String(order.id)}&depth=0`,
  );
  const enrolments = await api<{ docs: unknown[] }>(
    page,
    `/enrolments?where[order][equals]=${String(order.id)}&depth=0`,
  );
  expect(seats.docs.length + enrolments.docs.length).toBeGreaterThan(0);
});

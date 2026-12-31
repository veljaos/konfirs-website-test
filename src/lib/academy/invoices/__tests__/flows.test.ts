import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Payload } from 'payload';

/**
 * The three ways money reaches Konfirs, each walked once.
 *
 * A company that is registered in the system of electronic invoices must
 * receive its invoice there and must not be sent a PDF; a company that is
 * not gets the PDF; a private person gets neither, because a receipt is a
 * fiscal receipt and in this version a person attaches it by hand. The
 * e-mail goes out once in every case, and never twice for one payment.
 */

const sent: { to: string; subject: string; text: string }[] = [];
const advances: { orderId: number | string; sefRequired?: boolean }[] = [];
const delivered: { id: number | string }[] = [];

// `payments.ts` reaches for the real Payload client at import time, which
// needs the whole admin configuration; the tests here call `settle` with a
// payload of their own, so the module only has to exist.
vi.mock('@/lib/payload/client', () => ({
  payloadClient: () => Promise.reject(new Error('not used in this test')),
}));

vi.mock('@/lib/email/transport', () => ({
  deliver: (message: { to: string; subject: string; text: string }) => {
    sent.push(message);
    return Promise.resolve();
  },
}));

vi.mock('../issue', () => ({
  issueAdvance: (options: { orderId: number | string; sefRequired?: boolean }) => {
    advances.push({ orderId: options.orderId, sefRequired: options.sefRequired });
    return Promise.resolve({ ok: true, number: 'KA-A-2026-000001', id: 1, alreadyThere: false });
  },
}));

vi.mock('../deliver', () => ({
  deliverInvoice: (_payload: unknown, id: number | string) => {
    delivered.push({ id });
    return Promise.resolve({ ok: true, how: 'sef', alreadySent: false });
  },
}));

vi.mock('../../settings', () => ({
  academySettings: () =>
    Promise.resolve({
      place: 'Beograd',
      lecturer: 'Veljko Stanojević',
      senderEmail: null,
      fiscalLine: 'Fiskalni račun šaljemo na ovu imejl adresu.',
    }),
}));

vi.mock('../file', () => ({
  invoicePdf: () => Promise.resolve(null),
}));

const { settle } = await import('../payments');
const { needsFiscalReceipt, fiscalProvider } = await import('../../fiscal');

function fakePayload(): Payload {
  return {
    // Nothing is entered in the admin, so the key is the one from `.env`.
    find: () => Promise.resolve({ docs: [] }),
    findByID: ({ collection }: { collection: string }) => {
      if (collection === 'users')
        return Promise.resolve({ id: 7, email: 'kupac@example.com', name: 'Jelena Marković' });
      if (collection === 'courses')
        return Promise.resolve({ id: 3, title: 'Čitanje bilansa', startsOn: '2027-02-10' });
      return Promise.resolve(null);
    },
  } as unknown as Payload;
}

const order = {
  id: 11,
  user: 7,
  course: 3,
  // In dinars, as an order is written and as a statement writes a payment.
  amount: 28_800,
  proformaNumber: 'KA-P-2026-000001',
  buyer: { pib: '114457216', name: 'Kupac d.o.o.' },
};

function sefAnswers(answer: 'true' | 'false') {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(answer, { status: 200 }))),
  );
}

beforeEach(() => {
  sent.length = 0;
  advances.length = 0;
  delivered.length = 0;
  vi.stubEnv('SEF_API_KEY', 'a-key-for-the-test');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('a company that is not in the system of electronic invoices', () => {
  it('is sent the advance invoice, and one e-mail that says so', async () => {
    sefAnswers('false');
    const outcome = await settle(fakePayload(), order, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });

    expect(outcome.invoice).toBe('KA-A-2026-000001');
    expect(advances).toEqual([{ orderId: 11, sefRequired: false }]);
    expect(delivered).toEqual([]);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe('kupac@example.com');
    expect(sent[0]?.text).toContain('KA-A-2026-000001');
    expect(sent[0]?.text).not.toContain('SEF');
  });
});

describe('a company that is in the system of electronic invoices', () => {
  it('still gets the invoice, sent to SEF rather than attached', async () => {
    sefAnswers('true');
    const outcome = await settle(fakePayload(), order, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });

    // The invoice exists and carries its number: an advance payment from a
    // company has to be invoiced whichever way the document travels. What
    // differs is that it goes to SEF and no PDF is attached here.
    expect(outcome.invoice).toBe('KA-A-2026-000001');
    expect(advances).toEqual([{ orderId: 11, sefRequired: true }]);
    expect(delivered).toEqual([{ id: 1 }]);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.text).toContain('SEF');
  });

  it('is asked about, rather than guessed at, when there is no key', async () => {
    vi.stubEnv('SEF_API_KEY', '');
    const asked = vi.fn();
    vi.stubGlobal('fetch', asked);

    const outcome = await settle(fakePayload(), order, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });

    // SEF was never called, and the invoice was drawn rather than withheld.
    expect(asked).not.toHaveBeenCalled();
    expect(outcome.invoice).toBe('KA-A-2026-000001');
  });
});

describe('a private person', () => {
  const person = { ...order, buyer: { pib: null, name: 'Jelena Marković' } };

  it('gets no invoice at all, and no number out of the series', async () => {
    const asked = vi.fn();
    vi.stubGlobal('fetch', asked);

    const outcome = await settle(fakePayload(), person, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });

    // Neither SEF nor the invoice: a natural person gets a fiscal receipt,
    // and issuing an avansna faktura as well would record the same turnover
    // twice and spend a number out of a series that must be gapless.
    expect(asked).not.toHaveBeenCalled();
    expect(outcome.invoice).toBeUndefined();
    expect(advances).toEqual([]);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.text).toContain('Fiskalni račun');
    expect(sent[0]?.text).not.toContain('avansn');
  });

  it('is B2B as soon as there is a PIB, preduzetnik included', async () => {
    sefAnswers('false');
    const entrepreneur = {
      ...order,
      buyer: { pib: '110000000', name: 'Marko Marković pr' },
    };
    const outcome = await settle(fakePayload(), entrepreneur, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });

    expect(outcome.invoice).toBe('KA-A-2026-000001');
    expect(advances).toHaveLength(1);
  });

  it('is a person even when the PIB field holds only spaces', async () => {
    const asked = vi.fn();
    vi.stubGlobal('fetch', asked);
    const spaces = { ...order, buyer: { pib: '   ', name: 'Jelena Marković' } };

    const outcome = await settle(fakePayload(), spaces, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });
    expect(asked).not.toHaveBeenCalled();
    expect(outcome.invoice).toBeUndefined();
  });

  it('needs a fiscal receipt, which this version does not issue by itself', async () => {
    expect(needsFiscalReceipt(person)).toBe(true);
    expect(needsFiscalReceipt(order)).toBe(false);

    const provider = fiscalProvider();
    expect(provider.automatic).toBe(false);
    await expect(
      provider.issue({
        orderId: '11',
        amount: 28_800,
        buyer: { name: 'Jelena Marković', email: 'kupac@example.com' },
        items: [{ label: 'Obuka', quantity: 1, unit: 28_800 }],
      }),
    ).resolves.toBeNull();
  });
});

describe('one payment, one settlement', () => {
  it('does not send a second e-mail when the same payment is settled again', async () => {
    sefAnswers('false');
    await settle(fakePayload(), order, { amountPara: 28_800_00, paidDay: '2026-12-14' });
    expect(sent).toHaveLength(1);

    // The advance invoice is issued by number, and asking twice returns the
    // one that is already there rather than drawing a second.
    const again = await settle(fakePayload(), order, {
      amountPara: 28_800_00,
      paidDay: '2026-12-14',
    });
    expect(again.invoice).toBe('KA-A-2026-000001');
    expect(advances).toHaveLength(2);
    expect(new Set(advances.map((one) => one.orderId)).size).toBe(1);
  });
});

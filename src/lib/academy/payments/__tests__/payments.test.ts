import { beforeAll, describe, expect, it, vi } from 'vitest';
import { MockPaymentProvider, signMock, verifyMock } from '../mock';
import { cardAvailable, chargedAmount, configuredProviderName } from '../provider';

beforeAll(() => {
  process.env.KONFIRS_PAYMENT_MOCK_SECRET = 'test-secret';
});

const provider = new MockPaymentProvider();

function callback(body: Record<string, unknown>, signature?: string): Request {
  const payload = JSON.stringify({
    reference: body.reference,
    orderId: body.orderId,
    status: body.status,
    amount: body.amount,
  });
  return new Request('https://akademija.konfirs.com/api/akademija/placanje/callback', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-mock-signature': signature ?? signMock(payload),
    },
    body: JSON.stringify(body),
  });
}

describe('the mock gateway', () => {
  it('mints a reference and sends the holder to a page of ours', async () => {
    const started = await provider.start({
      orderId: '42',
      amount: 12_000,
      currency: 'RSD',
      description: 'Konfirs Akademija',
      returnUrl: 'https://akademija.konfirs.com/api/akademija/placanje/povratak',
      callbackUrl: 'https://akademija.konfirs.com/api/akademija/placanje/callback',
      buyer: { name: 'Marko', email: 'marko@example.com' },
    });
    expect(started.reference).toMatch(/^MOCK-42-/);
    const url = new URL(started.redirectUrl);
    expect(url.pathname).toBe('/api/akademija/placanje/3ds');
    expect(url.searchParams.get('order')).toBe('42');
    expect(url.searchParams.get('amount')).toBe('12000');
  });

  it('reads a callback it signed itself', async () => {
    const outcome = await provider.readCallback(
      callback({ reference: 'MOCK-42-1', orderId: '42', status: 'captured', amount: 12_000 }),
    );
    expect(outcome).toMatchObject({ orderId: '42', status: 'captured', amount: 12_000 });
  });

  it('refuses a callback with no signature', async () => {
    await expect(
      provider.readCallback(
        callback({ reference: 'MOCK-42-1', orderId: '42', status: 'captured', amount: 12_000 }, ''),
      ),
    ).rejects.toThrow();
  });

  it('refuses a callback whose body was changed after signing', async () => {
    const honest = JSON.stringify({
      reference: 'MOCK-42-1',
      orderId: '42',
      status: 'captured',
      amount: 1,
    });
    await expect(
      provider.readCallback(
        callback(
          { reference: 'MOCK-42-1', orderId: '42', status: 'captured', amount: 999_999 },
          signMock(honest),
        ),
      ),
    ).rejects.toThrow();
  });

  it('reads a refusal as a refusal, and an unknown status as one too', async () => {
    const refused = await provider.readCallback(
      callback({ reference: 'r', orderId: '1', status: 'refused', amount: 0 }),
    );
    expect(refused.status).toBe('refused');

    const nonsense = await provider.readCallback(
      callback({ reference: 'r', orderId: '1', status: 'banana', amount: 0 }),
    );
    expect(nonsense.status).toBe('refused');
  });

  it('reads the return without judging it', async () => {
    const outcome = await provider.readReturn(
      new URL('https://akademija.konfirs.com/x?ref=R&order=7&amount=100&status=captured'),
    );
    expect(outcome).toMatchObject({ reference: 'R', orderId: '7', status: 'captured' });
  });

  it('refuses a refund of nothing', async () => {
    expect(await provider.refund({ reference: 'R', amount: 0 })).toEqual({
      ok: false,
      reference: 'R',
    });
    expect(await provider.refund({ reference: 'R', amount: 100 })).toEqual({
      ok: true,
      reference: 'R-R',
    });
  });
});

describe('the signature', () => {
  it('checks out only for the same payload', () => {
    const signature = signMock('a');
    expect(verifyMock('a', signature)).toBe(true);
    expect(verifyMock('b', signature)).toBe(false);
  });

  it('refuses a signature of the wrong length without throwing', () => {
    expect(verifyMock('a', 'short')).toBe(false);
  });
});

describe('whether the card is offered', () => {
  it('is hidden while no provider is configured, as with the Liro demo', () => {
    vi.stubEnv('KONFIRS_PAYMENT_PROVIDER', '');
    expect(configuredProviderName()).toBeNull();
    expect(cardAvailable()).toBe(false);

    vi.stubEnv('KONFIRS_PAYMENT_PROVIDER', 'mock');
    expect(cardAvailable()).toBe(true);
    vi.unstubAllEnvs();
  });
});

describe('chargedAmount', () => {
  it('is the net sum with VAT, which is what the holder sees', () => {
    // The order holds what the buyer owes, VAT included, so the card is
    // charged exactly that and nothing is added on the way.
    expect(chargedAmount({ amount: 12_000 })).toBe(12_000);
    expect(chargedAmount({ amount: null })).toBe(0);
  });
});

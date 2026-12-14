import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The five ways a passkey sign-in has to be refused.
 *
 * A wrong origin, a wrong relying party, a challenge that was already used,
 * a challenge that has expired, and a counter that goes backwards. The last
 * one is the only way a server can see that a key was copied, so it is the
 * one worth being strict about.
 */

const rows: Record<string, Record<string, unknown>[]> = {
  webauthnChallenges: [],
  passkeys: [],
};

/** The `where` these functions use: equals clauses, on their own or in an `and`. */
type Clause = Record<string, { equals?: unknown }>;

function matches(row: Record<string, unknown>, where: unknown): boolean {
  const clause = (where ?? {}) as Clause & { and?: unknown[] };
  if (Array.isArray(clause.and)) return clause.and.every((part) => matches(row, part));
  return Object.entries(clause).every(([field, test]) => {
    const wanted = (test as { equals?: unknown }).equals;
    return wanted === undefined || String(row[field]) === String(wanted);
  });
}

const payload = {
  find: vi.fn(async ({ collection, where }: { collection: string; where?: unknown }) => ({
    docs: (rows[collection] ?? []).filter((row) => matches(row, where)),
  })),
  create: vi.fn(
    async ({ collection, data }: { collection: string; data: Record<string, unknown> }) => {
      const row = { id: (rows[collection]?.length ?? 0) + 1, ...data };
      rows[collection] = [...(rows[collection] ?? []), row];
      return row;
    },
  ),
  delete: vi.fn(async ({ collection, id }: { collection: string; id: number }) => {
    rows[collection] = (rows[collection] ?? []).filter((row) => row.id !== id);
    return { id };
  }),
  update: vi.fn(async () => ({})),
};

vi.mock('@/lib/payload/client', () => ({ payloadClient: async () => payload }));

const verifyAuthentication = vi.fn();
const verifyRegistration = vi.fn();
vi.mock('@simplewebauthn/server', () => ({
  generateRegistrationOptions: vi.fn(async () => ({ challenge: 'made-up' })),
  generateAuthenticationOptions: vi.fn(async () => ({ challenge: 'made-up' })),
  verifyRegistrationResponse: (args: unknown) => verifyRegistration(args),
  verifyAuthenticationResponse: (args: unknown) => verifyAuthentication(args),
}));

const { allowedOrigins, finishAuthentication, rememberChallenge, relyingPartyId, takeChallenge } =
  await import('../passkeys');

/** The client data a device sends back, with a challenge in it. */
function clientData(challenge: string): string {
  return Buffer.from(JSON.stringify({ type: 'webauthn.get', challenge })).toString('base64url');
}

beforeEach(() => {
  rows.webauthnChallenges = [];
  rows.passkeys = [];
  verifyAuthentication.mockReset();
  verifyRegistration.mockReset();
  delete process.env.WEBAUTHN_RP_ID;
  delete process.env.WEBAUTHN_ORIGINS;
});

describe('where a passkey may be used', () => {
  it('is the registrable domain, so one key covers every host', () => {
    expect(relyingPartyId()).toBe('konfirs.com');
    process.env.WEBAUTHN_RP_ID = 'konfirs.localhost';
    expect(relyingPartyId()).toBe('konfirs.localhost');
  });

  it('allows only the origins that are configured', () => {
    expect(allowedOrigins()).toEqual(['https://konfirs.com']);
    process.env.WEBAUTHN_ORIGINS = 'https://konfirs.com, https://akademija.konfirs.com';
    expect(allowedOrigins()).toEqual(['https://konfirs.com', 'https://akademija.konfirs.com']);
  });
});

describe('a challenge', () => {
  it('is good once', async () => {
    await rememberChallenge({ challenge: 'abc', kind: 'authentication' });
    expect(await takeChallenge({ challenge: 'abc', kind: 'authentication' })).toEqual({
      ok: true,
      userId: null,
    });
    expect(await takeChallenge({ challenge: 'abc', kind: 'authentication' })).toEqual({
      ok: false,
      reason: 'unknown',
    });
  });

  it('is refused once it has expired, and is taken away all the same', async () => {
    rows.webauthnChallenges = [
      {
        id: 1,
        challenge: 'old',
        kind: 'authentication',
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      },
    ];
    expect(await takeChallenge({ challenge: 'old', kind: 'authentication' })).toEqual({
      ok: false,
      reason: 'expired',
    });
    expect(rows.webauthnChallenges).toHaveLength(0);
  });

  it('cannot be answered with the other kind', async () => {
    await rememberChallenge({ challenge: 'xyz', kind: 'registration' });
    expect(await takeChallenge({ challenge: 'xyz', kind: 'authentication' })).toEqual({
      ok: false,
      reason: 'unknown',
    });
  });
});

describe('finishAuthentication', () => {
  const response = {
    id: 'key-1',
    rawId: 'key-1',
    type: 'public-key',
    clientExtensionResults: {},
    response: { clientDataJSON: clientData('abc'), authenticatorData: '', signature: '' },
  };

  beforeEach(() => {
    rows.passkeys = [
      {
        id: 7,
        user: 3,
        credentialId: 'key-1',
        publicKey: Buffer.from('key').toString('base64url'),
        counter: 5,
        transports: 'internal',
        name: 'Telefon',
      },
    ];
  });

  it('refuses a challenge nobody issued', async () => {
    const outcome = await finishAuthentication({
      response: response as never,
      origin: 'https://konfirs.com',
    });
    expect(outcome).toEqual({ ok: false, reason: 'challenge', detail: 'unknown' });
    expect(verifyAuthentication).not.toHaveBeenCalled();
  });

  it('refuses a key we do not hold', async () => {
    await rememberChallenge({ challenge: 'abc', kind: 'authentication' });
    rows.passkeys = [];
    const outcome = await finishAuthentication({
      response: response as never,
      origin: 'https://konfirs.com',
    });
    expect(outcome).toEqual({ ok: false, reason: 'unknown-key' });
  });

  it('refuses a counter that goes backwards, which is what a copy looks like', async () => {
    await rememberChallenge({ challenge: 'abc', kind: 'authentication' });
    verifyAuthentication.mockRejectedValueOnce(
      new Error('Response counter value 3 was lower than 5'),
    );
    const outcome = await finishAuthentication({
      response: response as never,
      origin: 'https://konfirs.com',
    });
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.reason).toBe('counter');
  });

  it('passes the origin and the relying party to the library, and refuses what it refuses', async () => {
    process.env.WEBAUTHN_ORIGINS = 'https://konfirs.com';
    await rememberChallenge({ challenge: 'abc', kind: 'authentication' });
    verifyAuthentication.mockRejectedValueOnce(new Error('Unexpected RP ID hash'));
    const outcome = await finishAuthentication({
      response: response as never,
      origin: 'https://example.com',
    });
    expect(outcome.ok).toBe(false);
    const args = verifyAuthentication.mock.calls[0]?.[0] as {
      expectedOrigin: string[];
      expectedRPID: string;
      requireUserVerification: boolean;
    };
    expect(args.expectedOrigin).toEqual(['https://konfirs.com']);
    expect(args.expectedRPID).toBe('konfirs.com');
    // The device has to have checked the person: that is what lets one tap
    // stand for both factors.
    expect(args.requireUserVerification).toBe(true);
  });

  it('accepts a good one and says whose it is', async () => {
    await rememberChallenge({ challenge: 'abc', kind: 'authentication' });
    verifyAuthentication.mockResolvedValueOnce({
      verified: true,
      authenticationInfo: { newCounter: 6 },
    });
    const outcome = await finishAuthentication({
      response: response as never,
      origin: 'https://konfirs.com',
    });
    expect(outcome).toEqual({ ok: true, userId: 3, passkeyId: 7, name: 'Telefon' });
  });
});

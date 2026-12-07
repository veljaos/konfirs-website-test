import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_LIMITS } from '../rate-limit';
import { attemptKey, checkLimit, clearFailures, recordFailure } from '../attempts';

/**
 * A payload stand-in that keeps the rows in an array: these tests are about
 * what the module asks of the store and what it does with the answer, not
 * about Postgres.
 */
interface Row {
  action: string;
  key: string;
  at: string;
}

function fakePayload() {
  const rows: Row[] = [];
  return {
    rows,
    find: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const and = (where.and ?? []) as Record<string, Record<string, string>>[];
      const action = and.find((each) => each.action)?.action?.equals;
      const key = and.find((each) => each.key)?.key?.equals;
      const after = and.find((each) => each.at)?.at?.greater_than;
      const docs = rows.filter(
        (row) =>
          row.action === action &&
          row.key === key &&
          (!after || new Date(row.at).getTime() > new Date(after).getTime()),
      );
      return { docs };
    }),
    create: vi.fn(async ({ data }: { data: Row }) => {
      rows.push(data);
      return data;
    }),
    delete: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const and = (where.and ?? []) as Record<string, Record<string, unknown>>[];
      const action = and.find((each) => each.action)?.action?.equals as string | undefined;
      const keys = and.find((each) => each.key)?.key?.in as string[] | undefined;
      for (let i = rows.length - 1; i >= 0; i -= 1) {
        const row = rows[i] as Row;
        if (row.action === action && keys?.includes(row.key)) rows.splice(i, 1);
      }
      return { docs: [] };
    }),
  };
}

type Fake = ReturnType<typeof fakePayload>;
const as = (fake: Fake) => fake as unknown as Parameters<typeof checkLimit>[0];

const NOW = Date.UTC(2027, 0, 15, 10, 0, 0);
const KEYS = { ip: '203.0.113.9', account: 'Marko@Primer.rs' };

describe('attempt keys', () => {
  it('stores no address and no e-mail', () => {
    const key = attemptKey('login', 'ip', '203.0.113.9');
    expect(key).toMatch(/^[0-9a-f]{40}$/);
    expect(key).not.toContain('203');
  });

  it('separates the scopes, the actions and the values', () => {
    expect(attemptKey('login', 'ip', 'x')).not.toBe(attemptKey('login', 'account', 'x'));
    expect(attemptKey('login', 'ip', 'x')).not.toBe(attemptKey('totp', 'ip', 'x'));
    expect(attemptKey('login', 'ip', 'x')).not.toBe(attemptKey('login', 'ip', 'y'));
  });

  it('reads one e-mail written two ways as one account', () => {
    expect(attemptKey('login', 'account', ' Marko@Primer.rs ')).toBe(
      attemptKey('login', 'account', 'marko@primer.rs'),
    );
  });
});

describe('counting failures', () => {
  let fake: Fake;
  beforeEach(() => {
    fake = fakePayload();
  });

  it('allows a first attempt', async () => {
    const decision = await checkLimit(as(fake), 'totp', KEYS, NOW);
    expect(decision.allowed).toBe(true);
    expect(decision.remaining).toBe(AUTH_LIMITS.totp.max);
  });

  it('writes one row per key', async () => {
    await recordFailure(as(fake), 'totp', KEYS, NOW);
    expect(fake.rows).toHaveLength(2);
    expect(new Set(fake.rows.map((row) => row.key)).size).toBe(2);
  });

  it('refuses once either key is full', async () => {
    for (let i = 0; i < AUTH_LIMITS.totp.max; i += 1) {
      await recordFailure(as(fake), 'totp', { account: KEYS.account }, NOW - i * 1000);
    }
    // The address has failed nothing; the account decides.
    const decision = await checkLimit(as(fake), 'totp', KEYS, NOW);
    expect(decision.allowed).toBe(false);
    expect(decision.retryAfterMs).toBeGreaterThan(0);
  });

  it('counts an action against itself only', async () => {
    for (let i = 0; i < AUTH_LIMITS.totp.max; i += 1) {
      await recordFailure(as(fake), 'totp', KEYS, NOW - i * 1000);
    }
    expect((await checkLimit(as(fake), 'totp', KEYS, NOW)).allowed).toBe(false);
    expect((await checkLimit(as(fake), 'recovery', KEYS, NOW)).allowed).toBe(true);
  });

  it('forgets a success', async () => {
    await recordFailure(as(fake), 'login', KEYS, NOW);
    await recordFailure(as(fake), 'login', KEYS, NOW);
    await clearFailures(as(fake), 'login', KEYS);
    expect(fake.rows).toHaveLength(0);
    expect((await checkLimit(as(fake), 'login', KEYS, NOW)).remaining).toBe(AUTH_LIMITS.login.max);
  });

  it('asks nothing of the store when there is no key to count', async () => {
    const decision = await checkLimit(as(fake), 'login', {}, NOW);
    expect(decision.allowed).toBe(true);
    expect(fake.find).not.toHaveBeenCalled();
  });
});

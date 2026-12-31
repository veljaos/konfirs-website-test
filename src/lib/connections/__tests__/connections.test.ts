import { randomBytes } from 'node:crypto';
import type { Payload } from 'payload';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RECENT_MINUTES, readRecent, signRecent } from '@/lib/auth/recent';
import { checkConnection } from '../check';
import { SERVICES, cleanAddress, fieldsOf, secretsSentTo } from '../services';
import { resolveNbs, resolveSef, stateOf, type ConnectionRow } from '../store';
import { lastFour, seal, unseal, vault } from '../vault';

const KEY = randomBytes(32);
const ENV = { SETTINGS_ENCRYPTION_KEY: KEY.toString('hex') };
const REAL = 'https://efaktura.mfin.gov.rs';
const DEMO = 'https://demoefaktura.mfin.gov.rs';

const row = (name: string, more: Partial<ConnectionRow>): [string, ConnectionRow] => [
  name,
  { id: 1, name, ...more },
];
const secret = (name: string, plain: string, key = KEY) =>
  row(name, { sealed: seal(name, plain, key), lastFour: lastFour(plain) });
const mode = (value: string) => row('sef.mode', { value });

describe('the vault', () => {
  it('opens what it sealed, and never seals the same twice', () => {
    const one = seal('sef.test.key', 'a-key-with-š', KEY);
    expect(unseal('sef.test.key', one, KEY)).toBe('a-key-with-š');
    expect(seal('sef.test.key', 'a-key-with-š', KEY)).not.toBe(one);
    expect(one).not.toContain('key');
  });

  it('does not open with another key, for another field, or when touched', () => {
    const one = seal('sef.test.key', 'something', KEY);
    expect(unseal('sef.test.key', one, randomBytes(32))).toBeNull();
    expect(unseal('sef.production.key', one, KEY)).toBeNull();
    const parts = one.split('.');
    const body = Buffer.from(parts[3] as string, 'base64url');
    body[0] = (body[0] as number) ^ 1;
    parts[3] = body.toString('base64url');
    expect(unseal('sef.test.key', parts.join('.'), KEY)).toBeNull();
    expect(unseal('sef.test.key', 'nonsense', KEY)).toBeNull();
  });

  it('says why it is closed', () => {
    expect(vault('')).toEqual({ open: false, reason: 'missing' });
    expect(vault('short')).toEqual({ open: false, reason: 'malformed' });
    expect(vault(KEY.toString('hex')).open).toBe(true);
    expect(vault(KEY.toString('base64')).open).toBe(true);
  });

  it('shows the end of a long key and nothing of a short one', () => {
    expect(lastFour('0123456789abcdef')).toBe('cdef');
    expect(lastFour('1234567')).toBe('');
  });
});

describe('which SEF an invoice goes to', () => {
  it('is the one from .env while nothing is chosen in the admin', () => {
    expect(resolveSef(new Map(), { SEF_API_KEY: 'k' })).toMatchObject({
      mode: 'production',
      host: REAL,
      from: 'env',
    });
    expect(resolveSef(new Map(), { SEF_API_KEY: 'k', SEF_API_URL: DEMO })).toMatchObject({
      mode: 'test',
      host: DEMO,
    });
    expect(resolveSef(new Map(), {})).toBeNull();
  });

  it('is the one entered in the admin, whatever .env says', () => {
    const all = new Map([mode('test'), secret('sef.test.key', 'demo-key')]);
    expect(resolveSef(all, { ...ENV, SEF_API_KEY: 'real' })).toEqual({
      mode: 'test',
      host: DEMO,
      key: 'demo-key',
      from: 'admin',
    });
  });

  it('is never the real one because the test key is missing or unreadable', () => {
    expect(resolveSef(new Map([mode('test')]), { ...ENV, SEF_API_KEY: 'real' })).toBeNull();
    const other = new Map([mode('test'), secret('sef.test.key', 'x', randomBytes(32))]);
    expect(resolveSef(other, { ...ENV, SEF_API_KEY: 'demo', SEF_API_URL: DEMO })).toBeNull();
  });
});

describe('the National Bank', () => {
  it('takes all three from one place', () => {
    const env = { ...ENV, NBS_USERNAME: 'u', NBS_PASSWORD: 'p', NBS_LICENCE_ID: 'l' };
    expect(resolveNbs(new Map(), env)?.from).toBe('env');
    expect(resolveNbs(new Map([secret('nbs.username', 'mine')]), env)).toBeNull();
    const all = new Map(
      ['username', 'password', 'licenceId'].map((one) => secret(`nbs.${one}`, one)),
    );
    expect(resolveNbs(all, env)).toMatchObject({ licenceId: 'licenceId', from: 'admin' });
  });
});

describe('what the screen is told', () => {
  it('has no secret in it, not even a sealed one', () => {
    const plain = 'a-secret-that-is-long-1234';
    const all = new Map(
      SERVICES.flatMap(fieldsOf)
        .filter((field) => field.secret)
        .map((field) => secret(field.name, plain)),
    );
    const said = JSON.stringify(stateOf(all, ENV));
    expect(said).toContain('1234');
    expect(said).not.toContain('a-secret');
    for (const one of all.values()) expect(said).not.toContain(one.sealed as string);
  });
});

describe('where a key may be sent', () => {
  it('is an https address with a name', () => {
    expect(cleanAddress(' https://demoefaktura.mfin.gov.rs/ ')).toBe(DEMO);
    for (const bad of [
      'http://efaktura.mfin.gov.rs',
      'efaktura.mfin.gov.rs',
      'https://localhost',
      'https://10.0.0.1',
      'https://[::1]',
      'https://a@b.rs',
      'https://b.rs/?x=1',
    ]) {
      expect(cleanAddress(bad), bad).toBeNull();
    }
  });

  it('takes with it the keys that were for the old address', () => {
    expect(secretsSentTo('sef.test.address')).toEqual(['sef.test.key']);
    expect(secretsSentTo('esir.address')).toHaveLength(3);
  });
});

describe('the second factor, confirmed again', () => {
  const who = { user: '7', session: 's' };
  const now = 1_000_000;
  const cookie = signRecent(who, 'secret', now);

  it('holds for ten minutes, for that person in that session', () => {
    expect(readRecent(cookie, who, 'secret', now + 1)).toBe(now + RECENT_MINUTES * 60_000);
    expect(readRecent(cookie, who, 'secret', now + RECENT_MINUTES * 60_000)).toBeNull();
    expect(readRecent(cookie, { ...who, session: 't' }, 'secret', now + 1)).toBeNull();
    expect(readRecent(cookie, { ...who, user: '8' }, 'secret', now + 1)).toBeNull();
    expect(readRecent(cookie, who, 'other', now + 1)).toBeNull();
    expect(readRecent(`${cookie}x`, who, 'secret', now + 1)).toBeNull();
    expect(readRecent(null, who, 'secret', now)).toBeNull();
  });
});

describe('"Proverite vezu"', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
  const payload = { find: () => Promise.resolve({ docs: [] }) } as unknown as Payload;
  const ask = async (answer: () => Promise<Response>) => {
    vi.stubEnv('SEF_API_KEY', 'the-key-itself');
    vi.stubEnv('SEF_API_URL', DEMO);
    const fetched = vi.fn(answer);
    vi.stubGlobal('fetch', fetched);
    return { said: await checkConnection(payload, 'sef'), fetched };
  };

  it('asks something that a wrong key does not get an answer to', async () => {
    const { said, fetched } = await ask(() => Promise.resolve(new Response('[]')));
    expect(said).toEqual({ ok: true, message: 'Probni SEF je odgovorio i ključ radi.' });
    expect(fetched).toHaveBeenCalledWith(
      `${DEMO}/api/publicApi/get-unit-measures`,
      expect.objectContaining({ redirect: 'manual' }),
    );
  });

  it('says in plain words what is wrong, and never repeats the service', async () => {
    const refused = await ask(() =>
      Promise.resolve(new Response('ApiKey the-key-itself is bad', { status: 401 })),
    );
    expect(refused.said.message).toBe('Probni SEF je odbio ključ. Proverite da li je za taj SEF.');
    const down = await ask(() => Promise.reject(new Error('the-key-itself')));
    expect(down.said.message).toBe('Probni SEF ne odgovara. Pokušajte malo kasnije.');
  });
});

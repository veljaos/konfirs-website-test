import { describe, expect, it } from 'vitest';
import {
  PENDING_MINUTES,
  pendingExpiry,
  readPending,
  safeNext,
  signPending,
  type PendingLogin,
} from '../session';

const SECRET = 'ours';
const OTHER = 'theirs';
const NOW = Date.UTC(2027, 0, 15, 10, 0, 0);

const pending = (over: Partial<PendingLogin> = {}): PendingLogin => ({
  userId: '7',
  token: 'a.payload.token',
  stage: 'code',
  expiresAt: NOW + 60_000,
  ...over,
});

describe('the pending login', () => {
  it('reads back what was signed', () => {
    expect(readPending(signPending(pending(), SECRET), SECRET, NOW)).toEqual(pending());
  });

  it('keeps where the reader was going', () => {
    const withNext = pending({ next: '/nalog/pretplata' });
    expect(readPending(signPending(withNext, SECRET), SECRET, NOW)?.next).toBe('/nalog/pretplata');
  });

  it('refuses another secret, an edit, and a shape we did not write', () => {
    expect(readPending(signPending(pending(), OTHER), SECRET, NOW)).toBeNull();

    const signed = signPending(pending(), SECRET);
    const edited = `${Buffer.from(JSON.stringify(pending({ userId: '8' })), 'utf8').toString('base64url')}.${signed.split('.').pop()}`;
    expect(readPending(edited, SECRET, NOW)).toBeNull();

    for (const value of [null, undefined, '', 'x', '.sig', 'notbase64.sig']) {
      expect(readPending(value, SECRET, NOW), String(value)).toBeNull();
    }
  });

  it('refuses a stage that is not one of ours', () => {
    const odd = signPending({ ...pending(), stage: 'admin' as never }, SECRET);
    expect(readPending(odd, SECRET, NOW)).toBeNull();
  });

  it('carries all three of our stages', () => {
    for (const stage of ['code', 'enrol', 'done'] as const) {
      const signed = signPending({ ...pending(), stage }, SECRET);
      expect(readPending(signed, SECRET, NOW)).toMatchObject({ stage });
    }
  });

  it('refuses one that has run out', () => {
    const old = signPending(pending({ expiresAt: NOW - 1 }), SECRET);
    expect(readPending(old, SECRET, NOW)).toBeNull();
  });

  it('lasts ten minutes', () => {
    expect(pendingExpiry(NOW)).toBe(NOW + PENDING_MINUTES * 60_000);
  });
});

describe('where the reader is sent next', () => {
  it('keeps a path on this host', () => {
    expect(safeNext('/nalog/preuzimanja')).toBe('/nalog/preuzimanja');
    expect(safeNext('/en/nalog?tab=1')).toBe('/en/nalog?tab=1');
  });

  it('throws away anything that could leave the host', () => {
    for (const value of [
      'https://primer.rs',
      '//primer.rs',
      '/\\primer.rs',
      'javascript:alert(1)',
      'nalog',
      '',
      null,
      undefined,
    ]) {
      expect(safeNext(value), String(value)).toBe('/nalog');
    }
  });

  it('takes the fallback it is given', () => {
    expect(safeNext(null, '/nalog/2fa')).toBe('/nalog/2fa');
  });
});

import { describe, expect, it } from 'vitest';
import { AUTH_ACTIONS, AUTH_LIMITS, decide, retryAt, worthAnEmail } from '../rate-limit';

const NOW = Date.UTC(2027, 0, 15, 10, 0, 0);
const ago = (minutes: number) => NOW - minutes * 60_000;

describe('the limits themselves', () => {
  it('has one for every action', () => {
    for (const action of AUTH_ACTIONS) {
      const limit = AUTH_LIMITS[action];
      expect(limit.max, action).toBeGreaterThan(0);
      expect(limit.windowMs, action).toBeGreaterThan(0);
      expect(limit.lockMs, action).toBeGreaterThan(0);
    }
  });

  it('is strictest where a guess would be worth most', () => {
    expect(AUTH_LIMITS.totp.max).toBeLessThan(AUTH_LIMITS.login.max);
    expect(AUTH_LIMITS.recovery.max).toBeLessThanOrEqual(AUTH_LIMITS.totp.max);
  });
});

describe('decide', () => {
  it('allows a first try', () => {
    expect(decide('totp', [], NOW)).toEqual({
      allowed: true,
      remaining: AUTH_LIMITS.totp.max,
      retryAfterMs: 0,
    });
  });

  it('counts down as tries fail', () => {
    const failures = [ago(1), ago(2), ago(3)];
    expect(decide('totp', failures, NOW).remaining).toBe(AUTH_LIMITS.totp.max - 3);
  });

  it('refuses once the window is full', () => {
    const failures = Array.from({ length: AUTH_LIMITS.totp.max }, (_, i) => ago(i + 1));
    const decision = decide('totp', failures, NOW);
    expect(decision.allowed).toBe(false);
    expect(decision.remaining).toBe(0);
    expect(decision.retryAfterMs).toBeGreaterThan(0);
  });

  it('forgets a failure once it is outside the window', () => {
    const old = Array.from({ length: AUTH_LIMITS.totp.max }, () => ago(60));
    expect(decide('totp', old, NOW).allowed).toBe(true);
  });

  it('does not count the order the failures arrive in', () => {
    const failures = [ago(5), ago(1), ago(3), ago(2), ago(4)];
    expect(decide('totp', failures, NOW)).toEqual(decide('totp', [...failures].reverse(), NOW));
  });

  it('lets the lock run out rather than extending it with every try', () => {
    const { max, windowMs, lockMs } = AUTH_LIMITS.totp;
    // The window filled a moment ago, then ten more tries during the lock.
    const filled = NOW - windowMs + 1;
    const failures = [
      ...Array.from({ length: max }, (_, i) => filled + i),
      ...Array.from({ length: 10 }, (_, i) => filled + 1000 + i),
    ];

    expect(decide('totp', failures, NOW).allowed).toBe(false);
    // Once the lock has run out from when the window filled, it is over —
    // even though tries went on afterwards.
    const after = filled + max - 1 + lockMs + 1;
    expect(decide('totp', failures, after).allowed).toBe(true);
  });

  it('gives a time to tell the reader', () => {
    const failures = Array.from({ length: AUTH_LIMITS.recovery.max }, () => ago(1));
    const decision = decide('recovery', failures, NOW);
    const at = retryAt(decision, NOW);
    expect(at).toBeInstanceOf(Date);
    expect(at!.getTime()).toBeGreaterThan(NOW);
    expect(retryAt(decide('recovery', [], NOW), NOW)).toBeNull();
  });
});

describe('what the account holder hears about', () => {
  it('writes about the second factor, not about a forgotten password', () => {
    expect(worthAnEmail('totp')).toBe(true);
    expect(worthAnEmail('recovery')).toBe(true);
    expect(worthAnEmail('login')).toBe(false);
    expect(worthAnEmail('reset')).toBe(false);
  });
});

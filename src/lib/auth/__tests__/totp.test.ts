import { describe, expect, it } from 'vitest';
import {
  base32Decode,
  base32Encode,
  generateSecret,
  hotp,
  otpauthUri,
  secretAsText,
  stepFor,
  totp,
  verifyTotp,
} from '../totp';

/**
 * The RFC 6238 test vectors. The shared secret there is the ASCII string
 * "12345678901234567890"; the codes are the eight-digit form.
 */
const RFC_SECRET = base32Encode(Buffer.from('12345678901234567890', 'ascii'));

const VECTORS: [seconds: number, code: string][] = [
  [59, '94287082'],
  [1_111_111_109, '07081804'],
  [1_111_111_111, '14050471'],
  [1_234_567_890, '89005924'],
  [2_000_000_000, '69279037'],
  [20_000_000_000, '65353130'],
];

describe('base32', () => {
  it('round-trips', () => {
    const buffer = Buffer.from('konfirs totp secret!', 'ascii');
    expect(base32Decode(base32Encode(buffer)).equals(buffer)).toBe(true);
  });

  it('matches the known encoding of the RFC secret', () => {
    expect(RFC_SECRET).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
  });

  it('refuses a character that is not base32', () => {
    expect(() => base32Decode('ABC1')).toThrow();
  });
});

describe('totp against the RFC 6238 vectors', () => {
  for (const [seconds, code] of VECTORS) {
    it(`gives ${code} at T=${seconds}`, () => {
      expect(totp(RFC_SECRET, seconds * 1000, { digits: 8 })).toBe(code);
    });
  }

  it('gives the six-digit form as the last six of the eight', () => {
    expect(totp(RFC_SECRET, 59_000)).toBe('287082');
  });
});

describe('stepFor', () => {
  it('counts thirty-second steps from the epoch', () => {
    expect(stepFor(0)).toBe(0);
    expect(stepFor(29_999)).toBe(0);
    expect(stepFor(30_000)).toBe(1);
    expect(stepFor(59_000)).toBe(1);
  });
});

describe('verifyTotp', () => {
  const secret = generateSecret();
  const now = 1_700_000_000_000;

  it('accepts the current code and reports its step', () => {
    const code = totp(secret, now);
    const result = verifyTotp(secret, code, { atMs: now });
    expect(result.valid).toBe(true);
    expect(result.step).toBe(stepFor(now));
  });

  it('accepts one step either side, for a clock that drifts', () => {
    expect(verifyTotp(secret, totp(secret, now - 30_000), { atMs: now }).valid).toBe(true);
    expect(verifyTotp(secret, totp(secret, now + 30_000), { atMs: now }).valid).toBe(true);
  });

  it('refuses two steps away', () => {
    expect(verifyTotp(secret, totp(secret, now - 90_000), { atMs: now })).toEqual({
      valid: false,
      reason: 'no-match',
    });
  });

  it('refuses a code from a step already used', () => {
    const step = stepFor(now);
    expect(
      verifyTotp(secret, totp(secret, now), { atMs: now, lastAcceptedStep: step }),
    ).toEqual({ valid: false, reason: 'replayed' });
  });

  it('refuses anything that is not six digits', () => {
    expect(verifyTotp(secret, '12345', { atMs: now }).reason).toBe('malformed');
    expect(verifyTotp(secret, 'abcdef', { atMs: now }).reason).toBe('malformed');
    expect(verifyTotp(secret, '', { atMs: now }).reason).toBe('malformed');
  });

  it('ignores the spaces an authenticator app shows', () => {
    const code = totp(secret, now);
    const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
    expect(verifyTotp(secret, spaced, { atMs: now }).valid).toBe(true);
  });
});

describe('otpauthUri', () => {
  it('names the issuer in the label and in the query', () => {
    const uri = otpauthUri({ secret: 'ABCD', account: 'milica@primer.rs' });
    expect(uri.startsWith('otpauth://totp/Konfirs%3Amilica%40primer.rs?')).toBe(true);
    expect(uri).toContain('issuer=Konfirs');
    expect(uri).toContain('digits=6');
    expect(uri).toContain('period=30');
  });
});

describe('secretAsText', () => {
  it('groups the secret in fours for typing by hand', () => {
    expect(secretAsText('ABCDEFGHIJKL')).toBe('ABCD EFGH IJKL');
  });
});

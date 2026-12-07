import { describe, expect, it } from 'vitest';
import {
  TRUST_DAYS,
  deviceHash,
  deviceLabel,
  mayTrustDevice,
  readTrustToken,
  signTrustToken,
  trustExpiry,
  trustsThisLogin,
} from '../device';

const SECRET = 'a-secret-that-is-only-ours';
const OTHER = 'somebody-elses-secret';
const NOW = Date.UTC(2027, 0, 15, 10, 0, 0);

const token = (over: Partial<Parameters<typeof signTrustToken>[0]> = {}) => ({
  userId: '42',
  device: 'abcdef0123456789abcdef0123456789',
  expiresAt: NOW + 1000,
  ...over,
});

describe('who may be trusted', () => {
  it('trusts a member', () => {
    expect(mayTrustDevice(['member'])).toBe(true);
    expect(mayTrustDevice([])).toBe(true);
    expect(mayTrustDevice(undefined)).toBe(true);
  });

  it('never trusts staff, whatever else they are', () => {
    expect(mayTrustDevice(['admin'])).toBe(false);
    expect(mayTrustDevice(['editor'])).toBe(false);
    expect(mayTrustDevice(['member', 'editor'])).toBe(false);
  });
});

describe('the device hash', () => {
  it('is the same device twice and a different one otherwise', () => {
    const parts = { userAgent: 'Mozilla/5.0 Chrome/140', acceptLanguage: 'sr,en' };
    expect(deviceHash(parts, SECRET)).toBe(deviceHash(parts, SECRET));
    expect(deviceHash({ ...parts, userAgent: 'Mozilla/5.0 Firefox/140' }, SECRET)).not.toBe(
      deviceHash(parts, SECRET),
    );
    expect(deviceHash({ ...parts, acceptLanguage: 'de' }, SECRET)).not.toBe(
      deviceHash(parts, SECRET),
    );
  });

  it('says nothing without the secret', () => {
    const parts = { userAgent: 'Mozilla/5.0 Chrome/140', acceptLanguage: 'sr' };
    expect(deviceHash(parts, SECRET)).not.toBe(deviceHash(parts, OTHER));
  });

  it('cannot be confused by a user agent that contains the separator', () => {
    expect(deviceHash({ userAgent: 'a', acceptLanguage: 'b' }, SECRET)).not.toBe(
      deviceHash({ userAgent: 'a\u0000b', acceptLanguage: '' }, SECRET),
    );
  });
});

describe('the trust cookie', () => {
  it('reads back what was signed', () => {
    const signed = signTrustToken(token(), SECRET);
    expect(readTrustToken(signed, SECRET, NOW)).toEqual(token());
  });

  it('refuses a cookie signed with another secret', () => {
    expect(readTrustToken(signTrustToken(token(), OTHER), SECRET, NOW)).toBeNull();
  });

  it('refuses a cookie somebody edited', () => {
    const signed = signTrustToken(token(), SECRET);
    const [, device, expiry, signature] = signed.split('.');
    expect(readTrustToken(`99.${device}.${expiry}.${signature}`, SECRET, NOW)).toBeNull();
  });

  it('refuses a cookie that has run out', () => {
    const signed = signTrustToken(token({ expiresAt: NOW - 1 }), SECRET);
    expect(readTrustToken(signed, SECRET, NOW)).toBeNull();
  });

  it('refuses anything that is not a cookie of ours', () => {
    for (const value of [null, undefined, '', 'x', 'a.b.c', 'a.b.c.d.e']) {
      expect(readTrustToken(value, SECRET, NOW), String(value)).toBeNull();
    }
  });

  it('lets only the account and device it was written for past', () => {
    const read = readTrustToken(signTrustToken(token(), SECRET), SECRET, NOW);
    expect(trustsThisLogin(read, '42', 'abcdef0123456789abcdef0123456789')).toBe(true);
    expect(trustsThisLogin(read, '43', 'abcdef0123456789abcdef0123456789')).toBe(false);
    expect(trustsThisLogin(read, '42', 'ffffffffffffffffffffffffffffffff')).toBe(false);
    expect(trustsThisLogin(null, '42', 'abcdef0123456789abcdef0123456789')).toBe(false);
  });

  it('runs for thirty days', () => {
    expect(trustExpiry(NOW)).toBe(NOW + TRUST_DAYS * 24 * 60 * 60 * 1000);
  });
});

describe('the device label', () => {
  it('names the browser and the system where it can', () => {
    expect(
      deviceLabel(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
      ),
    ).toBe('Chrome, Windows');
    expect(
      deviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/605.1.15'),
    ).toBe('Safari, iOS');
    expect(deviceLabel('Mozilla/5.0 (X11; Linux x86_64) Firefox/142.0')).toBe('Firefox, Linux');
  });

  it('tells Edge and Opera from the Chrome they are built on', () => {
    expect(deviceLabel('Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36 Edg/140.0')).toBe(
      'Edge, Windows',
    );
    expect(deviceLabel('Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36 OPR/120.0')).toBe(
      'Opera, Windows',
    );
  });

  it('answers null rather than inventing a name', () => {
    expect(deviceLabel('')).toBeNull();
    expect(deviceLabel(null)).toBeNull();
    expect(deviceLabel('curl/8.5.0')).toBeNull();
  });
});

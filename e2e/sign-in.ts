import { expect, type Page } from '@playwright/test';
import { createHmac } from 'node:crypto';
import { url } from './pages';

/**
 * Signing in, second factor and all.
 *
 * The code is worked out here rather than read from the application, so a
 * test that passes proves our implementation agrees with the algorithm
 * rather than with itself. The account comes from the environment: the
 * suite never carries a password of its own.
 */
const EMAIL = process.env.E2E_EMAIL ?? 'office@konfirs.com';
const PASSWORD = process.env.E2E_PASSWORD ?? '';
const SECRET = process.env.E2E_TOTP_SECRET ?? '';

function base32Decode(input: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const character of input.toUpperCase().replace(/[^A-Z2-7]/g, '')) {
    value = (value << 5) | alphabet.indexOf(character);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function totp(secret: string, at = Date.now()): string {
  const counter = Math.floor(at / 1000 / 30);
  const buffer = Buffer.alloc(8);
  buffer.writeUInt32BE(Math.floor(counter / 2 ** 32), 0);
  buffer.writeUInt32BE(counter >>> 0, 4);
  const mac = createHmac('sha1', base32Decode(secret)).update(buffer).digest();
  const offset = (mac[mac.length - 1] ?? 0) & 0x0f;
  const code =
    (((mac[offset] ?? 0) & 0x7f) << 24) |
    ((mac[offset + 1] ?? 0) << 16) |
    ((mac[offset + 2] ?? 0) << 8) |
    (mac[offset + 3] ?? 0);
  return String(code % 1_000_000).padStart(6, '0');
}

/** The code of the next half-minute, which the one that signed in did not use up. */
export const nextCode = (): string => totp(SECRET, Date.now() + 30_000);

export const haveAccount = Boolean(PASSWORD && SECRET);
export const member = { email: EMAIL };

export async function signIn(page: Page): Promise<void> {
  if (!haveAccount) {
    throw new Error('Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
  }

  // A code is good once, by design, and two tests running side by side can
  // reach for the same half-minute. So a refused code is not a failure: it
  // is waited out, and the next one is asked for.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.goto(url({ site: 'www', path: '/nalog/prijava' }));
    await page.fill('#signin-email', EMAIL);
    await page.fill('#signin-password', PASSWORD);
    await page.click('button[type="submit"]');

    await page.waitForSelector('#totp-code');
    await page.fill('#totp-code', totp(SECRET));
    await page.click('button[type="submit"]');

    const landed = await page
      .waitForURL((address) => !address.pathname.includes('prijava'), { timeout: 15_000 })
      .then(() => true)
      .catch(() => false);
    if (landed) {
      await expect(page).toHaveURL(/\/nalog/);
      return;
    }
    // The next step of the clock, plus a moment.
    await page.waitForTimeout(31_000 - (Date.now() % 30_000));
  }

  throw new Error('The authenticator code was refused three times running.');
}

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/**
 * Keys of other people's services, encrypted in the database.
 *
 * AES-256-GCM with a key that lives only in the server's `.env`. A copy of
 * the database is then a copy of nothing: neither a backup nor a export of
 * the tables opens an account with SEF or a bank.
 *
 * The name of the field goes into the encryption as well. A sealed value
 * moved to another row, say the test key into the place of the real one, does
 * not open there.
 */
const VERSION = 'v1';

export type VaultState =
  { open: true; key: Buffer } | { open: false; reason: 'missing' | 'malformed' };

/** The key: 32 bytes, as 64 hexadecimal digits or as base64. */
export function vault(value = process.env.SETTINGS_ENCRYPTION_KEY): VaultState {
  const text = value?.trim() ?? '';
  if (!text) return { open: false, reason: 'missing' };
  if (/^[0-9a-f]{64}$/i.test(text)) return { open: true, key: Buffer.from(text, 'hex') };
  if (/^[A-Za-z0-9+/_-]{43}=?$/.test(text)) {
    const key = Buffer.from(text.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    if (key.length === 32) return { open: true, key };
  }
  return { open: false, reason: 'malformed' };
}

/** Why the fields are closed, in the words of the screen. */
export const VAULT_CLOSED = {
  missing:
    'Polja su zatvorena, jer na serveru nema ključa kojim se upisano šifruje. U .env dodajte SETTINGS_ENCRYPTION_KEY i pokrenite sajt ponovo. Vrednost daje komanda openssl rand -hex 32.',
  malformed:
    'Polja su zatvorena, jer SETTINGS_ENCRYPTION_KEY u .env nije ispravan. Treba da ima 64 heksadecimalna znaka. Vrednost daje komanda openssl rand -hex 32.',
} as const;

export function seal(name: string, plain: string, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(name, 'utf8'));
  const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return [VERSION, iv, cipher.getAuthTag(), body]
    .map((part) => (typeof part === 'string' ? part : part.toString('base64url')))
    .join('.');
}

/** The value, or null when it was sealed with another key or for another field. */
export function unseal(name: string, sealed: string, key: Buffer): string | null {
  const [version, iv, tag, body] = sealed.split('.');
  if (version !== VERSION || !iv || !tag || body === undefined) return null;
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64url'), {
      authTagLength: 16,
    });
    decipher.setAAD(Buffer.from(name, 'utf8'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return Buffer.concat([
      decipher.update(Buffer.from(body, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
  } catch {
    return null;
  }
}

/** What the screen may show of a key. A short one shows nothing at all. */
export function lastFour(plain: string): string {
  return plain.length >= 12 ? plain.slice(-4) : '';
}

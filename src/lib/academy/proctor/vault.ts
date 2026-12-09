import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

/**
 * Recordings, encrypted where they sit.
 *
 * A watched test records a learner's face and screen. Those files are
 * personal data of the plainest kind, so they are not written to disk as they
 * came off the camera: each is encrypted with AES-256-GCM before it is
 * stored, and the initialisation vector and the tag go on the row beside it.
 *
 * The key is derived from the server secret and never leaves the server. This
 * does not protect against somebody who already has the server; it protects
 * against a backup, a stolen disk, or a copied volume, which is what actually
 * happens to files like these.
 */

const ALGORITHM = 'aes-256-gcm';
const SALT = 'konfirs-proctor-v1';

let cached: Buffer | null = null;

function key(): Buffer {
  if (cached) return cached;
  const secret = process.env.PAYLOAD_SECRET;
  if (!secret) throw new Error('PAYLOAD_SECRET is not set, so a recording cannot be encrypted.');
  cached = scryptSync(secret, SALT, 32);
  return cached;
}

export interface Sealed {
  bytes: Buffer;
  algorithm: typeof ALGORITHM;
  iv: string;
  tag: string;
}

export function seal(plain: Buffer | Uint8Array): Sealed {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key(), iv);
  const bytes = Buffer.concat([cipher.update(plain), cipher.final()]);
  return {
    bytes,
    algorithm: ALGORITHM,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
  };
}

export function unseal(options: { bytes: Buffer | Uint8Array; iv: string; tag: string }): Buffer {
  const decipher = createDecipheriv(ALGORITHM, key(), Buffer.from(options.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(options.tag, 'base64'));
  return Buffer.concat([decipher.update(options.bytes), decipher.final()]);
}

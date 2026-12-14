import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Signing a badge, and the loader that lets it be signed offline.
 *
 * A Data Integrity proof is taken over the canonical form of the JSON-LD,
 * which means every context the credential names has to be resolved. Doing
 * that over the network at signing time would make issuing a certificate
 * depend on somebody else's web server, so the three contexts are kept in
 * `contexts/` and the loader refuses anything that is not one of them.
 *
 * The issuer's private key lives only in the server's environment. Without
 * it a badge is still built and still downloadable; it simply carries no
 * proof, and the verification page says so rather than pretending.
 */

const CONTEXTS: Record<string, string> = {
  'https://www.w3.org/ns/credentials/v2': 'credentials-v2.jsonld',
  'https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json': 'ob-3.0.3.jsonld',
  'https://w3id.org/security/data-integrity/v2': 'data-integrity-v2.jsonld',
};

const cache = new Map<string, unknown>();

/** Reads a context from disk, once, and never from the network. */
export async function documentLoader(url: string): Promise<{
  contextUrl: null;
  document: unknown;
  documentUrl: string;
}> {
  const name = CONTEXTS[url];
  if (!name) {
    throw new Error(`That context is not one of ours, so it is not loaded: ${url}`);
  }
  if (!cache.has(url)) {
    const file = path.join(process.cwd(), 'src/lib/academy/badges/contexts', name);
    cache.set(url, JSON.parse(await readFile(file, 'utf8')));
  }
  return { contextUrl: null, document: cache.get(url), documentUrl: url };
}

export function issuerKeyConfigured(): boolean {
  return Boolean(process.env.AKADEMIJA_BADGE_KEY);
}

/**
 * The issuer's key pair, from the environment.
 *
 * `AKADEMIJA_BADGE_KEY` is the multikey-encoded private key; the public half
 * is derived from it, which is what the DID document publishes.
 */
export async function issuerKey(controller: string): Promise<{
  signer: unknown;
  publicKeyMultibase: string;
} | null> {
  const secret = process.env.AKADEMIJA_BADGE_KEY;
  if (!secret) return null;

  const multikey = await import('@digitalbazaar/ed25519-multikey');
  const key = await multikey.from({
    '@context': 'https://w3id.org/security/multikey/v1',
    type: 'Multikey',
    controller,
    id: `${controller}#key-1`,
    publicKeyMultibase: process.env.AKADEMIJA_BADGE_PUBLIC_KEY,
    secretKeyMultibase: secret,
  } as never);

  return { signer: key, publicKeyMultibase: String(key.publicKeyMultibase) };
}

/** Make a key pair, for the one time somebody has to. */
export async function generateIssuerKey(controller: string): Promise<{
  publicKeyMultibase: string;
  secretKeyMultibase: string;
}> {
  const multikey = await import('@digitalbazaar/ed25519-multikey');
  const key = await multikey.generate({ controller });
  const exported = await key.export({ publicKey: true, secretKey: true });
  return {
    publicKeyMultibase: String(exported.publicKeyMultibase),
    secretKeyMultibase: String(exported.secretKeyMultibase),
  };
}

export type SignedCredential =
  | { ok: true; credential: Record<string, unknown> }
  | { ok: false; reason: 'no-key' | 'failed'; detail?: string };

/** Put an `eddsa-rdfc-2022` proof on a credential. */
export async function signCredential(
  credential: Record<string, unknown>,
  controller: string,
): Promise<SignedCredential> {
  const key = await issuerKey(controller);
  if (!key) return { ok: false, reason: 'no-key' };

  try {
    const [{ DataIntegrityProof }, { cryptosuite }, signatures] = await Promise.all([
      import('@digitalbazaar/data-integrity'),
      import('@digitalbazaar/eddsa-rdfc-2022-cryptosuite'),
      import('jsonld-signatures'),
    ]);
    // The library is CommonJS: everything is on its default export.
    const jsonldSignatures = (signatures.default ?? signatures) as {
      sign: (document: unknown, options: unknown) => Promise<unknown>;
      purposes: { AssertionProofPurpose: new () => unknown };
    };

    const suite = new DataIntegrityProof({
      signer: (key.signer as { signer: () => unknown }).signer(),
      cryptosuite,
    });

    const signed = (await jsonldSignatures.sign(credential, {
      suite,
      purpose: new jsonldSignatures.purposes.AssertionProofPurpose(),
      documentLoader,
    })) as Record<string, unknown>;

    return { ok: true, credential: signed };
  } catch (error) {
    return {
      ok: false,
      reason: 'failed',
      detail: error instanceof Error ? error.message : undefined,
    };
  }
}

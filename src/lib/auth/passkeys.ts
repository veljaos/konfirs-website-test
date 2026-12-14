import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from '@simplewebauthn/server';
import { payloadClient } from '@/lib/payload/client';

/**
 * Signing in with a fingerprint, a face or a screen lock.
 *
 * A passkey is a key pair made by the device. The private half never leaves
 * it, and neither does the fingerprint or the face: the device checks the
 * person itself and then signs a challenge. That is why a passkey sign-in
 * counts as both factors here and no code is asked afterwards:
 * `userVerification: 'required'` means the device says it checked.
 *
 * The password and the authenticator code stay exactly as they are, as the
 * other way in and as the way back when a phone is lost.
 */

export const CHALLENGE_MINUTES = 5;

/** The registrable domain. One passkey then works on every Konfirs host. */
export function relyingPartyId(): string {
  return process.env.WEBAUTHN_RP_ID ?? 'konfirs.com';
}

/** Every origin a passkey may be used from. */
export function allowedOrigins(): string[] {
  const configured = process.env.WEBAUTHN_ORIGINS ?? '';
  const origins = configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins.length ? origins : [`https://${relyingPartyId()}`];
}

export const RP_NAME = 'Konfirs';

type Row = Record<string, unknown> & { id: number | string };

/** Keep a challenge, so that the answer can be checked against it once. */
export async function rememberChallenge(options: {
  challenge: string;
  kind: 'registration' | 'authentication';
  userId?: number | string | null;
}): Promise<void> {
  const payload = await payloadClient();
  await payload.create({
    collection: 'webauthnChallenges',
    data: {
      challenge: options.challenge,
      kind: options.kind,
      ...(options.userId ? { user: Number(options.userId) } : {}),
      expiresAt: new Date(Date.now() + CHALLENGE_MINUTES * 60_000).toISOString(),
    } as never,
    overrideAccess: true,
  });
}

/**
 * Take a challenge back: it is valid once.
 *
 * The row is deleted whether or not it had expired, so the same challenge
 * can never be answered twice, and expired ones do not pile up.
 */
export async function takeChallenge(options: {
  challenge: string;
  kind: 'registration' | 'authentication';
}): Promise<{ ok: true; userId: number | null } | { ok: false; reason: 'unknown' | 'expired' }> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'webauthnChallenges',
    where: {
      and: [{ challenge: { equals: options.challenge } }, { kind: { equals: options.kind } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as Row | undefined;
  if (!row) return { ok: false, reason: 'unknown' };

  await payload.delete({
    collection: 'webauthnChallenges',
    id: row.id as number,
    overrideAccess: true,
  });

  const expiresAt = Date.parse(String(row.expiresAt ?? ''));
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now())
    return { ok: false, reason: 'expired' };

  const user = row.user;
  return {
    ok: true,
    userId:
      user === null || user === undefined
        ? null
        : Number(typeof user === 'object' ? (user as { id: number }).id : user),
  };
}

/** Sweep what nobody came back for. */
export async function sweepChallenges(): Promise<number> {
  const payload = await payloadClient();
  const stale = await payload.find({
    collection: 'webauthnChallenges',
    where: { expiresAt: { less_than: new Date().toISOString() } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  for (const row of stale.docs as unknown as Row[]) {
    await payload.delete({
      collection: 'webauthnChallenges',
      id: row.id as number,
      overrideAccess: true,
    });
  }
  return stale.docs.length;
}

/** The passkeys one person has. */
export async function passkeysOf(userId: number | string): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'passkeys',
    where: { user: { equals: userId } },
    sort: '-createdAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

/** What a device needs in order to make a key for this person. */
export async function registrationOptions(user: {
  id: number | string;
  email: string;
  name?: string | null;
}): Promise<Awaited<ReturnType<typeof generateRegistrationOptions>>> {
  const existing = await passkeysOf(user.id);
  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: relyingPartyId(),
    userName: user.email,
    userDisplayName: user.name ?? user.email,
    attestationType: 'none',
    excludeCredentials: existing.map((row) => ({
      id: String(row.credentialId),
      transports: splitTransports(row.transports),
    })),
    authenticatorSelection: {
      residentKey: 'preferred',
      // The device must check the person, not merely be present: that is
      // what makes one tap count as both factors.
      userVerification: 'required',
    },
  });
  await rememberChallenge({ challenge: options.challenge, kind: 'registration', userId: user.id });
  return options;
}

function splitTransports(value: unknown): ('ble' | 'hybrid' | 'internal' | 'nfc' | 'usb')[] {
  if (typeof value !== 'string' || !value) return [];
  return value
    .split(',')
    .map((part) => part.trim())
    .filter((part): part is 'ble' | 'hybrid' | 'internal' | 'nfc' | 'usb' =>
      ['ble', 'hybrid', 'internal', 'nfc', 'usb'].includes(part),
    );
}

export type RegistrationOutcome =
  | { ok: true; credentialId: string; name: string }
  | { ok: false; reason: 'challenge' | 'refused'; detail?: string };

/** Check what the device sent back, and keep the public half. */
export async function finishRegistration(options: {
  response: RegistrationResponseJSON;
  userId: number | string;
  origin: string;
  name: string;
}): Promise<RegistrationOutcome> {
  const challenge = options.response.response.clientDataJSON
    ? readChallenge(options.response.response.clientDataJSON)
    : null;
  if (!challenge) return { ok: false, reason: 'challenge' };

  const kept = await takeChallenge({ challenge, kind: 'registration' });
  if (!kept.ok) return { ok: false, reason: 'challenge', detail: kept.reason };
  if (kept.userId !== null && String(kept.userId) !== String(options.userId)) {
    return { ok: false, reason: 'challenge', detail: 'that challenge was somebody else’s' };
  }

  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: options.response,
      expectedChallenge: challenge,
      expectedOrigin: allowedOrigins(),
      expectedRPID: relyingPartyId(),
      requireUserVerification: true,
    });
  } catch (error) {
    return {
      ok: false,
      reason: 'refused',
      detail: error instanceof Error ? error.message : undefined,
    };
  }

  if (!verification.verified || !verification.registrationInfo) {
    return { ok: false, reason: 'refused' };
  }

  const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
  const payload = await payloadClient();
  await payload.create({
    collection: 'passkeys',
    data: {
      user: Number(options.userId),
      credentialId: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString('base64url'),
      counter: credential.counter,
      transports: (credential.transports ?? []).join(','),
      backedUp: credentialBackedUp,
      deviceType: credentialDeviceType,
      name: options.name,
    } as never,
    overrideAccess: true,
  });

  return { ok: true, credentialId: credential.id, name: options.name };
}

/** What a device needs in order to sign in. */
export async function authenticationOptions(): Promise<
  Awaited<ReturnType<typeof generateAuthenticationOptions>>
> {
  const options = await generateAuthenticationOptions({
    rpID: relyingPartyId(),
    // No list of credentials: the browser offers what it holds for this
    // domain, which is what makes the phone show the key by itself.
    userVerification: 'required',
  });
  await rememberChallenge({ challenge: options.challenge, kind: 'authentication' });
  return options;
}

export type AuthenticationOutcome =
  | { ok: true; userId: number; passkeyId: number; name: string }
  | { ok: false; reason: 'challenge' | 'unknown-key' | 'refused' | 'counter'; detail?: string };

/** Check a sign-in, and move the device's counter forward. */
export async function finishAuthentication(options: {
  response: AuthenticationResponseJSON;
  origin: string;
}): Promise<AuthenticationOutcome> {
  const challenge = readChallenge(options.response.response.clientDataJSON);
  if (!challenge) return { ok: false, reason: 'challenge' };

  const kept = await takeChallenge({ challenge, kind: 'authentication' });
  if (!kept.ok) return { ok: false, reason: 'challenge', detail: kept.reason };

  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'passkeys',
    where: { credentialId: { equals: options.response.id } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const key = found.docs[0] as unknown as Row | undefined;
  if (!key) return { ok: false, reason: 'unknown-key' };

  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response: options.response,
      expectedChallenge: challenge,
      expectedOrigin: allowedOrigins(),
      expectedRPID: relyingPartyId(),
      requireUserVerification: true,
      credential: {
        id: String(key.credentialId),
        publicKey: new Uint8Array(Buffer.from(String(key.publicKey), 'base64url')),
        counter: Number(key.counter ?? 0),
        transports: splitTransports(key.transports),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    // SimpleWebAuthn says so in words; a counter that goes backwards is the
    // one failure worth naming, because it means a key was copied.
    if (/counter/i.test(message)) return { ok: false, reason: 'counter', detail: message };
    return { ok: false, reason: 'refused', detail: message };
  }

  if (!verification.verified) return { ok: false, reason: 'refused' };

  await payload.update({
    collection: 'passkeys',
    id: key.id as number,
    data: {
      counter: verification.authenticationInfo.newCounter,
      lastUsedAt: new Date().toISOString(),
    },
    overrideAccess: true,
  });

  const user = key.user;
  return {
    ok: true,
    userId: Number(typeof user === 'object' ? (user as { id: number }).id : user),
    passkeyId: Number(key.id),
    name: String(key.name ?? ''),
  };
}

/** The challenge the device echoed back, out of its client data. */
export function readChallenge(clientDataJSON: string): string | null {
  try {
    const data = JSON.parse(Buffer.from(clientDataJSON, 'base64url').toString('utf8')) as {
      challenge?: unknown;
    };
    return typeof data.challenge === 'string' ? data.challenge : null;
  } catch {
    return null;
  }
}

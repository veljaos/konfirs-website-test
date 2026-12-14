import { cookies } from 'next/headers';
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from '@simplewebauthn/server';
import { randomUUID } from 'node:crypto';
import { getFieldsToSign, jwtSign, type Payload } from 'payload';
import { payloadClient } from '@/lib/payload/client';
import { currentViewer } from '@/lib/auth/viewer';
import { track } from '@/lib/events/track';
import { requestContext } from '@/lib/request-context';
import {
  authenticationOptions,
  finishAuthentication,
  finishRegistration,
  passkeysOf,
  registrationOptions,
} from '@/lib/auth/passkeys';

/**
 * Passkeys: four steps, one route.
 *
 * Two of them give a device what it needs to make or use a key, and two
 * check what it sends back. Nothing here trusts the caller: the challenge
 * comes from the server, is used once, and the signature is checked against
 * the public half we already hold.
 *
 * A sign-in with a passkey is complete on its own, because the device was
 * asked to check the person before it signed. The password and the
 * authenticator code are untouched beside it.
 */

const AUTH_COOKIE = 'konfirs-token';
/** A passkey may only be added by somebody who signed in a moment ago. */
const FRESH_MINUTES = 5;

/**
 * A session for somebody who proved who they are with a passkey.
 *
 * Payload mints its token inside `login`, which wants a password, so the
 * two pieces are done here with Payload's own helpers: a session on the
 * user, and a token that carries its id.
 */
async function mintSession(
  payload: Payload,
  user: Record<string, unknown>,
): Promise<string | null> {
  const collectionConfig = payload.collections.users?.config;
  if (!collectionConfig) return null;

  const expiration = collectionConfig.auth.tokenExpiration;
  const sid = randomUUID();
  const now = new Date();
  const sessions = Array.isArray(user.sessions)
    ? (user.sessions as { id: string; expiresAt: string | Date }[]).filter(
        (session) => new Date(session.expiresAt) > now,
      )
    : [];

  await payload.update({
    collection: 'users',
    id: user.id as number,
    data: {
      sessions: [
        ...sessions,
        {
          id: sid,
          createdAt: now.toISOString(),
          expiresAt: new Date(now.getTime() + expiration * 1000).toISOString(),
        },
      ],
    } as never,
    overrideAccess: true,
  });

  const { token } = await jwtSign({
    fieldsToSign: getFieldsToSign({
      collectionConfig,
      email: String(user.email ?? ''),
      sid,
      user: user as never,
    }),
    secret: payload.secret,
    tokenExpiration: expiration,
  });
  return token;
}

function badly(message: string, status = 400): Response {
  return Response.json({ ok: false, error: message }, { status });
}

async function setAuthCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    domain: process.env.COOKIE_DOMAIN || undefined,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => null)) as {
    step?: string;
    response?: unknown;
    name?: unknown;
    passkey?: unknown;
  } | null;
  const origin = new URL(request.url).origin;
  const payload = await payloadClient();

  // ---------------------------------------------------------------- adding
  if (body?.step === 'register-options') {
    const viewer = await currentViewer();
    if (!viewer) return badly('signInFirst', 401);
    const user = (await payload.findByID({
      collection: 'users',
      id: viewer.id as number,
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    })) as unknown as Record<string, unknown>;

    // Adding a way into an account is a thing only its owner may do, and
    // only while they are demonstrably at the keyboard: the newest session
    // on the account has to have started within the last five minutes.
    const sessions = Array.isArray(user.sessions)
      ? (user.sessions as { createdAt?: string }[])
      : [];
    const newest = sessions
      .map((session) => Date.parse(String(session.createdAt ?? '')))
      .filter((at) => Number.isFinite(at))
      .sort((first, second) => second - first)[0];
    if (newest === undefined || Date.now() - newest > FRESH_MINUTES * 60_000) {
      return badly('signInAgain', 403);
    }

    const options = await registrationOptions({
      id: viewer.id,
      email: String(user.email ?? ''),
      name: typeof user.name === 'string' ? user.name : null,
    });
    return Response.json({ ok: true, options });
  }

  if (body?.step === 'register') {
    const viewer = await currentViewer();
    if (!viewer) return badly('signInFirst', 401);
    const name =
      typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'Ovaj uređaj';
    const outcome = await finishRegistration({
      response: body.response as RegistrationResponseJSON,
      userId: viewer.id,
      origin,
      name,
    });
    if (!outcome.ok) return badly(outcome.reason, 400);

    const { site } = await requestContext();
    await track({ kind: 'passkey_added', site, user: { id: viewer.id } }).catch(() => undefined);
    return Response.json({ ok: true, name: outcome.name });
  }

  // -------------------------------------------------------------- signing in
  if (body?.step === 'sign-in-options') {
    const options = await authenticationOptions();
    return Response.json({ ok: true, options });
  }

  if (body?.step === 'sign-in') {
    const outcome = await finishAuthentication({
      response: body.response as AuthenticationResponseJSON,
      origin,
    });
    if (!outcome.ok) return badly(outcome.reason, 401);

    const user = (await payload.findByID({
      collection: 'users',
      id: outcome.userId,
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    })) as unknown as Record<string, unknown>;

    // The session itself is Payload's, minted for this user without a
    // password: the signature has already said who they are, and the device
    // has already checked that it is them. The session row is written on the
    // user exactly as a password sign-in writes it, so signing out, the list
    // of devices and every other session rule go on working.
    const issued = await mintSession(payload, user);
    if (!issued) return badly('refused', 401);
    await setAuthCookie(issued);

    const { site } = await requestContext();
    await track({
      kind: 'login',
      site,
      user: { id: outcome.userId, eventTrackingConsent: Boolean(user.eventTrackingConsent) },
      meta: { method: 'passkey' },
    }).catch(() => undefined);

    return Response.json({ ok: true });
  }

  // --------------------------------------------------------------- removing
  if (body?.step === 'remove') {
    const viewer = await currentViewer();
    if (!viewer) return badly('signInFirst', 401);
    const keys = await passkeysOf(viewer.id);
    const key = keys.find((row) => String(row.id) === String(body.passkey));
    if (!key) return badly('notFound', 404);

    await payload.delete({ collection: 'passkeys', id: key.id as number, overrideAccess: true });
    const { site } = await requestContext();
    await track({ kind: 'passkey_removed', site, user: { id: viewer.id } }).catch(() => undefined);
    return Response.json({ ok: true });
  }

  return badly('unknownStep');
}

export const dynamic = 'force-dynamic';

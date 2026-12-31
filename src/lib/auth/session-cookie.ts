import { cookies } from 'next/headers';
import type { Payload } from 'payload';
import { TRUST_COOKIE } from './device';
import { AUTH_COOKIE } from './session';

/**
 * Writing and clearing the cookies that belong to all five sites.
 *
 * They live here together because a browser only takes a cookie away when it
 * is told the same name, path *and domain* it was written with. Written for
 * `.konfirs.com` and cleared without a domain, it stays, and "Odjavite se"
 * shows a signed-out page to somebody who is still signed in.
 */

const shared = () => ({
  path: '/',
  domain: process.env.COOKIE_DOMAIN || undefined,
});

/** The options a shared cookie is written with. */
export const sharedCookie = () => ({
  ...shared(),
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
});

export async function setAuthCookie(token: string): Promise<void> {
  (await cookies()).set(AUTH_COOKIE, token, { ...sharedCookie(), maxAge: 60 * 60 * 24 * 7 });
}

export async function clearAuthCookie(): Promise<void> {
  (await cookies()).delete({ name: AUTH_COOKIE, ...shared() });
}

export async function clearTrustCookie(): Promise<void> {
  (await cookies()).delete({ name: TRUST_COOKIE, ...shared() });
}

/**
 * End the session on the server as well: a copy of the cookie kept somewhere
 * else is worth nothing once its session is gone.
 */
export async function endSession(payload: Payload, headers: Headers): Promise<void> {
  const { user } = await payload.auth({ headers });
  const sid = (user as { _sid?: string } | null)?._sid;
  if (!user || !sid) return;

  const row = (await payload.findByID({
    collection: 'users',
    id: user.id,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  })) as unknown as { sessions?: { id: string }[] | null };

  await payload.update({
    collection: 'users',
    id: user.id,
    data: { sessions: (row.sessions ?? []).filter((session) => session.id !== sid) } as never,
    overrideAccess: true,
  });
}

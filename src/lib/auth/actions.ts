'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { payloadClient } from '@/lib/payload/client';
import { track } from '@/lib/events/track';
import { requestContext } from '@/lib/request-context';
import { localePath } from '@/lib/i18n/paths';
import { checkLimit, clearFailures, recordFailure } from './attempts';
import {
  TRUST_COOKIE,
  deviceHash,
  deviceLabel,
  mayTrustDevice,
  readTrustToken,
  signTrustToken,
  trustExpiry,
  trustsThisLogin,
} from './device';
import { generateRecoveryCodes, hashRecoveryCode, matchRecoveryCode } from './recovery';
import { retryAt, worthAnEmail, type AuthAction } from './rate-limit';
import {
  AUTH_COOKIE,
  PENDING_COOKIE,
  PENDING_MINUTES,
  pendingExpiry,
  readPending,
  safeNext,
  signPending,
  type PendingLogin,
} from './session';
import {
  changePasswordSchema,
  codeFormSchema,
  forgotSchema,
  recoveryFormSchema,
  registerSchema,
  resetSchema,
  signInSchema,
} from './schemas';
import { generateSecret, verifyTotp } from './totp';
import type { AuthState } from './state';

/**
 * Every step of signing in, in one place.
 *
 * The shape of the whole thing: the password is checked by Payload, which
 * gives back a token; the token waits in a pending cookie while the second
 * factor is asked for; only a correct code — or a recovery code, or a device
 * trusted earlier — moves it into the authentication cookie. Nothing here
 * sets that cookie before the second factor is done.
 *
 * Every refusal says the same thing to the reader whatever went wrong, so
 * that a form cannot be used to find out which addresses have accounts.
 */

const SECRET = (): string => process.env.PAYLOAD_SECRET ?? 'development-secret';

function fail(message: string, extra: Partial<AuthState> = {}): AuthState {
  return { status: 'error', message, ...extra };
}

function fieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): AuthState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? 'form');
    errors[field] ??= issue.message || 'fieldInvalid';
  }
  return { status: 'error', errors, message: 'checkTheForm' };
}

function values(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    // React's own fields travel in the same FormData; they are not ours.
    if (key.startsWith('$ACTION')) continue;
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

/** The address the attempt came from, as far as the proxy in front tells us. */
async function callerIp(): Promise<string | null> {
  const headerList = await headers();
  const forwarded = headerList.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || null;
  return headerList.get('x-real-ip');
}

async function device(): Promise<{ hash: string; label: string | null }> {
  const headerList = await headers();
  const userAgent = headerList.get('user-agent');
  return {
    hash: deviceHash({ userAgent, acceptLanguage: headerList.get('accept-language') }, SECRET()),
    label: deviceLabel(userAgent),
  };
}

/**
 * Refuse, and say when they may try again, when a key has had enough tries.
 * Returns null when the attempt may go ahead.
 */
async function limited(action: AuthAction, account?: string | null): Promise<AuthState | null> {
  const payload = await payloadClient();
  const keys = { ip: await callerIp(), account: account ?? null };
  const decision = await checkLimit(payload, action, keys);
  if (decision.allowed) return null;

  const until = retryAt(decision);
  const minutes = Math.max(1, Math.ceil(decision.retryAfterMs / 60_000));
  if (worthAnEmail(action) && account) await warnAccount(account, until);
  return fail('tooManyTries', { retryMinutes: minutes });
}

async function noted(action: AuthAction, account?: string | null): Promise<void> {
  const payload = await payloadClient();
  await recordFailure(payload, action, { ip: await callerIp(), account: account ?? null });
}

async function forgiven(action: AuthAction, account?: string | null): Promise<void> {
  const payload = await payloadClient();
  await clearFailures(payload, action, { ip: await callerIp(), account: account ?? null });
}

/**
 * Tell the account holder that somebody is trying to get past their second
 * factor. It is their account, and a mail is the only channel we have.
 */
async function warnAccount(email: string, until: Date | null): Promise<void> {
  try {
    const { deliver } = await import('@/lib/email/transport');
    const { lockoutNoticeEmail } = await import('@/lib/email/templates');
    await deliver({ to: email, ...lockoutNoticeEmail({ until }) });
  } catch {
    // A warning that cannot be sent must not stop the refusal it describes.
  }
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

async function setPending(pending: PendingLogin): Promise<void> {
  const store = await cookies();
  store.set(PENDING_COOKIE, signPending(pending, SECRET()), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: PENDING_MINUTES * 60,
  });
}

async function clearPending(): Promise<void> {
  (await cookies()).delete(PENDING_COOKIE);
}

async function currentPending(): Promise<PendingLogin | null> {
  const store = await cookies();
  return readPending(store.get(PENDING_COOKIE)?.value, SECRET());
}

async function userById(id: string): Promise<Record<string, unknown> | null> {
  const payload = await payloadClient();
  try {
    const found = await payload.findByID({
      collection: 'users',
      id,
      depth: 0,
      overrideAccess: true,
      showHiddenFields: true,
    });
    return found as unknown as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Register. The account exists but can do nothing until the e-mail is verified. */
export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const data = parsed.data;

  const blocked = await limited('register', data.email);
  if (blocked) return blocked;

  // Counted whether it succeeds or not: the limit here is against somebody
  // making accounts in bulk, not against somebody getting it wrong.
  await noted('register', data.email);

  const payload = await payloadClient();
  try {
    await payload.create({
      collection: 'users',
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        company: data.company,
        customerType: data.customerType,
        roles: ['member'],
        locale: data.locale && data.locale.length <= 8 ? data.locale : undefined,
        newsletter: data.newsletter,
        newsletterConsentAt: data.newsletter ? new Date().toISOString() : undefined,
      } as never,
      overrideAccess: true,
    });
  } catch {
    // An address that already has an account gets the same answer as one
    // that does not: a registration form must not be a way of asking which
    // addresses are known.
  }

  return { status: 'success', message: 'checkYourEmail' };
}

/**
 * The first factor. On success nothing is signed in yet: the reader goes to
 * the code, or to enrolment if they have never set one up.
 */
export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signInSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { email, password } = parsed.data;
  const next = safeNext(parsed.data.next);

  const blocked = await limited('login', email);
  if (blocked) return blocked;

  const payload = await payloadClient();
  let token: string | undefined;
  let user: Record<string, unknown> | undefined;

  try {
    const result = await payload.login({
      collection: 'users',
      data: { email, password },
      // Staff may sign in only through this flow; the beforeLogin hook on
      // `users` refuses an admin or an editor without this.
      context: { konfirsAuthFlow: true },
      showHiddenFields: true,
      depth: 0,
    });
    token = result.token;
    user = result.user as unknown as Record<string, unknown>;
  } catch {
    await noted('login', email);
    return fail('signInFailed');
  }

  if (!token || !user) {
    await noted('login', email);
    return fail('signInFailed');
  }

  await forgiven('login', email);

  const id = String(user.id);
  const enrolled = typeof user.totpEnrolledAt === 'string' && user.totpEnrolledAt;
  const roles = Array.isArray(user.roles) ? (user.roles as string[]) : [];

  if (enrolled) {
    // A device trusted earlier skips the code, unless the account is staff.
    const store = await cookies();
    const { hash } = await device();
    const trusted = readTrustToken(store.get(TRUST_COOKIE)?.value, SECRET());
    if (mayTrustDevice(roles) && trustsThisLogin(trusted, id, hash)) {
      await finishSignIn(token, user);
      redirect(next);
    }
  }

  await setPending({
    userId: id,
    token,
    stage: enrolled ? 'code' : 'enrol',
    expiresAt: pendingExpiry(),
    next,
  });

  const { locale } = await requestContext();
  redirect(localePath(enrolled ? '/nalog/prijava/kod' : '/nalog/prijava/postavljanje', locale));
}

/** The session itself, and the one event worth recording about it. */
async function finishSignIn(token: string, user: Record<string, unknown>): Promise<void> {
  await setAuthCookie(token);
  await clearPending();
  const { site } = await requestContext();
  await track({
    kind: 'login',
    site,
    user: {
      id: String(user.id),
      eventTrackingConsent: Boolean(user.eventTrackingConsent),
    },
  });
}

/** The second factor: a code from the authenticator. */
export async function verifyCode(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const pending = await currentPending();
  if (!pending || pending.stage !== 'code') return fail('startAgain');

  const parsed = codeFormSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const user = await userById(pending.userId);
  if (!user) return fail('startAgain');
  const email = String(user.email ?? '');

  const blocked = await limited('totp', email);
  if (blocked) return blocked;

  const secret = typeof user.totpSecret === 'string' ? user.totpSecret : '';
  const lastStep = typeof user.totpLastStep === 'number' ? user.totpLastStep : null;
  const result = verifyTotp(secret, parsed.data.code, { lastAcceptedStep: lastStep });

  if (!result.valid) {
    await noted('totp', email);
    const { site } = await requestContext();
    await track({ kind: '2fa_failed', site, user: { id: pending.userId } });
    return fail('codeWrong');
  }

  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: pending.userId,
    data: { totpLastStep: result.step } as never,
    overrideAccess: true,
  });
  await forgiven('totp', email);

  if (parsed.data.trustDevice) await rememberDevice(pending.userId, user);

  await finishSignIn(pending.token, user);
  redirect(safeNext(pending.next));
}

/** The way in when the authenticator is gone. */
export async function useRecoveryCode(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const pending = await currentPending();
  if (!pending || pending.stage !== 'code') return fail('startAgain');

  const parsed = recoveryFormSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const user = await userById(pending.userId);
  if (!user) return fail('startAgain');
  const email = String(user.email ?? '');

  const blocked = await limited('recovery', email);
  if (blocked) return blocked;

  const stored = Array.isArray(user.recoveryCodes)
    ? (user.recoveryCodes as { hash: string; usedAt?: string | null }[])
    : [];
  const match = matchRecoveryCode(parsed.data.code, stored);

  if (!match) {
    await noted('recovery', email);
    return fail('codeWrong');
  }

  const payload = await payloadClient();
  const used = stored.map((entry, index) =>
    index === match.index ? { ...entry, usedAt: new Date().toISOString() } : entry,
  );
  await payload.update({
    collection: 'users',
    id: pending.userId,
    data: { recoveryCodes: used } as never,
    overrideAccess: true,
  });
  await forgiven('recovery', email);

  const { site } = await requestContext();
  await track({ kind: 'recovery_used', site, user: { id: pending.userId } });

  await finishSignIn(pending.token, user);
  // A reader who came in this way has one fewer code and probably a new
  // phone: the account page is where they set the authenticator up again.
  const { locale } = await requestContext();
  redirect(`${localePath('/nalog/bezbednost', locale)}?oporavak=1`);
}

async function rememberDevice(userId: string, user: Record<string, unknown>): Promise<void> {
  const roles = Array.isArray(user.roles) ? (user.roles as string[]) : [];
  if (!mayTrustDevice(roles)) return;

  const { hash, label } = await device();
  const expiresAt = trustExpiry();
  const payload = await payloadClient();

  const existing = Array.isArray(user.trustedDevices)
    ? (user.trustedDevices as { deviceHash: string }[])
    : [];
  const devices = [
    ...existing.filter((entry) => entry.deviceHash !== hash),
    {
      label,
      deviceHash: hash,
      trustedAt: new Date().toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
    },
  ];

  await payload.update({
    collection: 'users',
    id: userId,
    data: { trustedDevices: devices } as never,
    overrideAccess: true,
  });

  const store = await cookies();
  store.set(TRUST_COOKIE, signTrustToken({ userId, device: hash, expiresAt }, SECRET()), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    domain: process.env.COOKIE_DOMAIN || undefined,
    expires: new Date(expiresAt),
  });
}

/**
 * Enrolment. The secret is written to the account unenrolled, so that the
 * page can show it and the next step can check a code against it; the
 * account is not enrolled until a code proves the authenticator has it.
 */
export async function beginEnrolment(): Promise<{ secret: string } | null> {
  const pending = await currentPending();
  if (!pending) return null;

  const user = await userById(pending.userId);
  if (!user) return null;

  // Re-use a secret already written for this half-finished enrolment, so
  // that reloading the page does not invalidate the QR code just scanned.
  const existing = typeof user.totpSecret === 'string' ? user.totpSecret : '';
  if (existing && !user.totpEnrolledAt) return { secret: existing };

  const secret = generateSecret();
  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: pending.userId,
    data: { totpSecret: secret, totpEnrolledAt: null } as never,
    overrideAccess: true,
  });
  return { secret };
}

export async function confirmEnrolment(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const pending = await currentPending();
  if (!pending) return fail('startAgain');

  const parsed = codeFormSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const user = await userById(pending.userId);
  if (!user) return fail('startAgain');
  const email = String(user.email ?? '');

  const blocked = await limited('totp', email);
  if (blocked) return blocked;

  const secret = typeof user.totpSecret === 'string' ? user.totpSecret : '';
  const result = verifyTotp(secret, parsed.data.code, { lastAcceptedStep: null });
  if (!result.valid) {
    await noted('totp', email);
    return fail('codeWrong');
  }

  const codes = generateRecoveryCodes();
  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: pending.userId,
    data: {
      totpEnrolledAt: new Date().toISOString(),
      totpLastStep: result.step,
      recoveryCodes: codes.map((code) => ({ hash: hashRecoveryCode(code) })),
    } as never,
    overrideAccess: true,
  });
  await forgiven('totp', email);

  const { site } = await requestContext();
  await track({ kind: '2fa_enrolled', site, user: { id: pending.userId } });

  if (parsed.data.trustDevice) await rememberDevice(pending.userId, user);
  await finishSignIn(pending.token, user);

  // The reader is signed in, so the pending login has done its job — but the
  // page that is about to re-render would send them away without it, and the
  // codes are on that page. It stays for its last few minutes, saying only
  // that there is nothing left to do. See PendingStage.
  await setPending({ ...pending, stage: 'done' });

  // The codes are shown once, by the page that renders this answer. They are
  // not in the database in the clear and cannot be shown again.
  return { status: 'success', recoveryCodes: codes };
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete(AUTH_COOKIE);
  store.delete(PENDING_COOKIE);
  const { locale } = await requestContext();
  redirect(localePath('/', locale));
}

/** Ask for a reset link. The answer never says whether the address is known. */
export async function requestReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = forgotSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const blocked = await limited('reset', parsed.data.email);
  if (blocked) return blocked;
  await noted('reset', parsed.data.email);

  const payload = await payloadClient();
  try {
    await payload.forgotPassword({
      collection: 'users',
      data: { email: parsed.data.email },
      disableEmail: false,
    });
  } catch {
    // Same answer either way.
  }

  return { status: 'success', message: 'resetSent' };
}

/**
 * Finish a reset. A password alone is not enough: the brief asks for the
 * second factor here too, because a reset link in a mailbox somebody else
 * reads would otherwise be the whole account.
 */
export async function resetPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = resetSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { token, password, secondFactor } = parsed.data;

  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'users',
    // The expiry belongs in the lookup. Payload expires a token the moment it
    // is used, so without this a spent or stale link would reach the second
    // factor and spend a try before Payload refused it.
    where: {
      and: [
        { resetPasswordToken: { equals: token } },
        { resetPasswordExpiration: { greater_than: new Date().toISOString() } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  });
  const user = found.docs[0] as unknown as Record<string, unknown> | undefined;
  if (!user) return fail('resetLinkStale');

  const email = String(user.email ?? '');
  const blocked = await limited('totp', email);
  if (blocked) return blocked;

  if (!(await secondFactorAccepted(user, secondFactor))) {
    await noted('totp', email);
    return fail('codeWrong');
  }

  try {
    await payload.resetPassword({
      collection: 'users',
      data: { token, password },
      // Payload's reset mints a session token and runs `beforeLogin` on the
      // way, which refuses anything our flow did not do. The token it returns
      // is dropped: a reset does not sign anybody in, and the hook keeps
      // `POST /api/users/reset-password` shut, where there is no second factor.
      context: { konfirsAuthFlow: true },
      overrideAccess: true,
    });
  } catch {
    return fail('resetLinkStale');
  }

  await forgiven('totp', email);
  const { site } = await requestContext();
  await track({ kind: 'password_changed', site, user: { id: String(user.id) } });

  return { status: 'success', message: 'passwordChanged' };
}

/** A code from the authenticator, or one unused recovery code. */
async function secondFactorAccepted(
  user: Record<string, unknown>,
  given: string,
): Promise<boolean> {
  const payload = await payloadClient();
  const id = String(user.id);

  if (/^\d{6}$/.test(given.replace(/\s+/g, ''))) {
    const secret = typeof user.totpSecret === 'string' ? user.totpSecret : '';
    const lastStep = typeof user.totpLastStep === 'number' ? user.totpLastStep : null;
    const result = verifyTotp(secret, given, { lastAcceptedStep: lastStep });
    if (!result.valid) return false;
    await payload.update({
      collection: 'users',
      id,
      data: { totpLastStep: result.step } as never,
      overrideAccess: true,
    });
    return true;
  }

  const stored = Array.isArray(user.recoveryCodes)
    ? (user.recoveryCodes as { hash: string; usedAt?: string | null }[])
    : [];
  const match = matchRecoveryCode(given, stored);
  if (!match) return false;

  await payload.update({
    collection: 'users',
    id,
    data: {
      recoveryCodes: stored.map((entry, index) =>
        index === match.index ? { ...entry, usedAt: new Date().toISOString() } : entry,
      ),
    } as never,
    overrideAccess: true,
  });
  return true;
}

export async function changePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { currentViewer } = await import('./viewer');
  const viewer = await currentViewer();
  if (!viewer) return fail('startAgain');

  const parsed = changePasswordSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const blocked = await limited('login', viewer.email);
  if (blocked) return blocked;

  const payload = await payloadClient();
  try {
    await payload.login({
      collection: 'users',
      data: { email: viewer.email, password: parsed.data.current },
      context: { konfirsAuthFlow: true },
      depth: 0,
    });
  } catch {
    await noted('login', viewer.email);
    return fail('currentPasswordWrong');
  }

  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: { password: parsed.data.password } as never,
    overrideAccess: true,
  });
  await forgiven('login', viewer.email);

  const { site } = await requestContext();
  await track({ kind: 'password_changed', site, user: { id: viewer.id } });
  return { status: 'success', message: 'passwordChanged' };
}

/**
 * Everything the account page can do to the second factor. All of it asks
 * for a current code first: an open session is not enough to replace the
 * thing that protects the session.
 */

/** New recovery codes, the old ones dead from this moment. */
export async function regenerateRecoveryCodes(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { currentViewer } = await import('./viewer');
  const viewer = await currentViewer();
  if (!viewer) return fail('startAgain');

  const parsed = codeFormSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const blocked = await limited('totp', viewer.email);
  if (blocked) return blocked;

  const user = await userById(String(viewer.id));
  if (!user) return fail('startAgain');

  const secret = typeof user.totpSecret === 'string' ? user.totpSecret : '';
  const lastStep = typeof user.totpLastStep === 'number' ? user.totpLastStep : null;
  const result = verifyTotp(secret, parsed.data.code, { lastAcceptedStep: lastStep });
  if (!result.valid) {
    await noted('totp', viewer.email);
    return fail('codeWrong');
  }

  const codes = generateRecoveryCodes();
  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: {
      totpLastStep: result.step,
      recoveryCodes: codes.map((code) => ({ hash: hashRecoveryCode(code) })),
    } as never,
    overrideAccess: true,
  });
  await forgiven('totp', viewer.email);

  return { status: 'success', message: 'codesReplaced', recoveryCodes: codes };
}

/**
 * Start again with a new authenticator — a new phone, usually.
 *
 * The live secret is left alone and the new one is written beside it, so
 * that somebody who starts this and never finishes still has the
 * authenticator they had this morning.
 */
export async function startReEnrolment(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { currentViewer } = await import('./viewer');
  const viewer = await currentViewer();
  if (!viewer) return fail('startAgain');

  const parsed = codeFormSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const blocked = await limited('totp', viewer.email);
  if (blocked) return blocked;

  const user = await userById(String(viewer.id));
  if (!user) return fail('startAgain');

  const secret = typeof user.totpSecret === 'string' ? user.totpSecret : '';
  const lastStep = typeof user.totpLastStep === 'number' ? user.totpLastStep : null;
  const result = verifyTotp(secret, parsed.data.code, { lastAcceptedStep: lastStep });
  if (!result.valid) {
    await noted('totp', viewer.email);
    return fail('codeWrong');
  }

  const fresh = generateSecret();
  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: { totpPendingSecret: fresh, totpLastStep: result.step } as never,
    overrideAccess: true,
  });
  await forgiven('totp', viewer.email);

  const { qrFor } = await import('./qr');
  return { status: 'success', enrolment: await qrFor(fresh, viewer.email) };
}

/** Finish a re-enrolment: the new key replaces the old one, codes and all. */
export async function confirmReEnrolment(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { currentViewer } = await import('./viewer');
  const viewer = await currentViewer();
  if (!viewer) return fail('startAgain');

  const parsed = codeFormSchema.safeParse(values(formData));
  if (!parsed.success) return fieldErrors(parsed.error);

  const blocked = await limited('totp', viewer.email);
  if (blocked) return blocked;

  const user = await userById(String(viewer.id));
  const fresh = typeof user?.totpPendingSecret === 'string' ? user.totpPendingSecret : '';
  if (!fresh) return fail('startAgain');

  const result = verifyTotp(fresh, parsed.data.code, { lastAcceptedStep: null });
  if (!result.valid) {
    await noted('totp', viewer.email);
    return fail('codeWrong');
  }

  const codes = generateRecoveryCodes();
  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: {
      totpSecret: fresh,
      totpPendingSecret: null,
      totpEnrolledAt: new Date().toISOString(),
      totpLastStep: result.step,
      recoveryCodes: codes.map((code) => ({ hash: hashRecoveryCode(code) })),
      // A new key means the old device trust is about the old one.
      trustedDevices: [],
    } as never,
    overrideAccess: true,
  });
  await forgiven('totp', viewer.email);

  const store = await cookies();
  store.delete(TRUST_COOKIE);

  const { site } = await requestContext();
  await track({ kind: '2fa_enrolled', site, user: { id: viewer.id } });

  return { status: 'success', recoveryCodes: codes };
}

/**
 * Take the trust off one device, or off all of them when no device is
 * named. It takes no state and hands none back: the page it posts from
 * re-renders with the device gone, which is the whole answer.
 */
export async function revokeDevice(formData: FormData): Promise<void> {
  const { currentViewer } = await import('./viewer');
  const viewer = await currentViewer();
  if (!viewer) return;

  const hash = String(formData.get('deviceHash') ?? '');
  const user = await userById(String(viewer.id));
  if (!user) return;

  const existing = Array.isArray(user.trustedDevices)
    ? (user.trustedDevices as { deviceHash: string }[])
    : [];
  const kept = hash ? existing.filter((entry) => entry.deviceHash !== hash) : [];

  const payload = await payloadClient();
  await payload.update({
    collection: 'users',
    id: String(viewer.id),
    data: { trustedDevices: kept } as never,
    overrideAccess: true,
  });

  // If this is the device being revoked, its cookie goes too.
  const { hash: thisDevice } = await device();
  if (!hash || hash === thisDevice) (await cookies()).delete(TRUST_COOKIE);

  revalidatePath('/nalog/bezbednost');
}

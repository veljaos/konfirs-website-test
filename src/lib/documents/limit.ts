import { createHash, randomUUID } from 'node:crypto';
import type { Payload } from 'payload';
import { isEditor, opensFor } from '@/lib/access';
import type { Viewer } from '@/lib/auth/viewer';

/**
 * How many documents this visitor may still make.
 *
 * Veljko's rule: three in thirty days, and after them the form says how to
 * get more: a subscription, or being a client of Konfirs. The numbers come from the admin, so they can change
 * without a deploy.
 *
 * Who "this visitor" is, is the hard part, and it is worth being honest
 * about rather than pretending otherwise:
 *
 *   The account is the only reliable key, and most people making their
 *   first document do not have one.
 *
 *   The address is weak. A whole office is behind one address, and so is a
 *   mobile network, so counting by it alone locks out the second person in
 *   a building. A VPN gets round it in one click.
 *
 *   The device key is a random value in a cookie. It is cleared by anybody
 *   who wants to clear it, and it is not shared by two people.
 *
 * So all three are counted, and the allowance is spent when ANY of them has
 * spent it. That makes the limit a speed bump for a person being careless
 * and nothing at all for a person being deliberate, which is the most an
 * unauthenticated limit can be. The alternative, requiring an account for
 * the first document, is a decision for Veljko and not one to take here.
 */

/** Both ways to get more, in one breath. */
export const LOCKED_MESSAGE =
  'Besplatne dokumente za ovaj period ste iskoristili. Bez ograničenja ih prave pretplatnici Baze znanja i klijenti Konfirsa.';

/** The cookie that carries the device key. Not `konfirs_uredjaj`: that one says a device is trusted at sign-in. */
export const DEVICE_COOKIE = 'konfirs_dokumenti';

export interface Allowance {
  allowed: boolean;
  /** How many the visitor has already made inside the window. */
  used: number;
  /** How many they may make in all. `null` means no limit. */
  allowance: number | null;
  /** Why it is refused, when it is. */
  reason?: 'spent';
}

export interface Settings {
  freeWithoutAccount: number;
  freeWithAccount: number;
  windowDays: number;
  lockedMessage: string;
  /** The one line at the foot of a generated document, if there is one. */
  footer: { show: boolean; line: string };
}

/** The settings, with the defaults where the global has not been written. */
export async function documentSettings(payload: Payload): Promise<Settings> {
  const row = (await payload
    .findGlobal({ slug: 'documentSettings' as never, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;

  const number = (value: unknown, fallback: number) =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;

  return {
    freeWithoutAccount: number(row?.freeWithoutAccount, 3),
    freeWithAccount: number(row?.freeWithAccount, 0),
    windowDays: Math.max(1, number(row?.windowDays, 30)),
    lockedMessage:
      typeof row?.lockedMessage === 'string' && row.lockedMessage.trim()
        ? row.lockedMessage
        : LOCKED_MESSAGE,
    footer: {
      show: row?.footerShow !== false,
      line:
        typeof row?.footerLine === 'string' && row.footerLine.trim()
          ? row.footerLine.trim()
          : 'Napravljeno na konfirs.com',
    },
  };
}

/** A new device key, for a visitor who arrives without one. */
export function newDeviceKey(): string {
  return randomUUID();
}

/**
 * The address, as a hash.
 *
 * Counting needs to know whether two requests came from the same place, not
 * where that place is, so the row holds a hash and never the address. The
 * salt is the application secret, so the hashes cannot be looked up against
 * a table of every address there is.
 */
export function hashAddress(address: string | null | undefined): string | null {
  const clean = (address ?? '').split(',')[0]?.trim();
  if (!clean) return null;
  return createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET ?? ''}:${clean}`)
    .digest('hex')
    .slice(0, 32);
}

/** The address a request came from, as the proxy reports it. */
export function addressOf(headers: Headers): string | null {
  return (
    headers.get('x-forwarded-for') ??
    headers.get('x-real-ip') ??
    headers.get('cf-connecting-ip') ??
    null
  );
}

export async function allowanceFor(
  payload: Payload,
  options: {
    viewer: Viewer | null;
    deviceKey: string | null;
    ipHash: string | null;
  },
): Promise<Allowance> {
  const settings = await documentSettings(payload);

  // Whoever runs the site reads a form by filling it in.
  if (isEditor(options.viewer)) return { allowed: true, used: 0, allowance: null };

  // A subscription that says so in the catalogue, and every client.
  if (opensFor(options.viewer, 'documents')) {
    return { allowed: true, used: 0, allowance: null };
  }

  const allowance = settings.freeWithoutAccount + (options.viewer ? settings.freeWithAccount : 0);

  const since = new Date(Date.now() - settings.windowDays * 24 * 60 * 60 * 1000).toISOString();
  const keys: Record<string, unknown>[] = [];
  if (options.deviceKey) keys.push({ deviceKey: { equals: options.deviceKey } });
  if (options.ipHash) keys.push({ ipHash: { equals: options.ipHash } });
  if (options.viewer) keys.push({ user: { equals: options.viewer.id } });

  // Nothing identifies this visitor at all, which happens only when the
  // cookie was refused and there is no address. One free document is then
  // one free document per request, which is the honest outcome: the
  // alternative is refusing everybody who blocks cookies.
  if (keys.length === 0) return { allowed: allowance > 0, used: 0, allowance };

  const found = await payload
    .count({
      collection: 'documentUses' as never,
      where: { and: [{ createdAt: { greater_than: since } }, { or: keys }] } as never,
      overrideAccess: true,
    })
    .catch(() => null);

  const used = found?.totalDocs ?? 0;
  return used >= allowance
    ? { allowed: false, used, allowance, reason: 'spent' }
    : { allowed: true, used, allowance };
}

/** One document was made. Nothing the visitor typed is kept. */
export async function recordDocument(
  payload: Payload,
  options: {
    documentId: number | string;
    viewer: Viewer | null;
    deviceKey: string | null;
    ipHash: string | null;
  },
): Promise<void> {
  await payload
    .create({
      collection: 'documentUses' as never,
      data: {
        document: options.documentId,
        user: options.viewer?.id ?? null,
        deviceKey: options.deviceKey,
        ipHash: options.ipHash,
      } as never,
      overrideAccess: true,
    })
    .catch(() => undefined);
}

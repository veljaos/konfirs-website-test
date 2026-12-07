import { createHash } from 'node:crypto';
import type { BasePayload } from 'payload';
import { decide, type AuthAction, type Decision } from './rate-limit';

/**
 * Where the failed attempts are kept, and nothing about the policy, which is
 * in rate-limit.ts.
 *
 * Every attempt is counted under two keys — the address it came from and the
 * account it was aimed at — and a key is a hash, so what is stored cannot be
 * read back into an address or an e-mail. See the `authAttempts` collection.
 */

/** Rows older than this are deleted when the chance below comes up. */
const KEEP_MS = 24 * 60 * 60 * 1000;
/** Roughly one write in twenty also tidies up. */
const SWEEP_CHANCE = 0.05;

export type Scope = 'ip' | 'account';

function secret(): string {
  return process.env.PAYLOAD_SECRET ?? 'development-secret';
}

/**
 * The value stored for one thing being counted. The scope is part of the
 * hash, so an address and an account that happen to read the same cannot
 * collide, and so is the action, so failing at a password does not spend the
 * tries for a recovery code.
 */
export function attemptKey(action: AuthAction, scope: Scope, value: string): string {
  return createHash('sha256')
    .update(secret())
    .update('\u0000')
    .update(action)
    .update('\u0000')
    .update(scope)
    .update('\u0000')
    .update(value.trim().toLowerCase())
    .digest('hex')
    .slice(0, 40);
}

export interface AttemptKeys {
  /** Of the address the attempt came from. Absent when it cannot be read. */
  ip?: string | null;
  /** Of the account it was aimed at. Absent before an account is named. */
  account?: string | null;
}

function keysFor(action: AuthAction, keys: AttemptKeys): string[] {
  const out: string[] = [];
  if (keys.ip) out.push(attemptKey(action, 'ip', keys.ip));
  if (keys.account) out.push(attemptKey(action, 'account', keys.account));
  return out;
}

async function failuresFor(
  payload: BasePayload,
  action: AuthAction,
  key: string,
  since: Date,
): Promise<number[]> {
  const found = await payload.find({
    collection: 'authAttempts',
    where: {
      and: [
        { action: { equals: action } },
        { key: { equals: key } },
        { at: { greater_than: since.toISOString() } },
      ],
    },
    limit: 200,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  return found.docs
    .map((doc) => new Date(String((doc as { at?: unknown }).at ?? '')).getTime())
    .filter((at) => Number.isFinite(at));
}

/**
 * Whether one more try is allowed. The strictest of the keys decides: an
 * address that has been hammering is refused even against an account that
 * has seen nothing, and the other way round.
 */
export async function checkLimit(
  payload: BasePayload,
  action: AuthAction,
  keys: AttemptKeys,
  now = Date.now(),
): Promise<Decision> {
  const hashes = keysFor(action, keys);
  if (!hashes.length) return decide(action, [], now);

  // One day back covers every window and every lock in the policy.
  const since = new Date(now - KEEP_MS);
  const decisions = await Promise.all(
    hashes.map(async (key) => decide(action, await failuresFor(payload, action, key, since), now)),
  );

  // The worst of them: refused if any key is refused, with the longest wait
  // and the fewest tries left.
  return {
    allowed: decisions.every((each) => each.allowed),
    remaining: Math.min(...decisions.map((each) => each.remaining)),
    retryAfterMs: Math.max(...decisions.map((each) => each.retryAfterMs)),
  };
}

/** Record a failure under every key it belongs to. */
export async function recordFailure(
  payload: BasePayload,
  action: AuthAction,
  keys: AttemptKeys,
  now = Date.now(),
): Promise<void> {
  const at = new Date(now).toISOString();
  await Promise.all(
    keysFor(action, keys).map(async (key) =>
      payload.create({
        collection: 'authAttempts',
        data: { action, key, at },
        overrideAccess: true,
      }),
    ),
  );

  if (Math.random() < SWEEP_CHANCE) await sweep(payload, now);
}

/**
 * A success clears what came before it, for the account and for the address:
 * somebody who mistyped their password twice and then got it right has not
 * spent two of their tries.
 */
export async function clearFailures(
  payload: BasePayload,
  action: AuthAction,
  keys: AttemptKeys,
): Promise<void> {
  const hashes = keysFor(action, keys);
  if (!hashes.length) return;

  await payload.delete({
    collection: 'authAttempts',
    where: { and: [{ action: { equals: action } }, { key: { in: hashes } }] },
    overrideAccess: true,
  });
}

/** Throw away what is too old to count. */
export async function sweep(payload: BasePayload, now = Date.now()): Promise<void> {
  await payload.delete({
    collection: 'authAttempts',
    where: { at: { less_than: new Date(now - KEEP_MS).toISOString() } },
    overrideAccess: true,
  });
}

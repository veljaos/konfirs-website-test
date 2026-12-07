/**
 * How often somebody may try.
 *
 * The policy is here, as data and as one pure function, so that it can be
 * read and tested without a database. Where the attempts are kept is a
 * separate question, answered in `attempts.ts`.
 *
 * Two keys are counted for every attempt, never one: the address it came
 * from and the account it was aimed at. Counting only the address lets
 * somebody on a wide network lock out a stranger; counting only the account
 * lets one attacker walk the whole user list at six tries each. A limit is
 * reached when either key reaches it.
 */

export const AUTH_ACTIONS = ['login', 'totp', 'recovery', 'reset', 'register'] as const;

export type AuthAction = (typeof AUTH_ACTIONS)[number];

export interface Limit {
  /** Failed attempts allowed inside the window. */
  max: number;
  windowMs: number;
  /** How long the key is refused once the window is full. */
  lockMs: number;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const AUTH_LIMITS: Record<AuthAction, Limit> = {
  // The password. Payload locks the account itself after eight; this is the
  // address, which Payload does not see.
  login: { max: 10, windowMs: 15 * MINUTE, lockMs: 15 * MINUTE },
  // The second factor. Six tries at a million codes is not a guess.
  totp: { max: 6, windowMs: 10 * MINUTE, lockMs: 15 * MINUTE },
  // A recovery code is fifty bits; five tries an hour makes that unreachable.
  recovery: { max: 5, windowMs: HOUR, lockMs: HOUR },
  // A reset mail is a mail somebody else receives. Five an hour.
  reset: { max: 5, windowMs: HOUR, lockMs: HOUR },
  register: { max: 5, windowMs: HOUR, lockMs: HOUR },
};

export interface Decision {
  allowed: boolean;
  /** Tries left in this window. Zero when it is refused. */
  remaining: number;
  /** How long until the next try is allowed, in milliseconds. */
  retryAfterMs: number;
}

/**
 * Whether one more try is allowed, given when the failed ones happened.
 *
 * `failures` are timestamps in milliseconds, in any order. Successful
 * attempts are not counted and not recorded: somebody who signs in correctly
 * ten times running is not an attack.
 */
export function decide(
  action: AuthAction,
  failures: readonly number[],
  now = Date.now(),
): Decision {
  const limit = AUTH_LIMITS[action];
  const since = now - limit.windowMs;
  const recent = failures.filter((at) => at > since).sort((a, b) => a - b);

  if (recent.length < limit.max) {
    return { allowed: true, remaining: limit.max - recent.length, retryAfterMs: 0 };
  }

  // Locked from the attempt that filled the window, not from the last one, so
  // that trying again while locked does not extend the lock for ever.
  const filledAt = recent[limit.max - 1] as number;
  const until = filledAt + limit.lockMs;
  if (until <= now) {
    return { allowed: true, remaining: 1, retryAfterMs: 0 };
  }

  return { allowed: false, remaining: 0, retryAfterMs: until - now };
}

/** The moment a locked key is free again, for the message that says so. */
export function retryAt(decision: Decision, now = Date.now()): Date | null {
  return decision.allowed ? null : new Date(now + decision.retryAfterMs);
}

/**
 * A lock worth telling the account holder about by email: somebody is trying
 * to get past their second factor or their recovery codes, which is not a
 * forgotten password.
 */
export function worthAnEmail(action: AuthAction): boolean {
  return action === 'totp' || action === 'recovery';
}

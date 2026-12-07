/**
 * No CAPTCHA. Two checks that cost a visitor nothing: a field a person never
 * sees and never fills, and the time between the form arriving and the form
 * coming back. A machine fills everything and answers at once.
 */

export const HONEYPOT_FIELD = 'company_website';
export const STARTED_AT_FIELD = 'form_started_at';

/** Under this many milliseconds, nobody read the form. */
export const MIN_FILL_MS = 1_800;

export interface SpamVerdict {
  looksAutomated: boolean;
  reason?: 'honeypot' | 'too-fast';
}

export function checkForAutomation(values: {
  honeypot?: string | null;
  startedAt?: string | number | null;
  now?: number;
}): SpamVerdict {
  if (values.honeypot && values.honeypot.trim() !== '') {
    return { looksAutomated: true, reason: 'honeypot' };
  }

  const started = Number(values.startedAt);
  if (Number.isFinite(started) && started > 0) {
    const elapsed = (values.now ?? Date.now()) - started;
    if (elapsed >= 0 && elapsed < MIN_FILL_MS) {
      return { looksAutomated: true, reason: 'too-fast' };
    }
  }

  return { looksAutomated: false };
}

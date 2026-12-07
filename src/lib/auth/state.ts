/**
 * What an authentication form hands back.
 *
 * Apart from `actions.ts` for the same reason the lead forms' state is: a
 * `'use server'` file may export none of this.
 */
export interface AuthState {
  status: 'idle' | 'success' | 'error';
  /** Field name to message key under `auth.errors`. */
  errors?: Record<string, string>;
  /** A message key under `auth.errors` when the whole attempt failed. */
  message?: string;
  /** Minutes to wait, when the message is a rate limit. */
  retryMinutes?: number;
  /**
   * The ten recovery codes, in the clear, exactly once: the answer to the
   * form that finished enrolment. They are never read back out of the
   * database, because only their hashes are in it.
   */
  recoveryCodes?: string[];
  /**
   * A new authenticator secret, as a QR and as text, when the answer to a
   * form is "now scan this". Set by the first step of re-enrolment.
   */
  enrolment?: { qr: string; secretText: string };
}

export const emptyAuthState: AuthState = { status: 'idle' };

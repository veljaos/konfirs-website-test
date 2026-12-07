/**
 * What the account forms get back. Its own module because a `'use server'`
 * file may export nothing but async functions.
 */
export interface AccountState {
  status: 'idle' | 'error' | 'success';
  /** A key in the `data` catalogue, under `notices` or `errors`. */
  message?: string;
}

export const emptyAccountState: AccountState = { status: 'idle' };

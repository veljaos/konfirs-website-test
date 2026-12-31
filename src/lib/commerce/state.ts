/**
 * What the order form gets back. It is its own module because a `'use server'`
 * file may export nothing but async functions, and the empty state is an
 * object.
 */
export interface OrderState {
  status: 'idle' | 'error' | 'success';
  /** A key in the `subscription` catalogue, or in `subscription.errors`. */
  message?: string;
  errors?: Record<string, string>;
  /** The pro forma to go and look at, once there is one. */
  number?: string;
  /** When it opens, for a private buyer who did not ask to start at once. */
  opensOn?: string | null;
}

export const emptyOrderState: OrderState = { status: 'idle' };

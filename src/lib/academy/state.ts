/**
 * What the Akademija forms get back.
 *
 * Its own module because a `'use server'` file may export nothing but async
 * functions, and an empty state is an object.
 */
export interface AcademyState {
  status: 'idle' | 'error' | 'success';
  /** A key in the `academy` catalogue. */
  message?: string;
  errors?: Record<string, string>;
  /** Where to go next: a pro forma number, or a lesson slug. */
  number?: string;
  next?: string;
}

export const emptyAcademyState: AcademyState = { status: 'idle' };

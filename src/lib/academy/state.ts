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
  /**
   * What happened to each thing a form was given, where "it worked" is not
   * the whole answer. The bulk seat invitation uses it to name every
   * address it invited, skipped as a duplicate, refused as not an address,
   * and left out for want of a seat.
   */
  data?: {
    invited?: string[];
    duplicates?: string[];
    invalid?: string[];
    overflow?: string[];
  };
}

export const emptyAcademyState: AcademyState = { status: 'idle' };

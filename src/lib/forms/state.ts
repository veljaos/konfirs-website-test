/**
 * The shape a form hands back to the browser.
 *
 * It lives apart from `actions.ts` because that file is marked `'use server'`,
 * and such a file may export nothing but asynchronous functions: an exported
 * object there is refused at build time. The state is also wanted by the form
 * components as their initial value, so it belongs in a module both sides may
 * import freely.
 */
export interface FormState {
  status: 'idle' | 'success' | 'error';
  /** Field name to message key, for the labels in messages/*.json. */
  errors?: Record<string, string>;
  /** A general message key when the whole submission failed. */
  message?: string;
  /** What was sent, handed back when it could not be taken. */
  sent?: Record<string, string[]>;
  /** Set on success, so a confirmation can name what was sent. */
  reference?: string;
}

export const emptyFormState: FormState = { status: 'idle' };

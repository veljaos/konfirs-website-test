import { APIError, type CollectionBeforeLoginHook } from 'payload';

/**
 * Everybody signs in through our own flow, never through Payload's.
 *
 * The second factor is compulsory for every account, and the password-only
 * paths Payload ships — its admin login form, `POST /api/users/login` and the
 * `login` mutation — would hand out a full session for a password alone. They
 * are therefore closed: this hook refuses any login our flow did not make.
 *
 * Our flow marks itself with a context flag. Nothing a browser sends can set
 * that: it is passed by the server action, in process. The admin panel needs
 * no login screen of its own, because it accepts the session our flow sets —
 * it is the same cookie.
 */
export const signInThroughOurFlow: CollectionBeforeLoginHook = ({ context, user }) => {
  if (context?.konfirsAuthFlow === true) return user;

  throw new APIError(
    'Prijavite se na /nalog/prijava. Svaki nalog traži i drugi korak.',
    403,
    undefined,
    true,
  );
};

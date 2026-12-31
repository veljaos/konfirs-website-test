import { APIError } from 'payload';

/**
 * A save that is refused, in words the editor gets to read.
 *
 * A plain `Error` from a hook is hidden by Payload in production: the admin
 * says "Something went wrong" and the sentence that says what to do stays in
 * the server's log.
 */
export const refused = (message: string): APIError => new APIError(message, 400, null, true);

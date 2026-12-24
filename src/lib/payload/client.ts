import config from '@payload-config';
import { getPayload, type Payload } from 'payload';

/**
 * One Payload instance per process, reached through the local API. Nothing on
 * the server talks to the REST layer: a page that renders content asks the
 * database directly, which is one hop instead of three.
 */
export async function payloadClient(): Promise<Payload> {
  // The clock of the job queue starts with the first page, and the health check
  // opens one within seconds of a deploy. Payload on its own starts it when
  // somebody opens the admin, so after a restart no rate was fetched and no
  // scheduled post went out until then. A script has no clock.
  return getPayload({ config, cron: process.env.NEXT_RUNTIME === 'nodejs' });
}

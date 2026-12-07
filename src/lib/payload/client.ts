import config from '@payload-config';
import { getPayload, type Payload } from 'payload';

/**
 * One Payload instance per process, reached through the local API. Nothing on
 * the server talks to the REST layer: a page that renders content asks the
 * database directly, which is one hop instead of three.
 */
export async function payloadClient(): Promise<Payload> {
  return getPayload({ config });
}

import { requestContext } from '@/lib/request-context';
import { pictureVersion, type PictureVersion } from './manifest';

/**
 * Which version of a picture this reader gets: the same choice of language
 * and script the page itself was drawn in. Server only.
 */
export async function requestedVersion(): Promise<PictureVersion> {
  const { locale, script } = await requestContext();
  return pictureVersion(locale, script);
}

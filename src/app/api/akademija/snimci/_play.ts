import { readLink, type LinkVerdict } from '@/lib/academy/video/files';
import { currentViewer } from '@/lib/auth/viewer';

/**
 * A good link in the hands of the person it was made for.
 *
 * The signature alone would let an enrolled learner send the link to a
 * friend, who would then have four hours of the training. So the link names
 * its viewer, and somebody else, or nobody, gets the same 403 as with an
 * expired one. A preview lesson is for everybody and names nobody.
 */
export async function mayPlay(address: string): Promise<LinkVerdict> {
  const verdict = readLink(address);
  if (!verdict.ok || verdict.viewer === 0) return verdict;
  const viewer = await currentViewer();
  return viewer?.id === verdict.viewer ? verdict : { ok: false, reason: 'signature' };
}

import { BunnyStreamProvider } from './bunny';
import { MockVideoProvider } from './mock';
import { videoConfigured, type VideoProvider } from './provider';

export * from './provider';
export { signBunnyToken } from './bunny';

/**
 * The provider in use, or null when no keys are set.
 *
 * Null is not an error: a lesson made of text, drawings and animations needs
 * no video service at all, and most lessons are exactly that. It only means
 * a video block cannot play, which the publish check turns into a refusal to
 * publish rather than a broken page.
 */
export function videoProvider(): VideoProvider | null {
  if (!videoConfigured()) return null;
  const name = (process.env.KONFIRS_VIDEO_PROVIDER ?? 'bunny').trim();
  return name === 'mock' ? new MockVideoProvider() : new BunnyStreamProvider();
}

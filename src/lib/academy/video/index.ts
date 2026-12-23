import { BunnyStreamProvider } from './bunny';
import { FilesVideoProvider } from './files';
import { videoConfigured, videoProviderName, type VideoProvider } from './provider';

export * from './provider';
export { signBunnyToken } from './bunny';

/** The provider in use, or null when it was turned off or has no keys. */
export function videoProvider(): VideoProvider | null {
  if (!videoConfigured()) return null;
  return videoProviderName() === 'bunny' ? new BunnyStreamProvider() : new FilesVideoProvider();
}

import type { PlaybackTicket, UploadTicket, VideoAsset, VideoProvider } from './provider';
import { TICKET_SECONDS } from './provider';

/**
 * A video provider for the tests and the end-to-end run.
 *
 * It answers with a real HLS manifest nobody has to be billed for: the sample
 * stream that ships in the repository under `public/media/akademija`. The
 * point is not to fake a provider but to let the player, the progress
 * counting and the ninety per cent rule be exercised without an account.
 */
export class MockVideoProvider implements VideoProvider {
  readonly name = 'mock';

  createUpload(options: { title: string }): Promise<UploadTicket> {
    return Promise.resolve({
      videoId: `mock-${options.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)}`,
      url: '/api/akademija/video/mock-upload',
      headers: {},
    });
  }

  asset(videoId: string): Promise<VideoAsset | null> {
    return Promise.resolve({
      id: videoId,
      title: videoId,
      durationSeconds: 60,
      thumbnailUrl: null,
      ready: true,
    });
  }

  ticket(options: { videoId: string }): Promise<PlaybackTicket> {
    return Promise.resolve({
      url: `/media/akademija/primer/${options.videoId}.m3u8`,
      posterUrl: null,
      expiresAt: new Date(Date.now() + TICKET_SECONDS * 1000).toISOString(),
      captions: [],
    });
  }

  remove(): Promise<void> {
    return Promise.resolve();
  }
}

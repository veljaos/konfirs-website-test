import { createHash } from 'node:crypto';
import type { PlaybackTicket, UploadTicket, VideoAsset, VideoProvider } from './provider';
import { TICKET_SECONDS } from './provider';

/**
 * Bunny Stream.
 *
 * Three facts about their API shape the code. A video is created first and
 * uploaded to second, which is what makes a resumable upload possible: the
 * admin gets the id and the URL and does the bytes itself. Playback is signed
 * with a SHA-256 of the token key, the video id and an expiry, which is the
 * `token` and `expires` pair below. And the library has its own allow-list of
 * referring hosts, which is set once in their panel and is the reason a
 * leaked URL does not play elsewhere.
 */
export class BunnyStreamProvider implements VideoProvider {
  readonly name = 'bunny';

  private get libraryId(): string {
    const id = process.env.BUNNY_STREAM_LIBRARY_ID ?? '';
    if (!id) throw new Error('BUNNY_STREAM_LIBRARY_ID is not set.');
    return id;
  }

  private get apiKey(): string {
    const key = process.env.BUNNY_STREAM_API_KEY ?? '';
    if (!key) throw new Error('BUNNY_STREAM_API_KEY is not set.');
    return key;
  }

  private get tokenKey(): string {
    const key = process.env.BUNNY_STREAM_TOKEN_KEY ?? '';
    if (!key) throw new Error('BUNNY_STREAM_TOKEN_KEY is not set.');
    return key;
  }

  private get host(): string {
    return process.env.BUNNY_STREAM_CDN_HOST ?? 'vz-konfirs.b-cdn.net';
  }

  private async api<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`https://video.bunnycdn.com/library/${this.libraryId}${path}`, {
      ...init,
      headers: { AccessKey: this.apiKey, accept: 'application/json', ...(init?.headers ?? {}) },
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error(`Bunny Stream answered ${String(response.status)} for ${path}.`);
    }
    return (await response.json()) as T;
  }

  async createUpload(options: { title: string }): Promise<UploadTicket> {
    const created = await this.api<{ guid: string }>('/videos', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: options.title }),
    });
    return {
      videoId: created.guid,
      url: `https://video.bunnycdn.com/library/${this.libraryId}/videos/${created.guid}`,
      headers: { AccessKey: this.apiKey },
    };
  }

  async asset(videoId: string): Promise<VideoAsset | null> {
    try {
      const video = await this.api<{
        guid: string;
        title?: string;
        length?: number;
        status?: number;
        thumbnailFileName?: string;
      }>(`/videos/${encodeURIComponent(videoId)}`);
      return {
        id: video.guid,
        title: video.title ?? null,
        durationSeconds: typeof video.length === 'number' ? video.length : null,
        thumbnailUrl: video.thumbnailFileName
          ? `https://${this.host}/${video.guid}/${video.thumbnailFileName}`
          : null,
        // Bunny's status 4 is "finished". Anything lower is still encoding.
        ready: (video.status ?? 0) >= 4,
      };
    } catch {
      return null;
    }
  }

  ticket(options: { videoId: string; seconds?: number }): Promise<PlaybackTicket> {
    const seconds = options.seconds ?? TICKET_SECONDS;
    const expires = Math.floor(Date.now() / 1000) + seconds;
    const token = signBunnyToken(this.tokenKey, options.videoId, expires);
    const query = `token=${token}&expires=${String(expires)}`;
    return Promise.resolve({
      url: `https://${this.host}/${options.videoId}/playlist.m3u8?${query}`,
      posterUrl: `https://${this.host}/${options.videoId}/thumbnail.jpg?${query}`,
      expiresAt: new Date(expires * 1000).toISOString(),
      captions: [],
    });
  }

  async remove(videoId: string): Promise<void> {
    await this.api(`/videos/${encodeURIComponent(videoId)}`, { method: 'DELETE' });
  }
}

/**
 * Bunny's signature: the SHA-256 of the token key, the video id and the
 * expiry, concatenated in that order. It is its own function so a test can
 * prove the shape without a network.
 */
export function signBunnyToken(tokenKey: string, videoId: string, expires: number): string {
  return createHash('sha256')
    .update(`${tokenKey}${videoId}${String(expires)}`)
    .digest('hex');
}

/**
 * Video, behind an interface.
 *
 * Two providers. `files` keeps the recordings on our own disk, where Caddy
 * serves them: it asks for no account and no contract, and it is what the
 * site starts with. `bunny` is Bunny Stream, for the day there are more
 * viewers than one server's line can carry. Changing over is one setting;
 * docs/RUNBOOK.md says how.
 *
 * With either, a playback URL is signed and expires, and it is issued only
 * to somebody with an enrolment. That is the whole of the access control.
 */

export interface VideoAsset {
  id: string;
  title: string | null;
  durationSeconds: number | null;
  thumbnailUrl: string | null;
  /** Whether the provider has finished encoding it. */
  ready: boolean;
}

export interface PlaybackTicket {
  /** The file or the HLS manifest, signed and with an expiry in it. */
  url: string;
  /** A poster, if the provider gives one that needs no signature. */
  posterUrl: string | null;
  /** When the ticket stops working, so the player can ask for another. */
  expiresAt: string;
  /** Captions the provider holds, by language code. */
  captions: { language: string; url: string }[];
}

export interface UploadTicket {
  /** Where the admin uploads to, resumably. */
  url: string;
  /** Headers the upload has to carry. */
  headers: Record<string, string>;
  /** The id the video will have once it is there. */
  videoId: string;
}

export interface VideoProvider {
  readonly name: string;
  /** A signed, expiring playback URL for one viewer; 0 is a visitor. */
  ticket(options: { videoId: string; viewer?: number; seconds?: number }): Promise<PlaybackTicket>;
  remove(videoId: string): Promise<void>;
}

export type VideoProviderName = 'files' | 'bunny' | 'none';

export function videoProviderName(): VideoProviderName {
  const name = (process.env.KONFIRS_VIDEO_PROVIDER ?? '').trim();
  if (name === 'bunny' || name === 'none') return name;
  return 'files';
}

/** Whether a video can be played at all. Our own disk needs no keys. */
export function videoConfigured(): boolean {
  const name = videoProviderName();
  if (name !== 'bunny') return name === 'files';
  return Boolean(
    process.env.BUNNY_STREAM_LIBRARY_ID &&
    process.env.BUNNY_STREAM_API_KEY &&
    process.env.BUNNY_STREAM_TOKEN_KEY,
  );
}

/** How long a playback ticket lives. Long enough for a lesson, short enough to matter. */
export const TICKET_SECONDS = 4 * 60 * 60;

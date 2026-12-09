/**
 * Video, behind an interface.
 *
 * Video is not served from our server: a single lesson watched by two hundred
 * people would saturate the box the whole platform runs on. Bunny Stream is
 * the provider, chosen because it bills by traffic, has a European network
 * and signs playback URLs; Mux is the one we would move to, so the interface
 * is the part both have and nothing else.
 *
 * A playback URL is signed and expires, and it is issued only to somebody
 * with an enrolment. That is the whole of the access control: the library
 * itself allows only our own hosts, so a link lifted from the page does not
 * play anywhere else either.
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
  /** The HLS manifest, signed and with an expiry in it. */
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
  /** A resumable upload, started from the admin. */
  createUpload(options: { title: string }): Promise<UploadTicket>;
  asset(videoId: string): Promise<VideoAsset | null>;
  /** A signed, expiring playback URL for one viewer. */
  ticket(options: { videoId: string; seconds?: number }): Promise<PlaybackTicket>;
  remove(videoId: string): Promise<void>;
}

/** Whether the keys are set. Nothing about video is shown when they are not. */
export function videoConfigured(): boolean {
  const name = (process.env.KONFIRS_VIDEO_PROVIDER ?? 'bunny').trim();
  if (name === 'none' || name === '') return false;
  if (name === 'mock') return true;
  return Boolean(
    process.env.BUNNY_STREAM_LIBRARY_ID &&
    process.env.BUNNY_STREAM_API_KEY &&
    process.env.BUNNY_STREAM_TOKEN_KEY,
  );
}

/** How long a playback ticket lives. Long enough for a lesson, short enough to matter. */
export const TICKET_SECONDS = 4 * 60 * 60;

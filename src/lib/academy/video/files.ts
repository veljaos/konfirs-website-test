import { createHmac, timingSafeEqual } from 'node:crypto';
import { constants as fsConstants } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { PlaybackTicket, VideoProvider } from './provider';
import { TICKET_SECONDS } from './provider';

/**
 * Video from our own disk.
 *
 * One folder per recording, named by the row in "Snimci lekcija":
 *
 *   original.part   what the browser is still sending, or has just sent
 *   upload.json     the name and size it said it would send
 *   video.mp4       the one file a learner plays
 *   poster.jpg      a frame out of it
 *   sr.vtt, en.vtt  captions; sr-cir.vtt is made from the first
 *
 * The bytes are served by Caddy, straight from the volume and with range
 * requests. The application only answers whether a link is good, which is the
 * same thing it does for a video service that is not ours. A link is signed,
 * runs out after four hours, and works only for the person it was made for.
 */

export const VIDEO_DIR = path.resolve(process.env.KONFIRS_VIDEO_DIR ?? 'data/snimci');

/** Two gigabytes, the most one recording may weigh. */
export const MAX_VIDEO_BYTES = 2 * 1024 ** 3;
/** One piece of an upload. */
export const VIDEO_CHUNK_BYTES = 8 * 1024 ** 2;
/** How much of the disk has to stay free after an upload. */
export const MIN_FREE_SHARE = 0.15;

export const CAPTION_FILES = {
  sr: 'sr.vtt',
  'sr-cir': 'sr-cir.vtt',
  en: 'en.vtt',
} as const;
export type CaptionLanguage = keyof typeof CAPTION_FILES;

export const SNIMCI_PATH = '/api/akademija/snimci';

/** The only names that can ever be asked for. The original is not one. */
const PLAYABLE =
  /^\/api\/akademija\/snimci\/(\d{1,12})\/(video\.mp4|poster\.jpg|(?:sr|sr-cir|en)\.vtt)$/;

export function videoFolder(id: string | number): string {
  const name = String(id);
  if (!/^\d{1,12}$/.test(name)) throw new Error('bad-id');
  return path.join(VIDEO_DIR, name);
}

export async function exists(file: string): Promise<boolean> {
  return fs.access(file, fsConstants.R_OK).then(
    () => true,
    () => false,
  );
}

// ---------------------------------------------------------------------------
// The link
// ---------------------------------------------------------------------------

function signature(id: string, viewer: number, expires: number): string {
  const secret = process.env.PAYLOAD_SECRET ?? '';
  if (!secret) throw new Error('PAYLOAD_SECRET is not set.');
  return createHmac('sha256', `snimci:${secret}`)
    .update(`${id}|${String(viewer)}|${String(expires)}`)
    .digest('hex');
}

/** The query every file of one recording carries. Viewer 0 is "anybody". */
export function signLink(id: string, viewer: number, expires: number): string {
  return `do=${String(expires)}&za=${String(viewer)}&potpis=${signature(id, viewer, expires)}`;
}

export type LinkVerdict =
  | { ok: true; id: string; file: string; viewer: number }
  | { ok: false; reason: 'address' | 'signature' | 'expired' };

/** Whether an address was signed by us, for whom, and whether it still holds. */
export function readLink(address: string, now: number = Date.now()): LinkVerdict {
  let url: URL;
  try {
    url = new URL(address, 'http://snimci.invalid');
  } catch {
    return { ok: false, reason: 'address' };
  }
  const match = PLAYABLE.exec(url.pathname);
  if (!match) return { ok: false, reason: 'address' };
  const [, id = '', file = ''] = match;

  const expires = Number(url.searchParams.get('do'));
  const viewer = Number(url.searchParams.get('za') ?? Number.NaN);
  const given = Buffer.from(url.searchParams.get('potpis') ?? '', 'utf8');
  if (!Number.isSafeInteger(expires) || !Number.isSafeInteger(viewer)) {
    return { ok: false, reason: 'signature' };
  }
  const wanted = Buffer.from(signature(id, viewer, expires), 'utf8');
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return { ok: false, reason: 'signature' };
  }
  if (expires * 1000 <= now) return { ok: false, reason: 'expired' };
  return { ok: true, id, file, viewer };
}

export class FilesVideoProvider implements VideoProvider {
  readonly name = 'files';

  async ticket(options: {
    videoId: string;
    viewer?: number;
    seconds?: number;
  }): Promise<PlaybackTicket> {
    const folder = videoFolder(options.videoId);
    const expires = Math.floor(Date.now() / 1000) + (options.seconds ?? TICKET_SECONDS);
    const query = signLink(options.videoId, options.viewer ?? 0, expires);
    const at = (file: string) => `${SNIMCI_PATH}/${options.videoId}/${file}?${query}`;

    const captions: PlaybackTicket['captions'] = [];
    for (const [language, file] of Object.entries(CAPTION_FILES)) {
      if (await exists(path.join(folder, file))) captions.push({ language, url: at(file) });
    }
    return {
      url: at('video.mp4'),
      posterUrl: (await exists(path.join(folder, 'poster.jpg'))) ? at('poster.jpg') : null,
      expiresAt: new Date(expires * 1000).toISOString(),
      captions,
    };
  }

  async remove(videoId: string): Promise<void> {
    await fs.rm(videoFolder(videoId), { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// The upload
// ---------------------------------------------------------------------------

/** Whether a file of this size still leaves the disk its fifteen per cent. */
export function leavesRoom(size: number, disk: { free: number; total: number }): boolean {
  return disk.total > 0 && (disk.free - size) / disk.total >= MIN_FREE_SHARE;
}

export async function diskSpace(): Promise<{ free: number; total: number }> {
  await fs.mkdir(VIDEO_DIR, { recursive: true });
  const stat = await fs.statfs(VIDEO_DIR);
  return { free: stat.bavail * stat.bsize, total: stat.blocks * stat.bsize };
}

interface Expected {
  name: string;
  size: number;
}

const partOf = (id: string) => path.join(videoFolder(id), 'original.part');
const expectedOf = (id: string) => path.join(videoFolder(id), 'upload.json');

export async function expected(id: string): Promise<(Expected & { received: number }) | null> {
  try {
    const wanted = JSON.parse(await fs.readFile(expectedOf(id), 'utf8')) as Expected;
    const { size } = await fs.stat(partOf(id));
    return { ...wanted, received: size };
  } catch {
    return null;
  }
}

export class UploadRefused extends Error {}

const gigabytes = (bytes: number) => (bytes / 1024 ** 3).toFixed(1).replace('.', ',');

/**
 * Start an upload, or pick up the one that was interrupted.
 *
 * The same file, by name and size, continues from the byte the server
 * already has, tomorrow as well as in five seconds. A different file starts
 * over. The recording learners see now stays until the new one is ready.
 */
export async function beginUpload(id: string, file: Expected): Promise<{ received: number }> {
  if (!/\.(mp4|m4v|mov)$/i.test(file.name)) {
    throw new UploadRefused('Otpremite MP4 datoteku.');
  }
  if (!Number.isSafeInteger(file.size) || file.size <= 0) {
    throw new UploadRefused('Datoteka je prazna.');
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new UploadRefused(
      `Snimak ima ${gigabytes(file.size)} GB, a najviše može 2 GB. Skratite ga ili ga podelite na dve lekcije.`,
    );
  }
  const already = await expected(id);
  const same = already?.name === file.name && already.size === file.size;
  const left = file.size - (same ? already.received : 0);
  const disk = await diskSpace();
  if (!leavesRoom(left, disk)) {
    throw new UploadRefused(
      `Na disku nema dovoljno mesta. Slobodno je ${gigabytes(disk.free)} GB od ${gigabytes(disk.total)} GB, a posle otpremanja mora da ostane bar 15 % slobodno. Obrišite snimke koji se više ne koriste ili povećajte disk.`,
    );
  }
  if (same) return { received: already.received };

  await fs.mkdir(videoFolder(id), { recursive: true });
  await fs.writeFile(partOf(id), '');
  await fs.writeFile(expectedOf(id), JSON.stringify({ name: file.name, size: file.size }));
  return { received: 0 };
}

/**
 * One piece, written where it belongs.
 *
 * It is written at its place rather than added to the end, so a piece sent
 * twice after a dropped connection changes nothing.
 */
export async function writeChunk(
  id: string,
  offset: number,
  bytes: Uint8Array,
): Promise<{ received: number; complete: boolean }> {
  const now = await expected(id);
  if (!now) throw new UploadRefused('Otpremanje nije započeto. Izaberite datoteku ponovo.');
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > now.received) {
    // The browser is ahead of the disk: tell it where the disk is.
    return { received: now.received, complete: false };
  }
  if (offset + bytes.byteLength > now.size) {
    throw new UploadRefused('Datoteka je veća nego što je najavljeno. Izaberite je ponovo.');
  }
  const handle = await fs.open(partOf(id), 'r+');
  try {
    await handle.write(bytes, 0, bytes.byteLength, offset);
  } finally {
    await handle.close();
  }
  const received = Math.max(now.received, offset + bytes.byteLength);
  return { received, complete: received === now.size };
}

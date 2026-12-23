import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Payload } from 'payload';
import { exists, expected, VIDEO_DIR, videoFolder } from './files';

/**
 * One file every browser plays, out of whatever the camera made.
 *
 * 720p H.264 with the index at the front, so it starts before it has all
 * arrived, and one picture for the player to show before that. One recording
 * at a time and at the lowest priority the machine has: a page must never
 * wait because somebody uploaded a lecture.
 */

/** Longer than this without a word from the encoder means it died. */
const SILENCE_MS = 3 * 60_000;

interface Row {
  id: number;
  title?: string | null;
}

export interface Probe {
  seconds: number;
  width: number;
  height: number;
}

function run(
  command: string,
  args: string[],
  onLine?: (line: string) => void,
): Promise<{ code: number; out: string; err: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    if (child.pid) {
      try {
        os.setPriority(child.pid, os.constants.priority.PRIORITY_LOW);
      } catch {
        // A machine that will not lower it still encodes, only less politely.
      }
    }
    let out = '';
    let err = '';
    child.stdout.on('data', (data: Buffer) => {
      const text = data.toString();
      if (onLine) text.split('\n').forEach(onLine);
      else out += text;
    });
    child.stderr.on('data', (data: Buffer) => {
      err = (err + data.toString()).slice(-2000);
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code: code ?? 1, out, err });
    });
  });
}

export async function probe(file: string): Promise<Probe | null> {
  const { code, out } = await run('ffprobe', [
    '-v',
    'error',
    '-protocol_whitelist',
    'file',
    '-select_streams',
    'v:0',
    '-show_entries',
    'stream=width,height:format=duration',
    '-of',
    'json',
    file,
  ]);
  if (code !== 0) return null;
  const read = JSON.parse(out) as {
    streams?: { width?: number; height?: number }[];
    format?: { duration?: string };
  };
  const stream = read.streams?.[0];
  const seconds = Number(read.format?.duration);
  if (!stream?.width || !stream.height || !(seconds > 0)) return null;
  return { seconds, width: stream.width, height: stream.height };
}

/** The two commands, as lists, so a test can read them without running them. */
export function encodeArguments(input: string, output: string): string[] {
  return [
    ...['-hide_banner', '-nostdin', '-y', '-protocol_whitelist', 'file', '-i', input],
    ...['-map', '0:v:0', '-map', '0:a:0?', '-sn', '-dn', '-map_metadata', '-1'],
    // Never enlarged, and both sides even, which H.264 asks for.
    ...['-vf', "scale=-2:'trunc(min(720,ih)/2)*2',fps='min(30,source_fps)'"],
    ...['-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-pix_fmt', 'yuv420p'],
    // A ceiling, so an hour can never take more than about 1,2 GB.
    ...['-maxrate', '2500k', '-bufsize', '5000k'],
    ...['-c:a', 'aac', '-b:a', '128k', '-ac', '2'],
    ...['-movflags', '+faststart', '-threads', '2', '-progress', 'pipe:1', '-f', 'mp4', output],
  ];
}

export async function encodeFile(
  input: string,
  folder: string,
  onProgress: (percent: number) => void,
): Promise<Probe & { bytes: number }> {
  let source: Probe | null;
  try {
    source = await probe(input);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(
        'Na serveru nema programa ffmpeg. Instalirajte ga, pa pokrenite obradu ponovo.',
        {
          cause: error,
        },
      );
    }
    throw error;
  }
  if (!source) throw new Error('Ova datoteka nije snimak koji umemo da pročitamo. Otpremite MP4.');

  const video = path.join(folder, 'video.new.mp4');
  const poster = path.join(folder, 'poster.new.jpg');
  const total = source.seconds;
  const made = await run('ffmpeg', encodeArguments(input, video), (line) => {
    const at = /^out_time_us=(\d+)/.exec(line);
    if (at) onProgress(Math.min(99, Math.round(Number(at[1]) / 1e4 / total)));
  });
  if (made.code !== 0) {
    await fs.rm(video, { force: true });
    throw new Error(`Obrada nije uspela. ${made.err.trim().split('\n').at(-1) ?? ''}`.trim());
  }
  const result = await probe(video);
  if (!result) throw new Error('Obrada nije dala ispravan snimak.');

  await run('ffmpeg', [
    ...['-hide_banner', '-nostdin', '-y', '-ss', String(Math.min(result.seconds / 10, 20))],
    ...['-i', video, '-frames:v', '1', '-q:v', '4', poster],
  ]);
  await fs.rename(video, path.join(folder, 'video.mp4'));
  if (await exists(poster)) await fs.rename(poster, path.join(folder, 'poster.jpg'));
  const { size } = await fs.stat(path.join(folder, 'video.mp4'));
  return { ...result, bytes: size };
}

async function patch(payload: Payload, id: number, data: Record<string, unknown>): Promise<void> {
  await payload.update({
    collection: 'lessonVideos',
    id,
    data,
    depth: 0,
    overrideAccess: true,
  });
}

/** The next one waiting, or null when one is being worked on or none is left. */
async function next(payload: Payload): Promise<Row | null> {
  const working = await payload.find({
    collection: 'lessonVideos',
    where: { state: { equals: 'working' } },
    depth: 0,
    limit: 10,
    overrideAccess: true,
  });
  for (const row of working.docs) {
    if (Date.now() - new Date(row.updatedAt).getTime() < SILENCE_MS) return null;
    // The server was restarted in the middle of it. The original is still
    // there, so it simply starts again.
    await patch(payload, row.id, { state: 'waiting', percent: 0 });
  }
  const waiting = await payload.find({
    collection: 'lessonVideos',
    where: { state: { equals: 'waiting' } },
    sort: 'updatedAt',
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  return waiting.docs[0] ?? null;
}

let busy = false;

/** Works through everything that waits, one after another. */
export async function encodeWaiting(payload: Payload): Promise<{ done: number; failed: number }> {
  const result = { done: 0, failed: 0 };
  if (busy) return result;
  busy = true;
  try {
    for (let row = await next(payload); row; row = await next(payload)) {
      const { id } = row;
      const folder = videoFolder(id);
      const original = path.join(folder, 'original.part');
      await patch(payload, id, { state: 'working', percent: 0, problem: null });
      let told = Date.now();
      try {
        const made = await encodeFile(original, folder, (percent) => {
          if (Date.now() - told < 5000) return;
          told = Date.now();
          void patch(payload, id, { percent }).catch(() => undefined);
        });
        await patch(payload, id, {
          state: 'ready',
          percent: 100,
          durationSeconds: Math.round(made.seconds),
          dimensions: `${String(made.width)} × ${String(made.height)}`,
          bytes: made.bytes,
        });
        // Only now: until the new file is in its place the original is all
        // there is.
        await fs.rm(original, { force: true });
        await fs.rm(path.join(folder, 'upload.json'), { force: true });
        result.done += 1;
      } catch (error) {
        const problem = error instanceof Error ? error.message : String(error);
        payload.logger.error(`Snimak ${String(id)}: ${problem}`);
        await patch(payload, id, { state: 'failed', problem });
        result.failed += 1;
      }
    }
  } finally {
    busy = false;
  }
  return result;
}

/** Puts the work in the queue and starts it, without anybody waiting for it. */
export async function queueEncoding(payload: Payload): Promise<void> {
  await payload.jobs.queue({ task: 'video-encode', queue: 'video', input: {} });
  void payload.jobs
    .run({ queue: 'video', limit: 1, overrideAccess: true })
    .catch((error: unknown) => {
      payload.logger.error({ err: error, msg: 'Snimci: obrada nije pokrenuta' });
    });
}

/** After a restart: carry on with what was waiting or was cut off. */
export async function resumeEncoding(payload: Payload): Promise<void> {
  try {
    if (!(await exists(VIDEO_DIR))) return;
    const left = await payload.count({
      collection: 'lessonVideos',
      where: { state: { in: ['waiting', 'working'] } },
      overrideAccess: true,
    });
    if (left.totalDocs) await queueEncoding(payload);
  } catch {
    // The table is not there before the first migration.
  }
}

/** An upload that arrived whole, handed over. */
export async function uploadArrived(payload: Payload, id: string): Promise<void> {
  const file = await expected(id);
  await patch(payload, Number(id), {
    state: 'waiting',
    percent: 0,
    problem: null,
    original: file?.name ?? null,
  });
  await queueEncoding(payload);
}

import fs from 'node:fs/promises';
import path from 'node:path';
import { currentViewer } from '@/lib/auth/viewer';
import { cyrillicVtt, isVtt } from '@/lib/academy/video/captions';
import { queueEncoding, uploadArrived } from '@/lib/academy/video/encode';
import {
  beginUpload,
  CAPTION_FILES,
  exists,
  expected,
  UploadRefused,
  VIDEO_CHUNK_BYTES,
  videoFolder,
  writeChunk,
} from '@/lib/academy/video/files';
import { payloadClient } from '@/lib/payload/client';

export const dynamic = 'force-dynamic';

const MAX_CAPTION_BYTES = 2 * 1024 ** 2;

const answer = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });

/** The row, for somebody who may edit it. Everybody else learns nothing. */
async function open(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  const viewer = await currentViewer();
  const staff = viewer?.roles.some((role) => role === 'admin' || role === 'editor') ?? false;
  if (!staff || !/^\d{1,12}$/.test(id)) return null;
  const payload = await payloadClient();
  const row = await payload
    .findByID({ collection: 'lessonVideos', id, depth: 0, overrideAccess: true })
    .catch(() => null);
  return row ? { id, row, payload } : null;
}

/** Runs one step and turns a refusal into the sentence the editor reads. */
async function step(work: () => Promise<Response>): Promise<Response> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof UploadRefused) return answer({ message: error.message }, 409);
    throw error;
  }
}

/** Where the recording stands. The admin asks again while it is worked on. */
export async function GET(request: Request): Promise<Response> {
  const found = await open(request);
  if (!found) return answer({ message: 'Snimak nije pronađen.' }, 404);
  const { id, row } = found;
  const folder = videoFolder(id);
  const captions: string[] = [];
  for (const [language, file] of Object.entries(CAPTION_FILES)) {
    if (await exists(path.join(folder, file))) captions.push(language);
  }
  return answer({
    state: row.state,
    percent: row.percent ?? 0,
    problem: row.problem ?? null,
    playable: Boolean(row.durationSeconds),
    captions,
    upload: await expected(id),
  });
}

/** Three things a person asks for: start, try again, take a caption away. */
export async function POST(request: Request): Promise<Response> {
  const found = await open(request);
  if (!found) return answer({ message: 'Snimak nije pronađen.' }, 404);
  const { id, row, payload } = found;
  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    name?: unknown;
    size?: unknown;
    language?: unknown;
  };

  if (body.action === 'begin') {
    if (row.state === 'waiting' || row.state === 'working') {
      return answer(
        { message: 'Prethodna datoteka se još obrađuje. Sačekajte da se završi.' },
        409,
      );
    }
    return step(async () => {
      const started = await beginUpload(id, { name: String(body.name), size: Number(body.size) });
      // Everything had arrived and only the last answer was lost.
      if (started.received === Number(body.size)) await uploadArrived(payload, id);
      return answer({ ...started, chunk: VIDEO_CHUNK_BYTES });
    });
  }
  if (body.action === 'again') {
    const file = await expected(id);
    if (row.state !== 'failed' || !file || file.received !== file.size) {
      return answer({ message: 'Originalna datoteka više nije tu. Otpremite je ponovo.' }, 409);
    }
    await payload.update({
      collection: 'lessonVideos',
      id,
      data: { state: 'waiting', percent: 0, problem: null },
      overrideAccess: true,
    });
    await queueEncoding(payload);
    return answer({ ok: true });
  }
  if (body.action === 'remove-caption' && (body.language === 'sr' || body.language === 'en')) {
    const names =
      body.language === 'sr' ? [CAPTION_FILES.sr, CAPTION_FILES['sr-cir']] : [CAPTION_FILES.en];
    for (const name of names) await fs.rm(path.join(videoFolder(id), name), { force: true });
    return answer({ ok: true });
  }
  return answer({ message: 'Nepoznata radnja.' }, 400);
}

/** One piece of the video, or one caption file whole. */
export async function PUT(request: Request): Promise<Response> {
  const found = await open(request);
  if (!found) return answer({ message: 'Snimak nije pronađen.' }, 404);
  const { id, row, payload } = found;
  const query = new URL(request.url).searchParams;
  const limit = query.has('titl') ? MAX_CAPTION_BYTES : VIDEO_CHUNK_BYTES;
  if (Number(request.headers.get('content-length') ?? 0) > limit) {
    return answer({ message: 'Deo datoteke je prevelik.' }, 413);
  }
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength > limit) return answer({ message: 'Deo datoteke je prevelik.' }, 413);

  const language = query.get('titl');
  if (language) {
    if (language !== 'sr' && language !== 'en') {
      return answer({ message: 'Titl može biti na srpskom ili na engleskom.' }, 400);
    }
    const text = new TextDecoder().decode(bytes);
    if (!isVtt(text)) {
      return answer({ message: 'Ovo nije .vtt titl. Prvi red takve datoteke je reč WEBVTT.' }, 409);
    }
    const folder = videoFolder(id);
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, CAPTION_FILES[language]), text);
    if (language === 'sr') {
      await fs.writeFile(path.join(folder, CAPTION_FILES['sr-cir']), cyrillicVtt(text));
    }
    return answer({ ok: true });
  }

  if (row.state === 'waiting' || row.state === 'working') {
    return answer({ message: 'Datoteka je već stigla i obrađuje se.' }, 409);
  }
  return step(async () => {
    const result = await writeChunk(id, Number(query.get('od')), bytes);
    if (result.complete) await uploadArrived(payload, id);
    return answer(result);
  });
}

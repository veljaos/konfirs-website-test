import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { PROCTOR_DIR } from '@/payload/upload-dirs';
import { mayReview } from '@/lib/academy/proctor/access';
import { relationId } from '@/lib/payload/ids';
import { unseal } from '@/lib/academy/proctor/vault';

/**
 * A recording, played back for whoever decides about the attempt.
 *
 * Three things happen on the way, and all three are the point of the route
 * existing: only an admin and the instructor of that training get here; the file is decrypted in memory and
 * never written back in the clear; and the viewing is written to the log,
 * with who looked and at which attempt. A recording nobody can audit the
 * reading of is a recording that should not have been kept.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('Not found', { status: 404 });

  const { id } = await params;
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'proctorRecordings', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as {
    filename?: unknown;
    stream?: unknown;
    attempt?: unknown;
    encryption?: { iv?: unknown; tag?: unknown } | null;
  } | null;

  const attempt = relationId(row?.attempt);
  const sat = attempt
    ? await payload
        .findByID({ collection: 'testAttempts', id: attempt, depth: 0, overrideAccess: true })
        .catch(() => null)
    : null;
  if (!sat || !(await mayReview(payload, viewer, sat.test))) {
    return new Response('Not found', { status: 404 });
  }

  const filename = typeof row?.filename === 'string' ? row.filename : '';
  const iv = typeof row?.encryption?.iv === 'string' ? row.encryption.iv : '';
  const tag = typeof row?.encryption?.tag === 'string' ? row.encryption.tag : '';
  if (!filename || !iv || !tag) return new Response('Not found', { status: 404 });

  const safe = path.basename(filename);
  const full = path.join(PROCTOR_DIR, safe);
  if (path.dirname(path.resolve(full)) !== path.resolve(PROCTOR_DIR)) {
    return new Response('Not found', { status: 404 });
  }

  let plain: Buffer;
  try {
    plain = unseal({ bytes: await readFile(full), iv, tag });
  } catch {
    return new Response('Not found', { status: 404 });
  }

  // The log, before the bytes go out: an opening that could not be written
  // down does not happen.
  await payload.create({
    collection: 'recordingViews',
    data: { by: viewer.id, attempt: sat.id, stream: String(row?.stream ?? '') },
    overrideAccess: true,
  });

  const face = row?.stream === 'face';
  return new Response(new Uint8Array(plain), {
    headers: {
      'content-type': face ? 'image/jpeg' : 'video/webm',
      'content-length': String(plain.byteLength),
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { academySettings } from '@/lib/academy/settings';
import { seal } from '@/lib/academy/proctor/vault';
import { requestContext } from '@/lib/request-context';

/**
 * One piece of a watched attempt: a camera clip, a screen clip, or the face
 * photo taken before it started.
 *
 * Clips arrive while the attempt is running rather than at the end, because
 * an attempt that ends badly is exactly the one somebody will want to look
 * at. Each is encrypted before it is written, and each is stamped with the
 * day it may be deleted, read from the retention period in the settings: a
 * file with no deletion date would outlive its purpose.
 */

const STREAMS = new Set(['camera', 'screen', 'face']);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return Response.json({ ok: false }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ ok: false }, { status: 400 });

  const attemptId = Number(form.get('attempt'));
  const stream = String(form.get('stream') ?? '');
  const offsetSeconds = Number(form.get('offsetSeconds') ?? 0);
  const file = form.get('file');

  if (!Number.isInteger(attemptId) || !STREAMS.has(stream) || !(file instanceof File)) {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_BYTES)
    return Response.json({ ok: false }, { status: 413 });

  const payload = await payloadClient();
  const attempt = (await payload
    .findByID({ collection: 'testAttempts', id: attemptId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { user?: unknown; status?: string } | null;

  // Only the person sitting the attempt may add to it, and only while it is
  // running: a finished attempt's recording is evidence and does not change.
  if (!attempt || relationId(attempt.user) !== viewer.id) {
    return Response.json({ ok: false }, { status: 404 });
  }
  if (attempt.status !== 'started' && stream !== 'face') {
    return Response.json({ ok: false }, { status: 409 });
  }

  const { locale } = await requestContext();
  const settings = await academySettings(locale);
  if (!settings?.retentionDays) {
    // No retention period means no promise about how long this is kept, and
    // nothing is stored without one.
    return Response.json({ ok: false, reason: 'proctorRetention' }, { status: 409 });
  }

  const sealed = seal(Buffer.from(await file.arrayBuffer()));
  const deleteAfter = new Date(Date.now() + settings.retentionDays * 24 * 60 * 60 * 1000);
  const extension = stream === 'face' ? 'jpg' : 'webm';

  await payload.create({
    collection: 'proctorRecordings',
    data: {
      attempt: attemptId,
      stream: stream as 'camera' | 'screen' | 'face',
      offsetSeconds: Number.isFinite(offsetSeconds) ? Math.max(0, Math.round(offsetSeconds)) : 0,
      deleteAfter: deleteAfter.toISOString(),
      encryption: { algorithm: sealed.algorithm, iv: sealed.iv, tag: sealed.tag },
    },
    file: {
      data: sealed.bytes,
      // The stored bytes are ciphertext, so the name says so: nothing should
      // try to play this file without going through the route that decrypts.
      name: `attempt-${attemptId}-${stream}-${Date.now()}.${extension}.enc`,
      mimetype: 'application/octet-stream',
      size: sealed.bytes.byteLength,
    },
    overrideAccess: true,
  });

  return Response.json({ ok: true });
}

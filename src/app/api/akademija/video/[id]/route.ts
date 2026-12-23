import { lessonAccess, badRequest, notFound } from '../../_access';
import { videoProvider, videoProviderName } from '@/lib/academy/video';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';

export const dynamic = 'force-dynamic';

/**
 * A signed playback URL for one video, for one viewer, for a few hours.
 *
 * Three things have to hold before a ticket is issued: the lesson exists, the
 * person may read it, and the recording is one that lesson actually holds.
 * The third check is the one that matters most: without it, anybody enrolled
 * in any training could ask for a ticket to any video there is.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  if (!/^\d{1,12}$/.test(id)) return badRequest('Bad video');

  const url = new URL(request.url);
  const lessonId = Number(url.searchParams.get('lekcija'));
  if (!Number.isInteger(lessonId) || lessonId < 1) return badRequest('Bad lesson');

  const access = await lessonAccess(lessonId);
  if (!access) return notFound();
  if (!access.allowed) return Response.json({ error: 'not-enrolled' }, { status: 403 });

  const blocks = Array.isArray(access.lesson.body)
    ? (access.lesson.body as Record<string, unknown>[])
    : [];
  const holdsIt = blocks.some(
    (block) => block.blockType === 'lessonVideo' && relationId(block.video) === Number(id),
  );
  if (!holdsIt) return notFound();

  const provider = videoProvider();
  if (!provider) return Response.json({ error: 'video-not-configured' }, { status: 503 });

  const payload = await payloadClient();
  const row = await payload
    .findByID({ collection: 'lessonVideos', id, depth: 0, overrideAccess: true })
    .catch(() => null);
  const videoId = videoProviderName() === 'bunny' ? row?.bunnyId : row?.durationSeconds ? id : null;
  if (!videoId) return Response.json({ error: 'video-not-ready' }, { status: 503 });

  const ticket = await provider.ticket({ videoId, viewer: access.viewer?.id ?? 0 });
  return Response.json(
    { ...ticket, durationSeconds: row?.durationSeconds ?? null },
    { headers: { 'cache-control': 'private, no-store' } },
  );
}

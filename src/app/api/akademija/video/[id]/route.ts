import { lessonAccess, badRequest, notFound } from '../../_access';
import { videoProvider } from '@/lib/academy/video';
import { payloadClient } from '@/lib/payload/client';

export const dynamic = 'force-dynamic';

/**
 * A signed playback URL for one video, for one viewer, for a few hours.
 *
 * Three things have to hold before a ticket is issued: the lesson exists, the
 * person may read it, and the video id is one that lesson actually holds. The
 * third check is the one that matters most: without it, anybody enrolled in
 * any training could ask for a ticket to any video in the library.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id: videoId } = await context.params;
  if (!videoId || videoId.length > 100) return badRequest('Bad video');

  const url = new URL(request.url);
  const lessonId = Number(url.searchParams.get('lekcija'));
  if (!Number.isInteger(lessonId) || lessonId < 1) return badRequest('Bad lesson');

  const access = await lessonAccess(lessonId);
  if (!access) return notFound();
  if (!access.allowed) return notFound();

  const blocks = Array.isArray(access.lesson.body)
    ? (access.lesson.body as Record<string, unknown>[])
    : [];
  const holdsIt = blocks.some(
    (block) => block.blockType === 'lessonVideo' && block.videoId === videoId,
  );
  if (!holdsIt) {
    // The lesson is localized, so the blocks of the locale read above may not
    // be the ones the page rendered. Ask for every locale before refusing.
    const payload = await payloadClient();
    const all = (await payload.findByID({
      collection: 'lessons',
      id: lessonId,
      depth: 0,
      locale: 'all',
      overrideAccess: true,
    })) as unknown as Record<string, unknown>;
    const perLocale = all.body as Record<string, unknown[]> | undefined;
    const anywhere = Object.values(perLocale ?? {}).some((list) =>
      (list as Record<string, unknown>[]).some(
        (block) => block.blockType === 'lessonVideo' && block.videoId === videoId,
      ),
    );
    if (!anywhere) return notFound();
  }

  const provider = videoProvider();
  if (!provider) {
    return Response.json({ error: 'video-not-configured' }, { status: 503 });
  }

  const ticket = await provider.ticket({ videoId });
  return Response.json(ticket, {
    headers: { 'cache-control': 'private, no-store' },
  });
}

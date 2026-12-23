import { APIError, type CollectionBeforeValidateHook } from 'payload';
import { refId } from '@/lib/payload/ids';
import { videoConfigured, videoProviderName } from '@/lib/academy/video/provider';

/**
 * A lesson with a video cannot be published while the video could not play.
 *
 * Most lessons are text, drawings and animations and publish with nothing
 * set anywhere. But a lesson whose recording is missing, still being worked
 * on or failed would go live with a player that cannot play, and the learner
 * would be the one who found out. So the refusal happens here, in the admin,
 * where somebody can act on it.
 */
export const lessonPublishGuard: CollectionBeforeValidateHook = async ({ data, req }) => {
  const row = data as Record<string, unknown> | undefined;
  if (row?._status !== 'published') return data;

  const blocks = Array.isArray(row.body) ? (row.body as Record<string, unknown>[]) : [];
  const videos = blocks.filter((block) => block.blockType === 'lessonVideo');
  if (!videos.length) return data;

  const refuse = (message: string): never => {
    throw new APIError(message, 400, null, true);
  };
  if (!videoConfigured()) {
    refuse(
      'Ova lekcija ima video, a puštanje videa nije podešeno na serveru. Sklonite blok Video ili podesite KONFIRS_VIDEO_PROVIDER, pa objavite.',
    );
  }

  for (const block of videos) {
    if (!block.video) {
      refuse('U bloku Video nije izabran snimak. Izaberite ga ili sklonite blok, pa objavite.');
    }
    const video = await req.payload
      .findByID({
        collection: 'lessonVideos',
        id: refId(block.video),
        depth: 0,
        overrideAccess: true,
        req,
      })
      .catch(() => null);
    // A length is written when a file is ready, and stays while a newer one
    // is being worked on, so a recording that plays keeps playing.
    const plays = videoProviderName() === 'bunny' ? video?.bunnyId : video?.durationSeconds;
    if (!plays) {
      refuse(
        `Snimak „${video?.title ?? ''}” još nije spreman za puštanje. Sačekajte da se obradi, pa objavite.`,
      );
    }
  }
  return data;
};

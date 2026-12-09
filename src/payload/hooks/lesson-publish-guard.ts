import type { CollectionBeforeValidateHook } from 'payload';
import { videoConfigured } from '@/lib/academy/video/provider';

/**
 * A lesson with a video cannot be published while the video service is not
 * configured.
 *
 * Most lessons are text, drawings and animations and publish with nothing set
 * anywhere. But a lesson whose body holds a video block would go live with a
 * player that cannot play, and the learner would be the one who found out. So
 * the refusal happens here, in the admin, where somebody can act on it.
 *
 * The same check refuses a video block with no id in it, which is what an
 * upload that was started and abandoned leaves behind.
 */
export const lessonPublishGuard: CollectionBeforeValidateHook = ({ data }) => {
  const row = data as Record<string, unknown> | undefined;
  if (!row || row._status !== 'published') return data;

  const blocks = Array.isArray(row.body) ? (row.body as Record<string, unknown>[]) : [];
  const videos = blocks.filter((block) => block.blockType === 'lessonVideo');
  if (!videos.length) return data;

  if (!videoConfigured()) {
    throw new Error(
      'This lesson has a video in it and the video service is not configured, so the video could not play. Set the Bunny Stream keys, or take the video block out, then publish.',
    );
  }

  const empty = videos.filter(
    (block) => typeof block.videoId !== 'string' || !block.videoId.trim(),
  );
  if (empty.length) {
    throw new Error(
      'A video block has no video in it. Finish the upload or take the block out, then publish.',
    );
  }

  return data;
};

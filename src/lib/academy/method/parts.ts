import path from 'node:path';
import type { PayloadRequest } from 'payload';
import { CAPTION_FILES, exists, videoFolder } from '@/lib/academy/video/files';
import { videoProviderName } from '@/lib/academy/video/provider';
import { amountsOn, type Amounts } from '@/lib/calculators/amounts';
import { resolveEveryPeriod } from '@/lib/calculators/resolve';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { relationId } from '@/lib/payload/ids';
import { today } from '@/lib/time/day';
import type { CourseParts, VideoFacts } from './gate';

/**
 * What the gate looks at, read from the database.
 *
 * It reads inside the transaction of the save it guards and never through
 * the request itself: a call that names a language would set it there.
 */
type Row = Record<string, unknown>;
type Reader = Pick<PayloadRequest, 'payload' | 'transactionID'>;

const inside = (req: Reader) => ({ transactionID: req.transactionID }) as PayloadRequest;

/** The amounts a text may name today, for the check that they exist. */
export const amountsToday = async (): Promise<Amounts> =>
  amountsOn(await resolveEveryPeriod(DEFAULT_LOCALE), today(), DEFAULT_LOCALE);

export async function videoFacts(req: Reader, lessons: readonly Row[]): Promise<VideoFacts[]> {
  const ids = lessons.flatMap((lesson) =>
    (Array.isArray(lesson.body) ? (lesson.body as Row[]) : []).flatMap((block) => {
      const id = block.blockType === 'lessonVideo' ? relationId(block.video) : null;
      return id === null ? [] : [id];
    }),
  );
  if (!ids.length) return [];
  const found = await req.payload.find({
    collection: 'lessonVideos',
    where: { id: { in: ids } },
    limit: 300,
    depth: 0,
    overrideAccess: true,
    req: inside(req),
  });
  return await Promise.all(
    found.docs.map(async (row) => ({
      id: String(row.id),
      title: row.title,
      minutes: Number(row.durationSeconds ?? 0) / 60,
      // Bunny keeps the captions on its side and shows them in its own
      // player, so only a recording on our disk can be looked at here.
      captions:
        videoProviderName() === 'bunny' ||
        (await exists(path.join(videoFolder(row.id), CAPTION_FILES.sr))),
    })),
  );
}

/** A training with everything that belongs to it, in Serbian. */
export async function courseParts(req: Reader, course: Row): Promise<CourseParts> {
  const id = course.id;
  if (!id) return { course, lessons: [], objectives: [], questions: [], cases: [] };
  const all = async (collection: string, extra: Row = {}) =>
    (
      await req.payload.find({
        collection: collection as never,
        where: { and: [{ course: { equals: id } }, extra] } as never,
        locale: DEFAULT_LOCALE,
        limit: 1000,
        pagination: false,
        depth: 0,
        sort: '_order',
        overrideAccess: true,
        req: inside(req),
      })
    ).docs as unknown as Row[];

  const [lessons, objectives, questions, cases] = [
    await all('lessons', { _status: { equals: 'published' } }),
    await all('objectives'),
    await all('questions'),
    (
      await req.payload.find({
        collection: 'cases',
        where: { course: { equals: id as number } },
        locale: DEFAULT_LOCALE,
        limit: 500,
        depth: 0,
        overrideAccess: true,
        req: inside(req),
      })
    ).docs as unknown as Row[],
  ];
  return {
    course,
    lessons,
    objectives,
    questions,
    cases,
    videos: await videoFacts(req, lessons),
    amounts: await amountsToday(),
  };
}

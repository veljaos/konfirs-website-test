import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Prose } from '@/components/content/prose';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { allowedEmbed } from '@/lib/academy/embeds';
import { LessonNote } from './blocks/note';
import { LessonAnimation } from './blocks/animation';
import { LessonCheck, type CheckOption } from './blocks/check';
import { LessonFlashcards } from './blocks/flashcards';
import { LessonVideo, type Chapter } from './blocks/video';

/**
 * A lesson's body, block by block.
 *
 * The order of the cases is the order of the blocks an editor meets, and that
 * order is not accidental: a lesson here is mostly reading, with drawings and
 * a short animation to carry the thing a paragraph cannot. Video is one case
 * among ten, and a lesson that has none renders no player code at all.
 *
 * `enrolled` gates two blocks and only two: a file somebody may download and
 * the link into a live session. Everything else a reader can see, they can
 * see, because a preview lesson is supposed to be readable.
 */
export async function LessonBody({
  blocks,
  lessonId,
  locale,
  enrolled,
  videoStartAt,
  now,
}: {
  blocks: Record<string, unknown>[];
  lessonId: string;
  locale: Locale;
  enrolled: boolean;
  videoStartAt: number;
  /** The clock, read by the page: a render must not read it itself. */
  now: number;
}) {
  const t = await getTranslations('academy');

  return (
    <div>
      {blocks.map((block, index) => {
        const key = `${String(block.blockType ?? 'block')}-${String(index)}`;

        switch (block.blockType) {
          case 'lessonText':
            return <Prose key={key} content={block.body as never} />;

          case 'lessonNote':
            return (
              <LessonNote
                key={key}
                tone={(block.tone as 'info' | 'warning' | 'example') ?? 'info'}
                title={typeof block.title === 'string' && block.title ? block.title : null}
                body={block.body}
                labels={{
                  info: t('noteInfo'),
                  warning: t('noteWarning'),
                  example: t('noteExample'),
                }}
              />
            );

          case 'lessonImage': {
            const items = Array.isArray(block.items)
              ? (block.items as Record<string, unknown>[])
              : [];
            const grid = block.layout === 'grid' && items.length > 1;
            return (
              <div
                key={key}
                className={grid ? 'my-6 grid gap-4 sm:grid-cols-2' : 'my-6 flex flex-col gap-4'}
              >
                {items.map((item, position) => {
                  const media = item.image as Record<string, unknown> | null;
                  const url = typeof media?.url === 'string' ? media.url : null;
                  if (!url) return null;
                  const alt =
                    (typeof item.alt === 'string' && item.alt) ||
                    (typeof media?.alt === 'string' && media.alt) ||
                    '';
                  return (
                    <figure key={`${url}-${String(position)}`}>
                      <Image
                        src={url}
                        alt={alt}
                        width={Number(media?.width ?? 1200)}
                        height={Number(media?.height ?? 800)}
                        sizes={grid ? '(min-width: 640px) 50vw, 100vw' : '100vw'}
                        className="border-border h-auto w-full rounded-lg border"
                      />
                      {typeof item.caption === 'string' && item.caption ? (
                        <figcaption className="text-small text-ink-body mt-2">
                          {item.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  );
                })}
              </div>
            );
          }

          case 'lessonAnimation': {
            const file = block.file as Record<string, unknown> | null;
            const poster = block.poster as Record<string, unknown> | null;
            // Through the lesson, not through the file alone: a preview
            // lesson is readable, so its animation has to load for a reader
            // who is not enrolled. See the route for why.
            const src =
              typeof file?.id === 'number' || typeof file?.id === 'string'
                ? `/api/akademija/lekcija/${lessonId}/fajl/${String(file.id)}`
                : null;
            if (!src) return null;
            return (
              <LessonAnimation
                key={key}
                source={(block.source as 'lottie' | 'rive' | 'video') ?? 'lottie'}
                src={src}
                poster={typeof poster?.url === 'string' ? poster.url : null}
                alt={String(block.alt ?? '')}
                caption={typeof block.caption === 'string' && block.caption ? block.caption : null}
                loop={block.loop !== false}
                labels={{ replay: t('animationReplay'), play: t('animationPlay') }}
              />
            );
          }

          case 'lessonCheck': {
            const options = Array.isArray(block.options)
              ? (block.options as Record<string, unknown>[]).map((option): CheckOption => ({
                  text: String(option.text ?? ''),
                  correct: option.correct === true,
                  feedback:
                    typeof option.feedback === 'string' && option.feedback ? option.feedback : null,
                }))
              : [];
            if (!options.length) return null;
            return (
              <LessonCheck
                key={key}
                prompt={String(block.prompt ?? '')}
                kind={(block.kind as 'single' | 'multiple') ?? 'single'}
                options={options}
                labels={{
                  check: t('checkCheck'),
                  right: t('checkRight'),
                  wrong: t('checkWrong'),
                  again: t('checkAgain'),
                }}
              />
            );
          }

          case 'lessonFlashcards': {
            const cards = Array.isArray(block.cards)
              ? (block.cards as Record<string, unknown>[]).map((card) => ({
                  front: String(card.front ?? ''),
                  back: String(card.back ?? ''),
                }))
              : [];
            if (!cards.length) return null;
            return (
              <LessonFlashcards
                key={key}
                title={typeof block.title === 'string' && block.title ? block.title : null}
                cards={cards}
                labels={{
                  flip: t('flashcardFlip'),
                  next: t('flashcardNext'),
                  previous: t('flashcardPrevious'),
                  positions: cards.map((_, index) =>
                    t('flashcardOf', { current: index + 1, total: cards.length }),
                  ),
                }}
              />
            );
          }

          case 'lessonFile': {
            const file = block.file as Record<string, unknown> | null;
            const id = file?.id;
            if (!id) return null;
            if (!enrolled) {
              return (
                <Alert key={key} tone="info" className="my-6">
                  <p>{t('enrolledOnly')}</p>
                </Alert>
              );
            }
            return (
              <div key={key} className="border-border my-6 rounded-lg border p-5">
                <p className="text-small text-ink-muted">{t('attachment')}</p>
                <p className="mt-1 font-medium">{String(block.label ?? '')}</p>
                {typeof block.note === 'string' && block.note ? (
                  <p className="text-small text-ink-body mt-1">{block.note}</p>
                ) : null}
                <Button asChild variant="secondary" size="sm" className="mt-3">
                  <a href={`/api/akademija/fajl/${String(id)}?preuzmi=1`}>{t('download')}</a>
                </Button>
              </div>
            );
          }

          case 'lessonEmbed': {
            const url = allowedEmbed(typeof block.url === 'string' ? block.url : null);
            if (!url) return null;
            const ratio =
              block.ratio === '4-3'
                ? 'aspect-4/3'
                : block.ratio === '1-1'
                  ? 'aspect-square'
                  : 'aspect-video';
            return (
              <figure key={key} className="my-6">
                <iframe
                  src={url}
                  title={String(block.title ?? '')}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  className={`border-border w-full rounded-lg border ${ratio}`}
                />
                {typeof block.caption === 'string' && block.caption ? (
                  <figcaption className="text-small text-ink-body mt-2">{block.caption}</figcaption>
                ) : null}
              </figure>
            );
          }

          case 'lessonVideo': {
            const chapters: Chapter[] = Array.isArray(block.chapters)
              ? (block.chapters as Record<string, unknown>[]).map((chapter) => ({
                  at: Number(chapter.at ?? 0),
                  title: String(chapter.title ?? ''),
                }))
              : [];
            return (
              <LessonVideo
                key={key}
                lessonId={lessonId}
                videoId={String(block.videoId ?? '')}
                title={typeof block.title === 'string' && block.title ? block.title : null}
                chapters={chapters}
                transcript={
                  typeof block.transcript === 'string' && block.transcript ? block.transcript : null
                }
                startAt={videoStartAt}
                durationHint={
                  typeof block.durationSeconds === 'number' ? block.durationSeconds : null
                }
                countsForCompletion={block.countsForCompletion !== false}
                labels={{
                  missing: t('videoMissing'),
                  unavailable: t('videoUnavailable'),
                  chapters: t('chapters'),
                  transcript: t('transcript'),
                  rule: t('videoRule'),
                }}
              />
            );
          }

          case 'lessonLiveSession': {
            const session = block.session as Record<string, unknown> | null;
            if (!session) return null;
            const startsAt = String(session.startsAt ?? '');
            const at = new Date(startsAt).getTime();
            // The link appears thirty minutes before the start, and only to
            // somebody who is enrolled.
            const open = enrolled && Number.isFinite(at) && now >= at - 30 * 60 * 1000;
            const link = typeof session.joinLink === 'string' ? session.joinLink : '';
            return (
              <div key={key} className="border-border bg-surface my-6 rounded-lg border p-5">
                <p className="text-small text-ink-muted">{t('liveSession')}</p>
                <p className="mt-1 font-medium">{String(session.title ?? '')}</p>
                <p className="text-small text-ink-body mt-1">{formatDate(startsAt, locale)}</p>
                {typeof block.note === 'string' && block.note ? (
                  <p className="text-ink-body mt-3">{block.note}</p>
                ) : null}
                {open && link ? (
                  <Button asChild className="mt-3">
                    <a href={link} target="_blank" rel="noreferrer noopener">
                      {t('liveJoin')}
                    </a>
                  </Button>
                ) : (
                  <p className="text-small text-ink-body mt-3">
                    {enrolled ? t('liveOpensSoon') : t('liveEnrolledOnly')}
                  </p>
                )}
              </div>
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}

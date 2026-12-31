import { relationId } from '@/lib/payload/ids';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Prose } from '@/components/content/prose';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { allowedEmbed } from '@/lib/academy/embeds';
import { ask, seedFrom, seeded, type PoolQuestion } from '@/lib/academy/exam/draw';
import { shown } from '@/lib/academy/exam/attempt';
import { checkAsQuestion } from '@/lib/academy/exam/pool';
import { practiceKey, practiceOf } from '@/lib/academy/practice';
import { formatDay } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { calendarDay } from '@/lib/time/day';
import { LessonNote, NOTE_TONES, noteTone } from './blocks/note';
import { LessonAnimation } from './blocks/animation';
import { LessonCheck } from './blocks/check';
import { LessonCommit } from './blocks/commit';
import { CaseWork, SolutionText } from './blocks/case-work';
import { LessonFlashcards } from './blocks/flashcards';
import { LessonVideo, type Chapter } from './blocks/video';

/**
 * A lesson's body, block by block.
 *
 * The order of the cases is the order of the blocks an editor meets, and that
 * order is not accidental: a lesson here is mostly reading, with drawings and
 * a short animation to carry the thing a paragraph cannot. Video is one case
 * among twenty, and a lesson that has none renders no player code at all.
 *
 * `enrolled` gates two blocks and only two: a file somebody may download and
 * the link into a live session. Everything else a reader can see, they can
 * see, because a preview lesson is supposed to be readable.
 */
export interface LessonFacts {
  objectiveId: number | null;
  sources: Record<string, unknown>[];
  courseSlug: string;
}

/** A question drawn for the page: its choices mixed, its answers left out. */
export const forPage = (question: PoolQuestion, key: string) =>
  shown(ask(question, seeded(seedFrom(key))), 0);

export async function LessonBody({
  blocks,
  lessonId,
  locale,
  facts,
  enrolled,
  videoStartAt,
  now,
  practice: given,
}: {
  blocks: Record<string, unknown>[];
  lessonId: string;
  locale: Locale;
  facts: LessonFacts;
  enrolled: boolean;
  videoStartAt: number;
  /** The clock, read by the page: a render must not read it itself. */
  now: number;
  /** What the whole lesson asks, when this is the part after an answer. */
  practice?: Map<string, PoolQuestion[]>;
}) {
  const t = await getTranslations('academy');
  // An answer asked for before the explanation holds back what comes after
  // it, so the rest of the lesson is rendered inside that block.
  const stop = blocks.findIndex((block) => block.blockType === 'lessonCommit');
  const upTo = stop < 0 ? blocks : blocks.slice(0, stop);
  const commit = stop < 0 ? null : (blocks[stop] ?? null);
  // Chosen over the whole lesson, as the server does when it is answered: a
  // block behind an answer must not get the questions of the one before it.
  const practice = given ?? (await practiceOf(blocks, facts.objectiveId, locale));
  const videoLabels = {
    missing: t('videoMissing'),
    unavailable: t('videoUnavailable'),
    chapters: t('chapters'),
    transcript: t('transcript'),
    rule: t('videoRule'),
  };
  const link = (lesson: unknown) => {
    const row = lesson && typeof lesson === 'object' ? (lesson as Record<string, unknown>) : null;
    return typeof row?.slug === 'string' && row.slug
      ? {
          href: localePath(`/kursevi/${facts.courseSlug}/${row.slug}`, locale),
          title: String(row.title ?? ''),
        }
      : null;
  };

  return (
    <div>
      {upTo.map((block, index) => {
        const key = `${String(block.blockType ?? 'block')}-${String(index)}`;

        switch (block.blockType) {
          case 'lessonText':
            return <Prose key={key} content={block.body as never} />;

          case 'lessonNote': {
            const tone = noteTone(block.tone);
            return (
              <LessonNote
                key={key}
                tone={tone}
                title={typeof block.title === 'string' && block.title ? block.title : null}
                body={block.body}
                label={t(NOTE_TONES[tone].label)}
              />
            );
          }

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
            const question = checkAsQuestion(block);
            if (!question.options?.length) return null;
            const id = String(block.id ?? index);
            return (
              <LessonCheck
                key={key}
                lessonId={lessonId}
                blockId={id}
                question={forPage(question, practiceKey(id, null))}
              />
            );
          }

          case 'lessonQuestions': {
            const id = String(block.id ?? index);
            const questions = practice.get(id) ?? [];
            if (!questions.length) return null;
            return (
              <section key={key} className="border-border bg-surface my-6 rounded-lg border p-5">
                <h2 className="font-heading text-lg font-medium">
                  {typeof block.title === 'string' && block.title
                    ? block.title
                    : t('practiceTitle')}
                </h2>
                <ol className="divide-border mt-2 divide-y">
                  {questions.map((question) => (
                    <li key={String(question.id)} className="py-5 last:pb-0">
                      <LessonCheck
                        lessonId={lessonId}
                        blockId={id}
                        questionId={question.id ?? null}
                        question={forPage(question, practiceKey(id, question.id))}
                        framed={false}
                      />
                    </li>
                  ))}
                </ol>
              </section>
            );
          }

          case 'lessonCase': {
            const told = block.case as Record<string, unknown> | null;
            if (!told || typeof told !== 'object' || told._status === 'draft') return null;
            const files = (Array.isArray(told.documents) ? told.documents : []).filter(
              (one): one is Record<string, unknown> => Boolean(one) && typeof one === 'object',
            );
            const worked = told.supportLevel === 'worked';
            return (
              <section key={key} className="border-accent bg-surface my-6 rounded-lg border p-5">
                <p className="text-small text-ink-muted">
                  {worked
                    ? t('caseWorked')
                    : told.supportLevel === 'partial'
                      ? t('casePartial')
                      : t('caseIndependent')}
                </p>
                <h2 className="font-heading mt-1 text-lg font-medium">
                  {String(told.title ?? '')}
                </h2>
                <p className="text-small text-ink-body mt-1">{String(told.company ?? '')}</p>
                <p className="mt-3 whitespace-pre-line">{String(told.situation ?? '')}</p>
                {files.length && enrolled ? (
                  <ul className="mt-3 flex flex-col gap-1">
                    {files.map((file) => (
                      <li key={String(file.id)}>
                        <a
                          href={`/api/akademija/fajl/${String(file.id)}`}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-accent-text underline underline-offset-4"
                        >
                          {String(file.title ?? file.filename ?? '')}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {told.supportLevel === 'partial' && told.startOfReasoning ? (
                  <div className="bg-surface-sunken mt-4 rounded-[var(--radius-sm)] p-4">
                    <p className="font-medium">{t('caseStart')}</p>
                    <p className="mt-1 whitespace-pre-line">{String(told.startOfReasoning)}</p>
                  </div>
                ) : null}
                {worked ? (
                  <div className="mt-5">
                    <SolutionText
                      solution={{
                        solution: String(told.solution ?? ''),
                        reasoning: String(told.reasoning ?? ''),
                        misleadingDetail:
                          typeof told.misleadingDetail === 'string' && told.misleadingDetail
                            ? told.misleadingDetail
                            : null,
                      }}
                    />
                  </div>
                ) : (
                  <CaseWork lessonId={lessonId} blockId={String(block.id ?? index)} />
                )}
              </section>
            );
          }

          case 'lessonSteps': {
            const steps = Array.isArray(block.steps)
              ? (block.steps as Record<string, unknown>[])
              : [];
            const video = relationId(block.video);
            const timed = steps.filter((step) => typeof step.at === 'number');
            return (
              <section key={key} className="my-6">
                {typeof block.title === 'string' && block.title ? (
                  <h2 className="font-heading text-xl">{block.title}</h2>
                ) : null}
                {video ? (
                  <LessonVideo
                    lessonId={lessonId}
                    videoId={String(video)}
                    title={null}
                    chapters={timed.map((step) => ({
                      at: Number(step.at),
                      title: String(step.title ?? ''),
                    }))}
                    transcript={null}
                    startAt={0}
                    countsForCompletion={false}
                    labels={videoLabels}
                  />
                ) : null}
                <ol className="mt-4 flex flex-col gap-4">
                  {steps.map((step, position) => {
                    const image = step.image as Record<string, unknown> | null;
                    return (
                      <li
                        key={position}
                        className="border-border bg-surface rounded-lg border p-4 sm:p-5"
                      >
                        <p className="flex gap-3 font-medium">
                          <span className="text-accent-text tabular-nums">{position + 1}.</span>
                          <span>{String(step.title ?? '')}</span>
                        </p>
                        {step.body ? (
                          <p className="text-ink-body mt-2 whitespace-pre-line">
                            {String(step.body)}
                          </p>
                        ) : null}
                        {typeof image?.url === 'string' ? (
                          <Image
                            src={image.url}
                            alt={String(image.alt ?? '')}
                            width={Number(image.width ?? 1200)}
                            height={Number(image.height ?? 800)}
                            sizes="(min-width: 1024px) 46rem, 100vw"
                            className="border-border mt-3 h-auto w-full rounded-lg border"
                          />
                        ) : null}
                        {step.onFail ? (
                          <details className="mt-3">
                            <summary className="cursor-pointer font-medium">
                              {t('stepOnFail')}
                            </summary>
                            <p className="text-ink-body mt-2 whitespace-pre-line">
                              {String(step.onFail)}
                            </p>
                          </details>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          }

          case 'lessonBranch': {
            const branches = Array.isArray(block.branches)
              ? (block.branches as Record<string, unknown>[])
              : [];
            return (
              <section key={key} className="border-border bg-surface my-6 rounded-lg border p-5">
                <h2 className="font-heading text-lg font-medium">{String(block.prompt ?? '')}</h2>
                <div className="mt-3 flex flex-col gap-2">
                  {branches.map((branch, position) => {
                    const more = link(branch.lesson);
                    return (
                      // One name, so the browser keeps one of them open.
                      <details
                        key={position}
                        name={`izbor-${String(block.id ?? index)}`}
                        className="border-border-control rounded-[var(--radius-sm)] border"
                      >
                        <summary className="min-h-11 cursor-pointer px-4 py-3 font-medium">
                          {String(branch.label ?? '')}
                        </summary>
                        <div className="px-4 pb-4">
                          <Prose content={branch.body as never} anchors={false} />
                          {more ? (
                            <p className="mt-3">
                              <a
                                href={more.href}
                                className="text-accent-text underline underline-offset-4"
                              >
                                {more.title}
                              </a>
                            </p>
                          ) : null}
                        </div>
                      </details>
                    );
                  })}
                </div>
              </section>
            );
          }

          case 'lessonCompare': {
            const rows = Array.isArray(block.rows) ? (block.rows as Record<string, unknown>[]) : [];
            const from = formatDay(calendarDay(String(block.from ?? '')) ?? '', locale);
            return (
              <section key={key} className="my-6">
                {typeof block.title === 'string' && block.title ? (
                  <h2 className="font-heading text-xl">{block.title}</h2>
                ) : null}
                <div className="mt-4 flex flex-col gap-4">
                  {rows.map((row, position) => (
                    <div key={position} className="border-border bg-surface rounded-lg border p-4">
                      <h3 className="font-medium">{String(row.title ?? '')}</h3>
                      <dl className="mt-3 grid gap-4 sm:grid-cols-2">
                        <div className="bg-surface-sunken rounded-[var(--radius-sm)] p-3">
                          <dt className="text-small text-ink-muted">{t('ruleUntil', { from })}</dt>
                          <dd className="mt-1 whitespace-pre-line">{String(row.before ?? '')}</dd>
                        </div>
                        <div className="border-accent bg-accent-soft rounded-[var(--radius-sm)] border p-3">
                          <dt className="text-small text-ink-body">{t('ruleFrom', { from })}</dt>
                          <dd className="mt-1 whitespace-pre-line">{String(row.now ?? '')}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          case 'lessonDocument': {
            const file = block.file as Record<string, unknown> | null;
            if (!file?.id) return null;
            const src = `/api/akademija/lekcija/${lessonId}/fajl/${String(file.id)}`;
            const picture = String(file.mimeType ?? '').startsWith('image/');
            return (
              <figure key={key} className="border-border bg-surface my-6 rounded-lg border p-4">
                <figcaption className="font-medium">{String(block.title ?? '')}</figcaption>
                {picture ? (
                  // The file is behind the lesson's own access check, which
                  // the image optimiser cannot pass.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={src}
                    alt={String(block.alt ?? '')}
                    loading="lazy"
                    className="border-border mt-3 h-auto w-full border"
                  />
                ) : null}
                <p className="mt-3">
                  <a
                    href={src}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-accent-text underline underline-offset-4"
                  >
                    {t('openDocument')}
                  </a>
                </p>
                {picture ? null : (
                  <details className="mt-2">
                    <summary className="cursor-pointer">{t('documentAsText')}</summary>
                    <p className="text-ink-body mt-2 whitespace-pre-line">
                      {String(block.alt ?? '')}
                    </p>
                  </details>
                )}
              </figure>
            );
          }

          case 'lessonChecklist': {
            const items = Array.isArray(block.items)
              ? (block.items as Record<string, unknown>[])
              : [];
            const file = block.download as Record<string, unknown> | null;
            return (
              <section key={key} className="border-accent bg-surface my-6 rounded-lg border p-5">
                <h2 className="font-heading text-lg font-medium">{String(block.title ?? '')}</h2>
                <ul className="mt-3 flex flex-col gap-1">
                  {items.map((item, position) => {
                    const more = link(item.lesson);
                    return (
                      <li key={position} className="flex flex-wrap items-start gap-x-3">
                        <label className="flex min-h-11 flex-1 cursor-pointer items-start gap-3 py-2">
                          <input type="checkbox" className="accent-accent mt-1 size-5 shrink-0" />
                          <span>{String(item.text ?? '')}</span>
                        </label>
                        {more ? (
                          <a
                            href={more.href}
                            className="text-small text-accent-text py-2.5 underline underline-offset-4"
                          >
                            {more.title}
                          </a>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {file?.id && enrolled ? (
                  <Button asChild variant="secondary" size="sm" className="mt-4">
                    <a href={`/api/akademija/fajl/${String(file.id)}?preuzmi=1`}>
                      {t('checklistDownload')}
                    </a>
                  </Button>
                ) : null}
              </section>
            );
          }

          case 'lessonLaw': {
            const own = Array.isArray(block.sources)
              ? (block.sources as Record<string, unknown>[])
              : [];
            const sources = (own.length ? own : facts.sources).filter(
              (one) => one && typeof one === 'object',
            );
            if (!sources.length) return null;
            return (
              <section key={key} className="border-border bg-surface my-6 rounded-lg border p-5">
                <h2 className="font-heading text-lg font-medium">{t('lawSources')}</h2>
                <ul className="mt-3 flex flex-col gap-3">
                  {sources.map((one) => (
                    <LawSource key={String(one.id)} source={one} locale={locale} />
                  ))}
                </ul>
              </section>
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
              <div key={key}>
                <LessonVideo
                  lessonId={lessonId}
                  videoId={String(relationId(block.video) ?? '')}
                  title={typeof block.title === 'string' && block.title ? block.title : null}
                  chapters={chapters}
                  transcript={
                    typeof block.transcript === 'string' && block.transcript
                      ? block.transcript
                      : null
                  }
                  startAt={videoStartAt}
                  countsForCompletion={block.countsForCompletion !== false}
                  labels={videoLabels}
                />
                {block.saysAmounts === true ? (
                  <p className="text-small text-ink-body mt-2">{t('amountsChange')}</p>
                ) : null}
              </div>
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
      {commit ? (
        <LessonCommit
          lessonId={lessonId}
          blockId={String(commit.id ?? stop)}
          question={commitQuestion(commit)}
        >
          <LessonBody
            blocks={blocks.slice(stop + 1)}
            lessonId={lessonId}
            locale={locale}
            facts={facts}
            enrolled={enrolled}
            videoStartAt={videoStartAt}
            now={now}
            practice={practice}
          />
        </LessonCommit>
      ) : null}
    </div>
  );
}

/** Asked in the order it was written: there is no right answer to hide. */
function commitQuestion(block: Record<string, unknown>) {
  const options = Array.isArray(block.options) ? (block.options as Record<string, unknown>[]) : [];
  return {
    position: 0,
    type: options.length ? ('single' as const) : ('free' as const),
    prompt: String(block.prompt ?? ''),
    points: 0,
    options: options.map((one) => String(one.text ?? '')),
    items: [],
    situation: null,
    document: null,
  };
}

/** One act: what it is called, where it is published, since when it applies. */
export async function LawSource({
  source,
  locale,
}: {
  source: Record<string, unknown>;
  locale: Locale;
}) {
  const t = await getTranslations('academy');
  const from = calendarDay(String(source.effectiveFrom ?? ''));
  const facts = [
    source.gazette ? t('lawGazette', { numbers: String(source.gazette) }) : '',
    source.article ? t('lawArticle', { article: String(source.article) }) : '',
    from ? t('lawFrom', { date: formatDay(from, locale) }) : '',
  ].filter(Boolean);
  const title = String(source.title ?? '');
  return (
    <li>
      {typeof source.url === 'string' && source.url ? (
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer noopener"
          className="text-accent-text font-medium underline underline-offset-4"
        >
          {title}
        </a>
      ) : (
        <span className="font-medium">{title}</span>
      )}
      {facts.length ? (
        <span className="text-small text-ink-body mt-1 block">{facts.join(' · ')}</span>
      ) : null}
    </li>
  );
}

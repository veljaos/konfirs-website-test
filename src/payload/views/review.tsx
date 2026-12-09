import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { PROCTOR_LABELS } from '@/lib/academy/model';
import Link from 'next/link';
import { ReviewActions } from './review-actions';

/**
 * The queue of watched attempts, and one attempt's timeline.
 *
 * Reading this page is the whole point of level 1 proctoring: the software
 * collected what happened and stopped there, and a person decides. So the
 * page is built for deciding. Each flag says what it was and how long it
 * lasted, and sits next to the clip that covers that moment, already wound
 * to the second.
 *
 * Nothing here is automatic and nothing is a verdict until the buttons at the
 * bottom are pressed.
 */

interface Row {
  id: number;
  status: string;
  score?: number | null;
  passed?: boolean | null;
  startedAt?: string | null;
  submittedAt?: string | null;
  user?: unknown;
  test?: unknown;
  events?:
    | {
        at?: number | null;
        flag?: string | null;
        seconds?: number | null;
        detail?: string | null;
      }[]
    | null;
  proctoring?: {
    level?: string | null;
    consentText?: string | null;
    userAgent?: string | null;
    screens?: number | null;
    displaySurface?: string | null;
    sebVerified?: boolean | null;
  } | null;
}

export default async function Review({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;
  const resolved = await searchParams;
  const chosen = Number(Array.isArray(resolved?.attempt) ? resolved.attempt[0] : resolved?.attempt);

  const frame = (children: React.ReactNode) => (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>{children}</Gutter>
    </DefaultTemplate>
  );

  if (!isAdmin(user)) {
    return frame(
      <>
        <h1>Watched tests</h1>
        <p>
          This page shows a learner&rsquo;s camera and screen, so it is for administrators only.
        </p>
      </>,
    );
  }

  if (Number.isInteger(chosen)) {
    const attempt = (await req.payload
      .findByID({ collection: 'testAttempts', id: chosen, depth: 1, overrideAccess: true })
      .catch(() => null)) as Row | null;
    if (!attempt) return frame(<h1>That attempt is gone.</h1>);

    const clips = await req.payload.find({
      collection: 'proctorRecordings',
      where: { attempt: { equals: chosen } },
      sort: 'offsetSeconds',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    });

    return frame(
      <Attempt
        attempt={attempt}
        clips={
          clips.docs as unknown as { id: number; stream: string; offsetSeconds?: number | null }[]
        }
      />,
    );
  }

  const queue = await req.payload.find({
    collection: 'testAttempts',
    where: { status: { equals: 'review' } },
    sort: '-submittedAt',
    limit: 100,
    depth: 1,
    overrideAccess: true,
  });

  const decided = await req.payload.find({
    collection: 'testAttempts',
    where: { status: { in: ['accepted', 'annulled'] } },
    sort: '-submittedAt',
    limit: 20,
    depth: 1,
    overrideAccess: true,
  });

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Watched tests to review</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        An attempt is here because something was noted while it was being sat. Nothing has been
        failed: the score stands until you decide.
      </p>

      <Queue rows={queue.docs as unknown as Row[]} empty="Nothing is waiting." />

      <h2 style={{ marginTop: '2.5rem' }}>Decided recently</h2>
      <Queue
        rows={decided.docs as unknown as Row[]}
        empty="Nothing has been decided yet."
        decided
      />
    </div>,
  );
}

function name(value: unknown, fallback: string): string {
  if (value && typeof value === 'object') {
    const row = value as { name?: unknown; title?: unknown; email?: unknown };
    return String(row.name ?? row.title ?? row.email ?? fallback);
  }
  return fallback;
}

function Queue({ rows, empty, decided }: { rows: Row[]; empty: string; decided?: boolean }) {
  if (!rows.length) return <p>{empty}</p>;
  return (
    <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ textAlign: 'left' }}>
          <th style={{ padding: '0.5rem 0' }}>Learner</th>
          <th style={{ padding: '0.5rem 0' }}>Test</th>
          <th style={{ padding: '0.5rem 0' }}>Score</th>
          <th style={{ padding: '0.5rem 0' }}>Noted</th>
          {decided ? <th style={{ padding: '0.5rem 0' }}>Decision</th> : null}
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
            <td style={{ padding: '0.5rem 0' }}>{name(row.user, `#${row.id}`)}</td>
            <td style={{ padding: '0.5rem 0' }}>{name(row.test, 'test')}</td>
            <td style={{ padding: '0.5rem 0' }}>{row.score ?? 0}%</td>
            <td style={{ padding: '0.5rem 0' }}>{(row.events ?? []).length}</td>
            {decided ? <td style={{ padding: '0.5rem 0' }}>{row.status}</td> : null}
            <td style={{ padding: '0.5rem 0' }}>
              <Link href={`/admin/pregled?attempt=${row.id}`}>Open</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Attempt({
  attempt,
  clips,
}: {
  attempt: Row;
  clips: { id: number; stream: string; offsetSeconds?: number | null }[];
}) {
  const startedAt = attempt.startedAt ? Date.parse(attempt.startedAt) : Number.NaN;
  const face = clips.find((clip) => clip.stream === 'face');

  /** The clip that covers a moment, and how far into it that moment is. */
  const clipFor = (stream: 'camera' | 'screen', offsetSeconds: number) => {
    const candidates = clips.filter((clip) => clip.stream === stream);
    let best: { id: number; offsetSeconds?: number | null } | null = null;
    for (const clip of candidates) {
      if ((clip.offsetSeconds ?? 0) <= offsetSeconds) best = clip;
    }
    if (!best) return null;
    return {
      id: best.id,
      into: Math.max(0, Math.round(offsetSeconds - (best.offsetSeconds ?? 0))),
    };
  };

  const events = (attempt.events ?? []).filter((event) => event.flag);

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <p style={{ marginBottom: '0.25rem' }}>
        <Link href="/admin/pregled">Back to the queue</Link>
      </p>
      <h1 style={{ marginBottom: '0.25rem' }}>
        {name(attempt.user, `Attempt ${attempt.id}`)} &mdash; {name(attempt.test, 'test')}
      </h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        Score {attempt.score ?? 0}%, {attempt.passed ? 'above' : 'below'} the pass mark. Level{' '}
        {attempt.proctoring?.level ?? '0'}
        {attempt.proctoring?.sebVerified ? ', Safe Exam Browser verified' : ''}.{' '}
        {attempt.proctoring?.screens ? `${attempt.proctoring.screens} screen(s).` : ''}{' '}
        {attempt.proctoring?.displaySurface ? `Shared: ${attempt.proctoring.displaySurface}.` : ''}
      </p>

      {face ? (
        <figure style={{ margin: '1.5rem 0' }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the route
              decrypts the file in memory; next/image would need a loader that
              can read it, and this is one small picture in the admin. */}
          <img
            src={`/api/akademija/snimak/${face.id}`}
            alt="The photo taken before the attempt started"
            style={{ maxWidth: '12rem', borderRadius: '0.25rem' }}
          />
          <figcaption style={{ opacity: 0.7 }}>Taken before the attempt started.</figcaption>
        </figure>
      ) : null}

      <h2 style={{ marginTop: '2rem', marginBottom: '0.75rem' }}>What was noted</h2>
      {events.length ? (
        <ol
          style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingLeft: '1rem' }}
        >
          {events.map((event, index) => {
            const offset =
              Number.isFinite(startedAt) && event.at
                ? Math.max(0, (event.at - startedAt) / 1000)
                : 0;
            const camera = clipFor('camera', offset);
            const screen = clipFor('screen', offset);
            const minutes = Math.floor(offset / 60);
            const seconds = Math.round(offset % 60);
            return (
              <li key={index}>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  {minutes}:{String(seconds).padStart(2, '0')} &mdash;{' '}
                  {PROCTOR_LABELS[event.flag as keyof typeof PROCTOR_LABELS] ?? event.flag}
                  {event.seconds ? ` (${event.seconds} s)` : ''}
                  {event.detail ? ` — ${event.detail}` : ''}
                </p>
                <div
                  style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}
                >
                  {camera ? (
                    <video
                      controls
                      preload="none"
                      src={`/api/akademija/snimak/${camera.id}#t=${camera.into}`}
                      style={{ width: '18rem', borderRadius: '0.25rem' }}
                    />
                  ) : null}
                  {screen ? (
                    <video
                      controls
                      preload="none"
                      src={`/api/akademija/snimak/${screen.id}#t=${screen.into}`}
                      style={{ width: '28rem', borderRadius: '0.25rem' }}
                    />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p>Nothing was noted. This attempt is here for another reason, or the queue is stale.</p>
      )}

      {attempt.proctoring?.consentText ? (
        <details style={{ marginTop: '2rem' }}>
          <summary>What the learner agreed to, as it stood on the day</summary>
          <p style={{ whiteSpace: 'pre-line', opacity: 0.8 }}>{attempt.proctoring.consentText}</p>
        </details>
      ) : null}

      {attempt.status === 'review' ? (
        <ReviewActions attemptId={attempt.id} />
      ) : (
        <p style={{ marginTop: '1.5rem' }}>
          Already decided: <strong>{attempt.status}</strong>.
        </p>
      )}
    </div>
  );
}

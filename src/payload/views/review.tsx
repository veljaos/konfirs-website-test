import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import type { Role } from '@/lib/access';
import { mayReview, reviewableAttempts } from '@/lib/academy/proctor/access';
import { relationId } from '@/lib/payload/ids';
import { PROCTOR_LABELS } from '@/lib/academy/model';
import Link from 'next/link';
import { askedOf, answersOf, givenOf } from '@/lib/academy/exam/attempt';
import { ReadingForm, type ToRead } from './reading-form';
import { ReviewActions } from './review-actions';
import { ISHOD, trenutak } from './format';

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
  waitsForReading?: boolean | null;
  asked?: unknown;
  answers?: unknown;
  given?: unknown;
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
  review?: { decidedAt?: string | null } | null;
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

  const mine = await reviewableAttempts(req.payload, user);
  if (!mine) {
    return frame(
      <>
        <h1>Nadzirani ispiti</h1>
        <p>
          Ova strana prikazuje sliku sa kamere i ekran polaznika, pa je vide samo administrator i
          predavač te obuke. Predavač se povezuje sa nalogom u Ljudi → Predavači.
        </p>
      </>,
    );
  }

  if (Number.isInteger(chosen)) {
    const attempt = (await req.payload
      .findByID({ collection: 'testAttempts', id: chosen, depth: 1, overrideAccess: true })
      .catch(() => null)) as Row | null;
    if (!attempt || !(await mayReview(req.payload, user, attempt.test))) {
      return frame(<h1>Tog pokušaja nema.</h1>);
    }

    const clips = await req.payload.find({
      collection: 'proctorRecordings',
      where: { attempt: { equals: chosen } },
      sort: 'offsetSeconds',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    });

    const views = await req.payload.find({
      collection: 'recordingViews',
      where: { attempt: { equals: chosen } },
      sort: '-createdAt',
      limit: 50,
      depth: 1,
      overrideAccess: true,
    });

    return frame(
      <Attempt
        attempt={attempt}
        views={views.docs.map((one) => ({
          who: name(one.by, 'nalog koji više ne postoji'),
          at: one.createdAt,
        }))}
        clips={
          clips.docs as unknown as { id: number; stream: string; offsetSeconds?: number | null }[]
        }
      />,
    );
  }

  const queue = await req.payload.find({
    collection: 'testAttempts',
    where: { and: [{ status: { equals: 'review' } }, mine] },
    sort: '-submittedAt',
    limit: 100,
    depth: 1,
    overrideAccess: true,
  });

  // Nothing was flagged, so the result stands, but there is a recording and
  // it is kept only until somebody says there was no abuse.
  const held = await req.payload.find({
    collection: 'proctorRecordings',
    pagination: false,
    select: { attempt: true },
    depth: 0,
    overrideAccess: true,
  });
  const recorded = [...new Set(held.docs.map((one) => relationId(one.attempt)))].filter(
    (id): id is number => id !== null,
  );
  const unflagged = await req.payload.find({
    collection: 'testAttempts',
    where: { and: [{ status: { equals: 'submitted' } }, { id: { in: recorded } }, mine] },
    sort: 'submittedAt',
    limit: 100,
    depth: 1,
    overrideAccess: true,
  });

  const decided = await req.payload.find({
    collection: 'testAttempts',
    where: { and: [{ status: { in: ['accepted', 'annulled'] } }, mine] },
    sort: '-submittedAt',
    limit: 20,
    depth: 1,
    overrideAccess: true,
  });

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Nadzirani ispiti na pregledu</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        Pokušaj je ovde zato što je nešto zabeleženo dok je ispit trajao, ili zato što ima odgovor
        koji treba da pročitate. Softver nije nikoga oborio: rezultat stoji dok Vi ne odlučite.
      </p>

      <Queue rows={queue.docs as unknown as Row[]} empty="Ništa ne čeka pregled." />

      <h2 style={{ marginTop: '2.5rem' }}>Snimci bez ijedne oznake</h2>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        Rezultat važi. Snimak se čuva samo dok ne potvrdite da nema zloupotrebe.
      </p>
      <Queue rows={unflagged.docs as unknown as Row[]} empty="Nema nijednog snimka." />

      <h2 style={{ marginTop: '2.5rem' }}>Nedavno odlučeno</h2>
      <Queue rows={decided.docs as unknown as Row[]} empty="Još ništa nije odlučeno." decided />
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
          <th style={{ padding: '0.5rem 0' }}>Polaznik</th>
          <th style={{ padding: '0.5rem 0' }}>Ispit</th>
          <th style={{ padding: '0.5rem 0' }}>Rezultat</th>
          <th style={{ padding: '0.5rem 0' }}>Zabeleženo</th>
          <th style={{ padding: '0.5rem 0' }}>Predato</th>
          {decided ? <th style={{ padding: '0.5rem 0' }}>Odluka</th> : null}
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
            <td style={{ padding: '0.5rem 0' }}>{name(row.user, `#${row.id}`)}</td>
            <td style={{ padding: '0.5rem 0' }}>{name(row.test, 'test')}</td>
            <td style={{ padding: '0.5rem 0' }}>{row.score ?? 0}%</td>
            <td style={{ padding: '0.5rem 0' }}>
              {(row.events ?? []).length}
              {row.waitsForReading ? ', čeka čitanje' : ''}
            </td>
            <td style={{ padding: '0.5rem 0' }}>{trenutak(row.submittedAt)}</td>
            {decided ? (
              <td style={{ padding: '0.5rem 0' }}>{ISHOD[String(row.status)] ?? row.status}</td>
            ) : null}
            <td style={{ padding: '0.5rem 0' }}>
              <Link href={`/admin/pregled?attempt=${row.id}`}>Otvorite</Link>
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
  views,
}: {
  attempt: Row;
  views: { who: string; at: string }[];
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
  const answers = answersOf(attempt);
  const given = givenOf(attempt);
  const free = askedOf(attempt).flatMap((question, position): ToRead[] => {
    const answer = answers[String(position)];
    if (question.type !== 'free' || typeof answer !== 'string' || !answer.trim()) return [];
    return [
      {
        position,
        prompt: question.prompt,
        answer,
        explanation: question.explanation ?? null,
        points: question.points,
        given: given[String(position)] ?? null,
      },
    ];
  });

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <p style={{ marginBottom: '0.25rem' }}>
        <Link href="/admin/pregled">Nazad na listu</Link>
      </p>
      <h1 style={{ marginBottom: '0.25rem' }}>
        {name(attempt.user, `Pokušaj ${String(attempt.id)}`)} · {name(attempt.test, 'ispit')}
      </h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        Rezultat {attempt.score ?? 0}%, {attempt.passed ? 'iznad' : 'ispod'} praga. Nivo nadzora{' '}
        {attempt.proctoring?.level ?? '0'}
        {attempt.proctoring?.sebVerified ? ', Safe Exam Browser potvrđen' : ''}.{' '}
        {attempt.proctoring?.screens ? `Ekrana: ${String(attempt.proctoring.screens)}.` : ''}{' '}
        {attempt.proctoring?.displaySurface ? `Deljeno: ${attempt.proctoring.displaySurface}.` : ''}{' '}
        {attempt.startedAt ? `Počet ${trenutak(attempt.startedAt)}.` : ''}
      </p>

      {face ? (
        <figure style={{ margin: '1.5rem 0' }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the route
              decrypts the file in memory; next/image would need a loader that
              can read it, and this is one small picture in the admin. */}
          <img
            src={`/api/akademija/snimak/${face.id}`}
            alt="Slika napravljena pre početka ispita"
            style={{ maxWidth: '12rem', borderRadius: '0.25rem' }}
          />
          <figcaption style={{ opacity: 0.7 }}>Napravljena pre početka ispita.</figcaption>
        </figure>
      ) : null}

      {free.length ? (
        <ReadingForm
          attemptId={attempt.id}
          rows={free}
          open={attempt.status === 'review' && attempt.waitsForReading === true}
        />
      ) : null}

      <h2 style={{ marginTop: '2rem', marginBottom: '0.75rem' }}>Šta je zabeleženo</h2>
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
        <p>Ništa nije zabeleženo.</p>
      )}

      {attempt.proctoring?.consentText ? (
        <details style={{ marginTop: '2rem' }}>
          <summary>Pristanak koji je polaznik pročitao tog dana</summary>
          <p style={{ whiteSpace: 'pre-line', opacity: 0.8 }}>{attempt.proctoring.consentText}</p>
        </details>
      ) : null}

      {views.length ? (
        <details style={{ marginTop: '1rem' }}>
          <summary>Ko je otvarao snimak</summary>
          <ul>
            {views.map((view, index) => (
              <li key={index}>
                {trenutak(view.at)}, {view.who}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {attempt.status === 'review' && attempt.waitsForReading ? null : attempt.status ===
          'review' ||
        (attempt.status === 'submitted' && clips.length) ? (
        <ReviewActions attemptId={attempt.id} suspected={attempt.status === 'review'} />
      ) : (
        <p style={{ marginTop: '1.5rem' }}>
          Već odlučeno: <strong>{ISHOD[String(attempt.status)] ?? attempt.status}</strong>
          {attempt.review?.decidedAt ? `, ${trenutak(attempt.review.decidedAt)}` : ''}.
        </p>
      )}
    </div>
  );
}

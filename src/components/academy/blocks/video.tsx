'use client';

import * as React from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { VIDEO_DONE_RATIO, watchedRatio } from '@/lib/academy/completion';

export interface Chapter {
  at: number;
  title: string;
}

/**
 * The video player.
 *
 * It is the browser's own `<video>` with native controls, because those are
 * the controls a person already knows, they work by keyboard, and a screen
 * reader announces them correctly without a line of our code. HLS comes from
 * Safari and the newer browsers natively; where it does not, hls.js is loaded
 * on demand, which is the one case that needs a library.
 *
 * Two things are ours. It resumes at the second it was left at, which is read
 * from the server once and written back no more than every fifteen seconds.
 * And it counts the seconds that were actually played rather than where the
 * handle ended up: a jump forward adds nothing to the figure, which is what
 * makes the ninety per cent rule mean something.
 */
export function LessonVideo({
  lessonId,
  videoId,
  title,
  chapters,
  transcript,
  startAt,
  durationHint,
  countsForCompletion,
  labels,
  onDone,
}: {
  lessonId: string;
  videoId: string;
  title: string | null;
  chapters: Chapter[];
  transcript: string | null;
  startAt: number;
  durationHint: number | null;
  countsForCompletion: boolean;
  labels: {
    missing: string;
    unavailable: string;
    chapters: string;
    transcript: string;
    rule: string;
  };
  onDone?: () => void;
}) {
  const video = React.useRef<HTMLVideoElement | null>(null);
  const [ticket, setTicket] = React.useState<{ url: string; poster: string | null } | null>(null);
  const [failed, setFailed] = React.useState(false);

  // Seconds actually played, and the last position we saw, so a seek can be
  // told apart from playback.
  const played = React.useRef(0);
  const lastTime = React.useRef(startAt);
  const sentRatio = React.useRef(0);
  const marked = React.useRef(false);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch(
          `/api/akademija/video/${encodeURIComponent(videoId)}?lekcija=${encodeURIComponent(lessonId)}`,
          { cache: 'no-store' },
        );
        if (!response.ok) throw new Error(String(response.status));
        const body = (await response.json()) as { url: string; posterUrl: string | null };
        if (!cancelled) setTicket({ url: body.url, poster: body.posterUrl });
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [videoId, lessonId]);

  // HLS, natively where the browser can and through hls.js where it cannot.
  React.useEffect(() => {
    const node = video.current;
    if (!node || !ticket) return;
    const native = node.canPlayType('application/vnd.apple.mpegurl');
    if (native) {
      node.src = ticket.url;
      return;
    }
    let hls: { destroy: () => void } | null = null;
    let cancelled = false;
    void (async () => {
      try {
        const loaded = await import('hls.js');
        if (cancelled) return;
        const Hls = loaded.default;
        if (!Hls.isSupported()) {
          node.src = ticket.url;
          return;
        }
        const instance = new Hls({ enableWorker: true });
        hls = instance;
        instance.loadSource(ticket.url);
        instance.attachMedia(node);
      } catch {
        node.src = ticket.url;
      }
    })();
    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [ticket]);

  const send = React.useCallback(
    (body: Record<string, unknown>) => {
      void fetch('/api/akademija/napredak', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lesson: lessonId, ...body }),
        keepalive: true,
      }).catch(() => undefined);
    },
    [lessonId],
  );

  const onTimeUpdate = () => {
    const node = video.current;
    if (!node) return;
    const now = node.currentTime;
    const step = now - lastTime.current;
    // A step of about one tick is playback; anything larger or negative is a
    // seek and adds nothing to the seconds watched.
    if (step > 0 && step < 1.5) played.current += step;
    lastTime.current = now;

    const duration =
      Number.isFinite(node.duration) && node.duration > 0 ? node.duration : durationHint;
    if (!duration) return;
    const ratio = watchedRatio(played.current, duration);

    // Report at the quarters, and not more than once each.
    for (const mark of [0.25, 0.5, 0.75, VIDEO_DONE_RATIO]) {
      if (ratio >= mark && sentRatio.current < mark) {
        sentRatio.current = mark;
        send({ seconds: Math.round(now), watched: Math.round(played.current), ratio });
      }
    }

    if (countsForCompletion && ratio >= VIDEO_DONE_RATIO && !marked.current) {
      marked.current = true;
      send({ seconds: Math.round(now), watched: Math.round(played.current), ratio, done: true });
      onDone?.();
    }
  };

  const onPause = () => {
    const node = video.current;
    if (!node) return;
    send({ seconds: Math.round(node.currentTime), watched: Math.round(played.current) });
  };

  if (!videoId) {
    return (
      <Alert tone="info" className="my-6">
        <p>{labels.missing}</p>
      </Alert>
    );
  }

  return (
    <figure className="my-6">
      {failed ? (
        <Alert tone="warning">
          <p>{labels.unavailable}</p>
        </Alert>
      ) : (
        <video
          ref={video}
          controls
          playsInline
          preload="metadata"
          poster={ticket?.poster ?? undefined}
          aria-label={title ?? undefined}
          className="border-border bg-ink block aspect-video w-full rounded-lg border"
          onLoadedMetadata={() => {
            const node = video.current;
            if (node && startAt > 0 && startAt < node.duration - 5) node.currentTime = startAt;
          }}
          onTimeUpdate={onTimeUpdate}
          onPause={onPause}
        >
          <track kind="captions" />
        </video>
      )}

      {countsForCompletion ? <p className="text-small text-ink-body mt-2">{labels.rule}</p> : null}

      {chapters.length ? (
        <nav className="mt-4" aria-label={labels.chapters}>
          <p className="text-small text-ink-muted">{labels.chapters}</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {chapters.map((chapter) => (
              <li key={`${String(chapter.at)}-${chapter.title}`}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const node = video.current;
                    if (node) {
                      node.currentTime = chapter.at;
                      void node.play().catch(() => undefined);
                    }
                  }}
                >
                  {formatClock(chapter.at)} {chapter.title}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {transcript ? (
        <details className="border-border mt-4 rounded-sm border p-4">
          <summary className="cursor-pointer font-medium">{labels.transcript}</summary>
          <p className="text-ink-body mt-3 whitespace-pre-line">{transcript}</p>
        </details>
      ) : null}
    </figure>
  );
}

function formatClock(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${String(minutes)}:${String(rest).padStart(2, '0')}`;
}

'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';

/**
 * A short animation in a lesson: Lottie, Rive or a looping video.
 *
 * Two things matter more than the format. A reader who has asked their system
 * for less motion gets the still frame and a button, never a moving picture
 * they did not choose; and the animation only starts once it is on screen, so
 * a lesson with six of them does not run six at once on a phone.
 *
 * The Lottie player is loaded on demand, from our own bundle, and only when
 * there is a Lottie file to play. A lesson with no animation loads none of it.
 */
export function LessonAnimation({
  source,
  src,
  poster,
  alt,
  caption,
  loop,
  labels,
}: {
  source: 'lottie' | 'rive' | 'video';
  src: string;
  poster: string | null;
  alt: string;
  caption: string | null;
  loop: boolean;
  labels: { replay: string; play: string };
}) {
  const [reducedMotion, setReducedMotion] = React.useState(true);
  const [playing, setPlaying] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const frame = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setReducedMotion(query.matches);
    read();
    query.addEventListener('change', read);
    return () => query.removeEventListener('change', read);
  }, []);

  React.useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setVisible(entry.isIntersecting);
      },
      { rootMargin: '100px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const still = reducedMotion && !playing;
  /**
   * Nothing to show yet: the reader asked for less motion and the animation
   * has no still frame. The description used to be printed in a bordered box
   * in its place, which read as a broken image rather than as a drawing, so
   * now the box goes away with it.
   */
  const empty = still && !poster;

  return (
    <figure ref={frame} className="my-6">
      <div
        className={
          empty ? 'contents' : 'border-border bg-surface-sunken overflow-hidden rounded-lg border'
        }
      >
        {still ? (
          poster ? (
            // allow-bare-img: the still frame of an animation, served by
            // the lesson's own route, in a client component.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={poster} alt={alt} className="block h-auto w-full" />
          ) : null
        ) : source === 'video' ? (
          <video
            src={visible || playing ? src : undefined}
            poster={poster ?? undefined}
            autoPlay
            loop={loop}
            muted
            playsInline
            aria-label={alt}
            className="block h-auto w-full"
          />
        ) : source === 'lottie' ? (
          <LottieFrame src={src} alt={alt} loop={loop} play={visible || playing} poster={poster} />
        ) : (
          <RiveFrame src={src} alt={alt} poster={poster} />
        )}
      </div>

      {reducedMotion ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-2"
          onClick={() => setPlaying(true)}
        >
          {/* It has not played yet, so it cannot be played "again". */}
          {playing ? labels.replay : labels.play}
        </Button>
      ) : null}

      {caption ? (
        <figcaption className="text-small text-ink-body mt-2">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

/**
 * Lottie, played by `lottie-web` loaded on demand.
 *
 * It is imported inside an effect rather than at the top of the file so that
 * a lesson with no Lottie in it never downloads the player: that library is
 * about as large as the rest of this page put together.
 */
function LottieFrame({
  src,
  alt,
  loop,
  play,
  poster,
}: {
  src: string;
  alt: string;
  loop: boolean;
  play: boolean;
  poster: string | null;
}) {
  const host = React.useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!play) return;
    const node = host.current;
    if (!node) return;
    let animation: { destroy: () => void } | null = null;
    let cancelled = false;

    void (async () => {
      try {
        const lottie = await import('lottie-web');
        if (cancelled) return;
        animation = lottie.default.loadAnimation({
          container: node,
          renderer: 'svg',
          loop,
          autoplay: true,
          path: src,
        });
      } catch {
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      animation?.destroy();
    };
  }, [src, loop, play]);

  if (failed) {
    return poster ? (
      // allow-bare-img: the still frame, when the player could not load.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={poster} alt={alt} className="block h-auto w-full" />
    ) : null;
  }

  return <div ref={host} role="img" aria-label={alt} className="min-h-40 w-full" />;
}

/**
 * Rive. The runtime is loaded on demand too, and a failure falls back to the
 * still frame rather than to an empty box.
 */
function RiveFrame({ src, alt, poster }: { src: string; alt: string; poster: string | null }) {
  const canvas = React.useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let rive: { cleanup: () => void } | null = null;
    let cancelled = false;

    void (async () => {
      try {
        const runtime = await import('@rive-app/canvas');
        if (cancelled) return;
        rive = new runtime.Rive({ src, canvas: node, autoplay: true });
      } catch {
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      rive?.cleanup();
    };
  }, [src]);

  if (failed) {
    return poster ? (
      // allow-bare-img: the still frame, when the player could not load.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={poster} alt={alt} className="block h-auto w-full" />
    ) : null;
  }

  return <canvas ref={canvas} role="img" aria-label={alt} className="block h-auto w-full" />;
}

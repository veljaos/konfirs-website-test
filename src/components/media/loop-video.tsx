'use client';

import * as React from 'react';
import { Pause, Play } from 'lucide-react';

/**
 * A short loop of a product screen, and its first frame underneath.
 *
 * The frame is what the server sends, so it is what a crawler, a reader
 * without JavaScript and a reader who asked for less motion all have. The
 * film is put over it only for the rest, and it can be stopped: it runs for
 * as long as the page is open, and somebody reading beside it may not want
 * it to.
 *
 * Two files, because one browser engine cannot do what the other can. The
 * WebM is transparent around the phone; WebKit plays it with black there,
 * so it gets the MP4, which stands on a dark ground, cut to the phone's own
 * outline. Its shadow is then the one in the frame below.
 */
export function LoopVideo({
  webm,
  mp4,
  clip,
  labels,
  children,
}: {
  webm: string;
  mp4: string;
  /** The outline of the phone in the frame, as a CSS shape. */
  clip: string;
  labels: { pause: string; play: string };
  /** The first frame, drawn on the server. */
  children: React.ReactNode;
}) {
  const [film, setFilm] = React.useState<'webm' | 'mp4' | null>(null);
  const [running, setRunning] = React.useState(false);
  // From the first frame that is really on screen. Before it an empty
  // player is a grey box in some browsers; after it a stopped one stays.
  const [ready, setReady] = React.useState(false);
  const video = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const choose = () => {
      // Only WebKit has this event; the name in the user agent says Safari
      // in every browser there is.
      setFilm(motion.matches ? null : 'GestureEvent' in window ? 'mp4' : 'webm');
    };
    choose();
    motion.addEventListener('change', choose);
    return () => {
      motion.removeEventListener('change', choose);
    };
  }, []);

  const toggle = () => {
    const node = video.current;
    if (!node) return;
    if (node.paused) void node.play();
    else node.pause();
  };

  return (
    // The button stands under the phone and not on it: the story of the clip
    // is a tap at the bottom of the screen. Its room is kept from the start,
    // so nothing moves when it appears.
    <div className="relative pb-12">
      <div style={film === 'webm' && ready ? { opacity: 0 } : undefined}>{children}</div>
      {film ? (
        <>
          <video
            ref={video}
            key={film}
            src={film === 'webm' ? webm : mp4}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            tabIndex={-1}
            className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%-3rem)] w-full"
            style={{
              ...(film === 'mp4' ? { clipPath: clip } : {}),
              opacity: ready ? 1 : 0,
            }}
            onPlaying={() => {
              setRunning(true);
              setReady(true);
            }}
            onPause={() => {
              setRunning(false);
            }}
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={running ? labels.pause : labels.play}
            className="bg-surface border-border text-ink-body hover:text-ink absolute bottom-0 left-1/2 flex size-11 -translate-x-1/2 items-center justify-center rounded-full border shadow-sm"
          >
            {running ? (
              <Pause aria-hidden className="size-4" strokeWidth={2} />
            ) : (
              <Play aria-hidden className="size-4" strokeWidth={2} />
            )}
          </button>
        </>
      ) : null}
    </div>
  );
}

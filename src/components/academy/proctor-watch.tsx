'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  emptyWatchState,
  poseFromMatrix,
  watch,
  type WatchState,
} from '@/lib/academy/proctor/rules';
import type { ProctorFlag } from '@/lib/academy/model';

/**
 * Watching an attempt while it is being sat.
 *
 * Everything here is "note it and tell a person later". Nothing in this
 * component ends an attempt, marks it failed or takes a question away: the
 * worst it does is put a warning over the page while the learner is out of
 * fullscreen, and even that lets them back in.
 *
 * The camera analysis runs in the browser. Frames are read into a model that
 * counts faces and estimates how far a head is turned, and the frames
 * themselves are not sent anywhere for that purpose: the only pictures that
 * leave are the low-rate clips, which are encrypted on arrival and deleted
 * when the retention period runs out. There is no face recognition and
 * nothing is compared with an identity document.
 */

const SEGMENT_SECONDS = 20;
const CAMERA_BITS = 120_000;
const SCREEN_BITS = 250_000;
const FRAME_MS = 1000;

async function send(attemptId: number, flag: ProctorFlag, seconds?: number, detail?: string) {
  try {
    await fetch('/api/akademija/ispit/dogadjaj', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        attempt: attemptId,
        flag,
        ...(seconds === undefined ? {} : { seconds: Math.round(seconds) }),
        ...(detail ? { detail } : {}),
      }),
      // The last flag before a window closes is worth as much as the others.
      keepalive: true,
    });
  } catch {
    // A flag that cannot be recorded must not break the test the learner is
    // sitting. It is lost, and the clip is still there.
  }
}

/** Record a stream as a series of standalone clips, each uploaded as it ends. */
function recordInSegments(options: {
  stream: MediaStream;
  attemptId: number;
  kind: 'camera' | 'screen';
  startedAt: number;
  bits: number;
}): () => void {
  let stopped = false;
  let recorder: MediaRecorder | null = null;
  let timer: number | null = null;

  const mime = ['video/webm;codecs=vp8', 'video/webm'].find(
    (candidate) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(candidate),
  );
  if (!mime) return () => undefined;

  const run = () => {
    if (stopped || !options.stream.active) return;
    const offset = (Date.now() - options.startedAt) / 1000;
    const chunks: Blob[] = [];
    try {
      recorder = new MediaRecorder(options.stream, {
        mimeType: mime,
        videoBitsPerSecond: options.bits,
      });
    } catch {
      return;
    }
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime });
      if (blob.size) {
        const data = new FormData();
        data.set('attempt', String(options.attemptId));
        data.set('stream', options.kind);
        data.set('offsetSeconds', String(Math.round(offset)));
        data.set('file', blob, `${options.kind}.webm`);
        void fetch('/api/akademija/ispit/snimak', { method: 'POST', body: data }).catch(
          () => undefined,
        );
      }
      if (!stopped) run();
    };
    recorder.start();
    timer = window.setTimeout(() => {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
    }, SEGMENT_SECONDS * 1000);
  };

  run();

  return () => {
    stopped = true;
    if (timer !== null) window.clearTimeout(timer);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  };
}

export function ProctorWatch({
  attemptId,
  startedAt,
  camera,
  screen,
  level,
}: {
  attemptId: number;
  /** When the attempt began, so a clip can say where in it it belongs. */
  startedAt: number;
  camera: MediaStream | null;
  screen: MediaStream | null;
  level: 1 | 2;
}) {
  const t = useTranslations('academy');
  const [outOfFullscreen, setOutOfFullscreen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stateRef = useRef<WatchState>(emptyWatchState);

  /* Fullscreen, and the events that say somebody left the page. */
  useEffect(() => {
    const ask = () => {
      void document.documentElement.requestFullscreen?.().catch(() => undefined);
    };
    ask();

    const onFullscreen = () => {
      const out = !document.fullscreenElement;
      setOutOfFullscreen(out);
      if (out) void send(attemptId, 'left-fullscreen');
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') void send(attemptId, 'window-hidden');
    };
    const onBlur = () => void send(attemptId, 'focus-lost');
    const stop = (flag: ProctorFlag) => (event: Event) => {
      event.preventDefault();
      void send(attemptId, flag);
    };
    const onCopy = stop('copy');
    const onPaste = stop('paste');
    const onContext = stop('context-menu');

    document.addEventListener('fullscreenchange', onFullscreen);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onContext);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCopy);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onContext);
      if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined);
    };
  }, [attemptId]);

  /* A second screen appearing mid-attempt. */
  useEffect(() => {
    const api = (window as { getScreenDetails?: () => Promise<{ screens: unknown[] }> })
      .getScreenDetails;
    if (!api) return;
    let cancelled = false;
    const look = async () => {
      try {
        const details = await api.call(window);
        if (!cancelled && details.screens.length > 1) {
          void send(attemptId, 'second-screen', undefined, String(details.screens.length));
        }
      } catch {
        // Permission was not given. The check at the start already ran.
      }
    };
    void look();
    const timer = window.setInterval(() => void look(), 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [attemptId]);

  /* The screen share being switched off. */
  useEffect(() => {
    const track = screen?.getVideoTracks()[0];
    if (!track) return;
    const onEnd = () => void send(attemptId, 'screen-share-stopped');
    track.addEventListener('ended', onEnd);
    return () => track.removeEventListener('ended', onEnd);
  }, [screen, attemptId]);

  /* Recording, in standalone clips so a review can jump to a moment. */
  useEffect(() => {
    const stops: (() => void)[] = [];
    if (camera) {
      stops.push(
        recordInSegments({
          stream: camera,
          attemptId,
          kind: 'camera',
          startedAt,
          bits: CAMERA_BITS,
        }),
      );
    }
    if (screen) {
      stops.push(
        recordInSegments({
          stream: screen,
          attemptId,
          kind: 'screen',
          startedAt,
          bits: SCREEN_BITS,
        }),
      );
    }
    return () => stops.forEach((stop) => stop());
  }, [camera, screen, attemptId, startedAt]);

  /* Faces and head pose, read in the browser. */
  useEffect(() => {
    if (!camera) return;
    let cancelled = false;
    let timer: number | null = null;
    let landmarker: { detectForVideo: (video: HTMLVideoElement, at: number) => unknown } | null =
      null;

    const begin = async () => {
      try {
        const vision = await import('@mediapipe/tasks-vision');
        const files = await vision.FilesetResolver.forVisionTasks('/vendor/mediapipe/wasm');
        landmarker = await vision.FaceLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: '/vendor/mediapipe/face_landmarker.task' },
          runningMode: 'VIDEO',
          numFaces: 3,
          outputFacialTransformationMatrixes: true,
        });
      } catch {
        // No model, no analysis. The attempt says so rather than looking as
        // though it was watched.
        if (!cancelled) void send(attemptId, 'analysis-unavailable');
        return;
      }
      if (cancelled) return;

      const look = () => {
        const video = videoRef.current;
        if (!video || video.readyState < 2 || !landmarker) return;
        let faces = 0;
        let pose: { yaw: number; pitch: number } | null = null;
        try {
          const result = landmarker.detectForVideo(video, performance.now()) as {
            faceLandmarks?: unknown[];
            facialTransformationMatrixes?: { data: number[] }[];
          };
          faces = result.faceLandmarks?.length ?? 0;
          const matrix = result.facialTransformationMatrixes?.[0]?.data;
          if (faces === 1 && matrix) pose = poseFromMatrix(matrix);
        } catch {
          return;
        }
        const step = watch(stateRef.current, { at: Date.now() - startedAt, faces, pose });
        stateRef.current = step.state;
        for (const raised of step.raised) void send(attemptId, raised.flag, raised.seconds);
      };

      timer = window.setInterval(look, FRAME_MS);
    };

    void begin();
    return () => {
      cancelled = true;
      if (timer !== null) window.clearInterval(timer);
    };
  }, [camera, attemptId, startedAt]);

  useEffect(() => {
    if (videoRef.current && camera) videoRef.current.srcObject = camera;
  }, [camera]);

  return (
    <>
      {/* The camera picture is on the page, small, so a learner can see that
          it is on and what it sees. It is not hidden. */}
      <div className="border-border bg-surface-sunken fixed end-4 bottom-4 z-40 w-40 overflow-hidden rounded-[var(--radius-sm)] border p-1">
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className="h-auto w-full rounded-[var(--radius-sm)]"
        />
        <p className="text-caption text-ink-muted px-1 py-0.5">{t('proctorRecording')}</p>
      </div>

      {outOfFullscreen ? (
        <div
          className="bg-surface/95 fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur"
          role="alertdialog"
          aria-modal="true"
          aria-label={t('proctorLeftFullscreen')}
        >
          <div className="measure text-center">
            <Alert tone="warning" role="alert">
              <p>{t('proctorLeftFullscreen')}</p>
            </Alert>
            <Button
              className="mt-6"
              size="hero"
              onClick={() => {
                void document.documentElement.requestFullscreen?.().catch(() => undefined);
              }}
            >
              {t('proctorResume')}
            </Button>
            {level === 2 ? <p className="text-small text-ink-muted mt-4">{t('sebLead')}</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

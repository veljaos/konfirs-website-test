'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ExamRunner } from '@/components/academy/exam-runner';
import type { ShownQuestion } from '@/lib/academy/exam/attempt';
import { ProctorWatch } from '@/components/academy/proctor-watch';
import { oneScreen, supportedBrowser, wholeScreen } from '@/lib/academy/proctor/rules';

/**
 * Everything that happens before a watched attempt, and then the attempt.
 *
 * It is one component on purpose. A camera and a screen share belong to the
 * page that asked for them: reload the page and they are gone, and asking a
 * learner to grant them twice, once for the checks and once for the test, is
 * both worse to use and worse at its job. So the gate starts the attempt over
 * the network, keeps the streams, and renders the runner underneath itself.
 *
 * It is a checklist with one step per screen, because the old single screen
 * asked for a camera, a photograph and a whole screen at once and then said
 * "Sve je spremno" at the bottom. Somebody about to sit an exam reads one
 * instruction at a time, and every check that fails has to say what to do
 * about it, not only that it failed.
 *
 * The checks are run here for the learner's sake, so they are told what is
 * wrong while they can still fix it. They are run again on the server, which
 * is where they count. Nothing starts the clock before the last step.
 */

type Step =
  | 'checking'
  | 'refused'
  | 'seb'
  | 'browser'
  | 'camera'
  | 'identity'
  | 'rules'
  | 'start'
  | 'running';

/** The five screens of the checklist, in order, for the progress indicator. */
const WALK = ['browser', 'camera', 'identity', 'rules', 'start'] as const;
type Walk = (typeof WALK)[number];

/** Nothing to subscribe to: the user agent does not change under us. */
const noSubscribe = () => () => undefined;
const readAgent = () => navigator.userAgent;
const noAgent = () => '';

/**
 * Which screen the gate opens on, worked out from the browser alone.
 *
 * It is derived rather than stored, so it is the same on every render and
 * nothing has to be written in an effect. Before hydration the agent is
 * empty and the gate renders nothing, which is right: none of this works
 * without a browser.
 */
function openingStep(options: {
  agent: string;
  level: 1 | 2;
  consent: string | null;
  retentionDays: number | null;
}): { step: Step; refusal: string | null } {
  if (!options.agent) return { step: 'checking', refusal: null };

  if (options.level === 2) {
    const inSeb = /\bSEB[/ ]/.test(options.agent) || /SafeExamBrowser/i.test(options.agent);
    if (!inSeb) return { step: 'seb', refusal: null };
  }

  const browser = supportedBrowser(options.agent);
  if (!browser.ok && options.level === 1) {
    return {
      step: 'refused',
      refusal: browser.reason === 'phone' ? 'proctorPhoneRefused' : 'proctorBrowserRefused',
    };
  }

  // A watched test may not be sat while the consent text or the retention
  // period is empty. The admin refuses to publish one; this is the second
  // lock, in case a test was published before the text was cleared.
  if (!options.consent || !options.retentionDays) {
    return { step: 'refused', refusal: 'proctorConsentMissing' };
  }

  return { step: 'browser', refusal: null };
}

interface Started {
  attempt: number;
  /** When the attempt began, by this computer's clock, for the clip offsets. */
  startedAt: number;
  questions: ShownQuestion[];
  saved: Record<string, unknown>;
  secondsLeft: number | null;
  oneAtATime: boolean;
}

export function ProctorGate({
  testId,
  courseId,
  level,
  consent,
  retentionDays,
  sebHref,
  resuming = false,
  trial = false,
}: {
  testId: number;
  courseId: number | null;
  level: 1 | 2;
  consent: string | null;
  retentionDays: number | null;
  sebHref: string | null;
  /** The attempt is already running: the page was reloaded or came back. */
  resuming?: boolean;
  /** A rehearsal: the same steps, a few practice questions, no recording. */
  trial?: boolean;
}) {
  const t = useTranslations('academy');
  const agent = useSyncExternalStore(noSubscribe, readAgent, noAgent);
  const opening = openingStep({ agent, level, consent, retentionDays });
  /** Where the learner has got to, once they have moved at all. */
  const [advanced, setAdvanced] = useState<Step | null>(null);
  const step = advanced ?? opening.step;
  const [refusal, setRefusal] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [rulesAgreed, setRulesAgreed] = useState(false);
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [screen, setScreen] = useState<MediaStream | null>(null);
  const [micOk, setMicOk] = useState(false);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [screens, setScreens] = useState<number | null>(null);
  const [surface, setSurface] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState<Started | null>(null);
  const previewRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (previewRef.current && camera) previewRef.current.srcObject = camera;
  }, [camera, step]);

  const askCamera = useCallback(async () => {
    setRefusal(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true,
      });
      setCamera(stream);
      setMicOk(stream.getAudioTracks().length > 0);
    } catch {
      setRefusal('proctorCameraMissing');
    }
  }, []);

  const takePhoto = useCallback(() => {
    const video = previewRef.current;
    if (!video || video.readyState < 2) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => setPhoto(blob), 'image/jpeg', 0.8);
  }, []);

  const askScreen = useCallback(async () => {
    setRefusal(null);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        // Asking for the monitor is a hint, not a rule: what came back is
        // read off the track and refused if it is a window or a tab.
        video: { displaySurface: 'monitor' } as MediaTrackConstraints,
        audio: false,
      });
      const settings = stream.getVideoTracks()[0]?.getSettings() as
        { displaySurface?: string } | undefined;
      const kind = settings?.displaySurface ?? null;
      if (!wholeScreen(kind)) {
        stream.getTracks().forEach((track) => track.stop());
        setRefusal('proctorShareWrong');
        return;
      }
      setSurface(kind);
      setScreen(stream);
    } catch {
      setRefusal('proctorShareWrong');
    }
  }, []);

  const countScreens = useCallback(async () => {
    const api = (window as { getScreenDetails?: () => Promise<{ screens: unknown[] }> })
      .getScreenDetails;
    if (!api) {
      // The browser cannot say. That is not held against anybody: the
      // attempt records that the count was unknown.
      setScreens(null);
      return true;
    }
    try {
      const details = await api.call(window);
      setScreens(details.screens.length);
      return oneScreen(details.screens.length);
    } catch {
      setScreens(null);
      return true;
    }
  }, []);

  const begin = useCallback(async () => {
    setBusy(true);
    setRefusal(null);
    try {
      const single = await countScreens();
      if (!single) {
        setRefusal('proctorSecondScreen');
        return;
      }

      const response = await fetch('/api/akademija/ispit/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          test: testId,
          ...(courseId ? { course: courseId } : {}),
          screens: screens ?? undefined,
          displaySurface: surface ?? undefined,
          consent: true,
          trial,
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | {
            ok: true;
            attempt: number;
            questions: ShownQuestion[];
            saved: Record<string, unknown>;
            secondsLeft: number | null;
            oneAtATime: boolean;
          }
        | { ok: false; reason?: string }
        | null;

      if (!body || !body.ok) {
        setRefusal(body?.reason ?? 'checkTheForm');
        return;
      }

      // A rehearsal is not watched, so nothing of it leaves the computer.
      if (photo && !trial) {
        const data = new FormData();
        data.set('attempt', String(body.attempt));
        data.set('stream', 'face');
        data.set('offsetSeconds', '0');
        data.set('file', photo, 'face.jpg');
        void fetch('/api/akademija/ispit/snimak', { method: 'POST', body: data }).catch(
          () => undefined,
        );
      }

      setStarted({
        attempt: body.attempt,
        startedAt: Date.now(),
        questions: body.questions,
        saved: body.saved,
        secondsLeft: body.secondsLeft,
        oneAtATime: body.oneAtATime,
      });
      setAdvanced('running');
    } finally {
      setBusy(false);
    }
  }, [testId, courseId, screens, surface, photo, trial, countScreens]);

  /* Hand the streams back when the component goes away. */
  useEffect(
    () => () => {
      camera?.getTracks().forEach((track) => track.stop());
      screen?.getTracks().forEach((track) => track.stop());
    },
    [camera, screen],
  );

  if (step === 'checking') return null;

  if (step === 'refused') {
    return (
      <Alert tone="warning" role="alert">
        <p>{t(refusal ?? opening.refusal ?? 'proctorBrowserRefused')}</p>
      </Alert>
    );
  }

  if (step === 'seb') {
    const linux = /linux/i.test(agent) && !/android/i.test(agent);
    return (
      <section>
        <h3 className="font-heading text-xl">{t('sebTitle')}</h3>
        <p className="text-ink-body mt-2">{t('sebLead')}</p>
        {linux ? (
          <Alert tone="info" className="mt-4">
            <p>{t('sebNoLinux')}</p>
          </Alert>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          {sebHref ? (
            <Button asChild size="hero">
              <a href={sebHref}>{t('sebStart')}</a>
            </Button>
          ) : null}
          <Button asChild variant="secondary" size="hero">
            <a href="https://safeexambrowser.org/download_en.html" rel="noopener">
              {t('sebDownload')}
            </a>
          </Button>
        </div>
      </section>
    );
  }

  if (step === 'running' || started) {
    if (!started) return null;
    return (
      <>
        {trial ? null : (
          <ProctorWatch
            attemptId={started.attempt}
            startedAt={started.startedAt}
            camera={camera}
            screen={screen}
            level={level}
          />
        )}
        <ExamRunner
          attemptId={started.attempt}
          questions={started.questions}
          oneAtATime={started.oneAtATime}
          secondsLeft={started.secondsLeft}
          saved={started.saved}
          resultHref={typeof window === 'undefined' ? '/' : window.location.pathname}
        />
      </>
    );
  }

  const current = step as Walk;
  const index = WALK.indexOf(current);
  const titles: Record<Walk, string> = {
    browser: t('proctorStepBrowser'),
    camera: t('proctorStepCamera'),
    identity: t('proctorStepIdentity'),
    rules: t('proctorStepRules'),
    start: t('proctorStepStart'),
  };

  // Every check that can fail here says what to do about it. The second
  // line is looked up, not built from the first key, so a refusal without
  // advice shows the refusal alone instead of a missing-message error.
  const advice: Record<string, string> = {
    proctorCameraMissing: t('proctorCameraMissingHow'),
    proctorShareWrong: t('proctorShareWrongHow'),
    proctorSecondScreen: t('proctorSecondScreenHow'),
  };
  const problem = refusal ? (
    <Alert tone="warning" className="mt-4" role="alert">
      <p>{t(refusal)}</p>
      {advice[refusal] ? <p className="mt-1">{advice[refusal]}</p> : null}
    </Alert>
  ) : null;

  return (
    <section aria-labelledby="proctor-step">
      <Progress
        index={index}
        total={WALK.length}
        label={t('proctorStepCount', { current: index + 1, total: WALK.length })}
      />

      <h3 id="proctor-step" className="font-heading mt-4 text-xl">
        {titles[current]}
      </h3>

      {resuming && index === 0 ? (
        <Alert tone="info" className="mt-3" role="status">
          <p>{t('proctorResuming')}</p>
        </Alert>
      ) : null}

      {current === 'browser' ? (
        <>
          <p className="text-ink-body mt-3 flex items-start gap-2 text-sm">
            <Check aria-hidden strokeWidth={1.5} className="text-success mt-0.5 size-4 shrink-0" />
            <span>{t('proctorBrowserOk')}</span>
          </p>
          {trial ? <p className="text-ink-body mt-4 text-sm">{t('trialNotRecorded')}</p> : null}
          <p className="text-ink-body mt-6 text-sm whitespace-pre-line">{consent}</p>
          <ul className="text-small text-ink-body mt-4 flex flex-col gap-1">
            <li>{t('proctorRecording')}</li>
            <li>{t('proctorNoBiometrics')}</li>
            {retentionDays ? <li>{t('proctorRetention', { days: retentionDays })}</li> : null}
          </ul>
          <Tick checked={agreed} onChange={setAgreed} label={t('proctorAgree')} />
          <Next
            disabled={!agreed}
            label={t('proctorNext')}
            onClick={() => {
              setAdvanced('camera');
              void askCamera();
            }}
          />
        </>
      ) : null}

      {current === 'camera' ? (
        <>
          <p className="text-ink-body mt-3 text-sm">{t('proctorCameraLead')}</p>
          {problem}
          <div className="border-border bg-surface-sunken mt-6 max-w-[22rem] overflow-hidden rounded-[var(--radius-sm)] border p-1">
            <video
              ref={previewRef}
              muted
              playsInline
              autoPlay
              className="h-auto w-full rounded-[var(--radius-sm)]"
            />
          </div>
          <ul className="text-small text-ink-body mt-4 flex flex-col gap-1">
            <li>{camera ? t('proctorCameraOk') : t('proctorCameraMissing')}</li>
            <li>{micOk ? t('proctorMicOk') : t('proctorMicMissing')}</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            {!camera || !micOk ? (
              <Button variant="secondary" onClick={() => void askCamera()}>
                {t('proctorRetry')}
              </Button>
            ) : null}
            <Button disabled={!camera || !micOk} onClick={() => setAdvanced('identity')}>
              {t('proctorNext')}
            </Button>
          </div>
          <Back onClick={() => setAdvanced('browser')} label={t('proctorBack')} />
        </>
      ) : null}

      {current === 'identity' ? (
        <>
          <p className="text-ink-body mt-3 text-sm">{t('proctorPhotoLead')}</p>
          <div className="border-border bg-surface-sunken mt-6 max-w-[22rem] overflow-hidden rounded-[var(--radius-sm)] border p-1">
            <video
              ref={previewRef}
              muted
              playsInline
              autoPlay
              className="h-auto w-full rounded-[var(--radius-sm)]"
            />
          </div>
          {photo ? (
            <p className="text-small text-ink-body mt-3 flex items-start gap-2">
              <Check
                aria-hidden
                strokeWidth={1.5}
                className="text-success mt-0.5 size-4 shrink-0"
              />
              <span>{t('proctorPhotoDone')}</span>
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={takePhoto}>
              {photo ? t('proctorPhotoAgain') : t('proctorPhoto')}
            </Button>
            <Button disabled={!photo} onClick={() => setAdvanced('rules')}>
              {t('proctorNext')}
            </Button>
          </div>
          <Back onClick={() => setAdvanced('camera')} label={t('proctorBack')} />
        </>
      ) : null}

      {current === 'rules' ? (
        <>
          <ul className="text-small text-ink-body mt-4 flex flex-col gap-2">
            <li>{t('proctorRuleFullscreen')}</li>
            <li>{t('proctorRuleSwitch')}</li>
            <li>{t('proctorRuleCopy')}</li>
            <li>{t('proctorRuleAlone')}</li>
            <li>{t('proctorRuleOneScreen')}</li>
          </ul>
          <Tick checked={rulesAgreed} onChange={setRulesAgreed} label={t('proctorRulesAgree')} />
          <Next
            disabled={!rulesAgreed}
            label={t('proctorNext')}
            onClick={() => setAdvanced('start')}
          />
          <Back onClick={() => setAdvanced('identity')} label={t('proctorBack')} />
        </>
      ) : null}

      {current === 'start' ? (
        <>
          <p className="text-ink-body mt-3 text-sm">{t('proctorShareLead')}</p>
          {problem}
          <ul className="text-small text-ink-body mt-4 flex flex-col gap-1">
            <li>{screen ? t('proctorShareOk') : t('proctorShare')}</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            {!screen ? (
              <Button variant="secondary" onClick={() => void askScreen()}>
                {refusal ? t('proctorRetry') : t('proctorShare')}
              </Button>
            ) : null}
            <Button size="hero" disabled={!screen || busy} onClick={() => void begin()}>
              {t('testStart')}
            </Button>
          </div>
          <p className="text-ink-muted mt-3 text-xs">{t('proctorStartNote')}</p>
          <Back onClick={() => setAdvanced('rules')} label={t('proctorBack')} />
        </>
      ) : null}
    </section>
  );
}

/** "Korak 2 od 5", with a bar, so the end is in sight from the first screen. */
function Progress({ index, total, label }: { index: number; total: number; label: string }) {
  return (
    <div>
      <p className="text-ink-muted text-xs">{label}</p>
      <div
        className="bg-surface-sunken mt-2 flex h-1 gap-1 overflow-hidden rounded-full"
        role="presentation"
      >
        {Array.from({ length: total }, (_, position) => (
          <span
            key={position}
            className={`h-full flex-1 rounded-full ${position <= index ? 'bg-accent' : 'bg-border'}`}
          />
        ))}
      </div>
    </div>
  );
}

function Tick({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <label className="mt-6 flex items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="accent-accent mt-1 size-4"
      />
      <span className="text-small">{label}</span>
    </label>
  );
}

function Next({
  disabled,
  label,
  onClick,
}: {
  disabled: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button className="mt-6" disabled={disabled} onClick={onClick}>
      {label}
    </Button>
  );
}

function Back({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <p className="mt-4">
      <button
        type="button"
        onClick={onClick}
        className="text-ink-muted hover:text-accent-text text-xs underline-offset-4 hover:underline"
      >
        {label}
      </button>
    </p>
  );
}

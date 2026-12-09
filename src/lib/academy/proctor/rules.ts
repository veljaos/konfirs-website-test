import type { ProctorFlag } from '../model';

/**
 * What counts as something worth showing a person afterwards.
 *
 * Everything in this file is pure, and that is the point: the rules that
 * decide whether a learner's attempt gets looked at should be readable,
 * testable and the same for everybody, not scattered through an effect in a
 * component. Nothing here fails anybody. Each function says "this happened",
 * and a person decides what it means.
 *
 * Two deliberate limits:
 *
 *  - There is no face recognition and no comparison with an identity
 *    document. The analysis counts faces and reads how far a head is turned.
 *    It cannot tell who anybody is, so no biometric identification is done.
 *  - A single frame never raises a flag. A head turns to think, a face leaves
 *    the picture to cough. Only a condition that lasts raises anything.
 */

/** How long a head may be turned away before it is worth noting. */
export const AWAY_SECONDS = 10;

/** How long a face may be missing before it is worth noting. */
export const NO_FACE_SECONDS = 10;

/** A second face is noted almost at once: it is not an accident of posture. */
export const MANY_FACES_SECONDS = 3;

/** Beyond this, a head is turned away from the screen. In degrees. */
export const AWAY_YAW_DEGREES = 35;
export const AWAY_PITCH_DEGREES = 30;

/** Is this a browser a watched test can run in? */
export function supportedBrowser(userAgent: string): { ok: boolean; reason?: 'phone' | 'browser' } {
  const agent = userAgent.toLowerCase();

  // A phone or a tablet is refused before the browser is even looked at: the
  // checks need a whole screen to share and a camera that stays put.
  const phone =
    /android|iphone|ipad|ipod|windows phone|mobile/.test(agent) && !/\bcros\b/.test(agent);
  if (phone) return { ok: false, reason: 'phone' };

  const edge = /\bedg\//.test(agent);
  const chrome = /\bchrome\/|\bchromium\//.test(agent);
  const notChrome = /\bopr\/|\byabrowser\/|\bsamsungbrowser\//.test(agent);
  // Safari and Firefox are refused: neither reports the kind of surface being
  // shared, so "the whole screen" cannot be checked there.
  if ((edge || chrome) && !notChrome) return { ok: true };
  return { ok: false, reason: 'browser' };
}

/** The share has to be the whole screen, not a window and not a tab. */
export function wholeScreen(displaySurface: string | null | undefined): boolean {
  return displaySurface === 'monitor';
}

/** One screen only, where the browser will say how many there are. */
export function oneScreen(count: number | null | undefined): boolean {
  return count === null || count === undefined || count <= 1;
}

/** Is a head turned away from the screen? Degrees, from the pose estimate. */
export function lookingAway(pose: { yaw: number; pitch: number }): boolean {
  return Math.abs(pose.yaw) > AWAY_YAW_DEGREES || Math.abs(pose.pitch) > AWAY_PITCH_DEGREES;
}

export interface Sample {
  /** Milliseconds since the attempt started. */
  at: number;
  faces: number;
  pose: { yaw: number; pitch: number } | null;
}

export interface WatchState {
  /** When the current run of each condition started, or null. */
  since: { 'no-face': number | null; 'many-faces': number | null; 'looking-away': number | null };
  /** The last flag raised for each condition, so one run raises one flag. */
  raised: { 'no-face': boolean; 'many-faces': boolean; 'looking-away': boolean };
}

export const emptyWatchState: WatchState = {
  since: { 'no-face': null, 'many-faces': null, 'looking-away': null },
  raised: { 'no-face': false, 'many-faces': false, 'looking-away': false },
};

export interface Raised {
  flag: ProctorFlag;
  /** How long the condition had lasted when it was raised. */
  seconds: number;
}

const THRESHOLDS: Record<'no-face' | 'many-faces' | 'looking-away', number> = {
  'no-face': NO_FACE_SECONDS,
  'many-faces': MANY_FACES_SECONDS,
  'looking-away': AWAY_SECONDS,
};

/**
 * Fold one camera frame into the running state.
 *
 * A condition that starts is remembered; a condition that has lasted past its
 * threshold raises its flag once; a condition that stops clears both. So
 * looking away for half a minute is one flag, not thirty.
 */
export function watch(state: WatchState, sample: Sample): { state: WatchState; raised: Raised[] } {
  const active = {
    'no-face': sample.faces === 0,
    'many-faces': sample.faces > 1,
    'looking-away': sample.faces === 1 && sample.pose !== null && lookingAway(sample.pose),
  } as const;

  const since = { ...state.since };
  const alreadyRaised = { ...state.raised };
  const raised: Raised[] = [];

  for (const key of ['no-face', 'many-faces', 'looking-away'] as const) {
    if (!active[key]) {
      since[key] = null;
      alreadyRaised[key] = false;
      continue;
    }
    since[key] ??= sample.at;
    const lasted = (sample.at - (since[key] as number)) / 1000;
    if (!alreadyRaised[key] && lasted >= THRESHOLDS[key]) {
      alreadyRaised[key] = true;
      raised.push({ flag: key, seconds: Math.round(lasted) });
    }
  }

  return { state: { since, raised: alreadyRaised }, raised };
}

/**
 * The pose from MediaPipe's transformation matrix.
 *
 * The matrix is column-major and 4x4. Only the rotation part is read, and
 * only to say how far a head is turned: the landmarks themselves never leave
 * the browser and nothing is stored that could identify a face.
 */
export function poseFromMatrix(matrix: readonly number[]): { yaw: number; pitch: number } | null {
  if (matrix.length < 16) return null;
  const r00 = matrix[0] as number;
  const r10 = matrix[1] as number;
  const r20 = matrix[2] as number;
  const r21 = matrix[6] as number;
  const r22 = matrix[10] as number;

  const toDegrees = 180 / Math.PI;
  const yaw = Math.atan2(-r20, Math.hypot(r00, r10)) * toDegrees;
  const pitch = Math.atan2(r21, r22) * toDegrees;
  if (!Number.isFinite(yaw) || !Number.isFinite(pitch)) return null;
  return { yaw, pitch };
}

/** Did anything happen that a person should look at? */
export function needsReview(events: readonly { flag?: string | null }[]): boolean {
  return events.some((event) => Boolean(event.flag));
}

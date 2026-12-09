import { describe, expect, it } from 'vitest';
import {
  AWAY_SECONDS,
  emptyWatchState,
  lookingAway,
  needsReview,
  oneScreen,
  poseFromMatrix,
  supportedBrowser,
  watch,
  wholeScreen,
} from '../rules';

const CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';
const EDGE = `${CHROME} Edg/141.0.0.0`;
const SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const FIREFOX = 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36';
const IPAD =
  'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/141.0 Mobile/15E148';

describe('supportedBrowser', () => {
  it('takes Chrome and Edge on a computer', () => {
    expect(supportedBrowser(CHROME).ok).toBe(true);
    expect(supportedBrowser(EDGE).ok).toBe(true);
  });

  it('refuses Safari and Firefox, which cannot say what is being shared', () => {
    expect(supportedBrowser(SAFARI)).toEqual({ ok: false, reason: 'browser' });
    expect(supportedBrowser(FIREFOX)).toEqual({ ok: false, reason: 'browser' });
  });

  it('refuses a phone and a tablet, and says which refusal it is', () => {
    expect(supportedBrowser(ANDROID)).toEqual({ ok: false, reason: 'phone' });
    expect(supportedBrowser(IPAD)).toEqual({ ok: false, reason: 'phone' });
  });
});

describe('the share and the screens', () => {
  it('takes only a whole screen', () => {
    expect(wholeScreen('monitor')).toBe(true);
    expect(wholeScreen('window')).toBe(false);
    expect(wholeScreen('browser')).toBe(false);
    expect(wholeScreen(null)).toBe(false);
  });

  it('allows one screen, and an unknown count, but not two', () => {
    expect(oneScreen(1)).toBe(true);
    expect(oneScreen(null)).toBe(true);
    expect(oneScreen(2)).toBe(false);
  });
});

describe('lookingAway', () => {
  it('ignores a small turn and notices a big one', () => {
    expect(lookingAway({ yaw: 10, pitch: 5 })).toBe(false);
    expect(lookingAway({ yaw: -60, pitch: 0 })).toBe(true);
    expect(lookingAway({ yaw: 0, pitch: 45 })).toBe(true);
  });
});

describe('poseFromMatrix', () => {
  it('reads nothing from a matrix that is not one', () => {
    expect(poseFromMatrix([1, 0, 0])).toBeNull();
  });

  it('reads a straight-on head as roughly zero', () => {
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const pose = poseFromMatrix(identity);
    expect(Math.abs(pose?.yaw ?? 99)).toBeLessThan(1);
    expect(Math.abs(pose?.pitch ?? 99)).toBeLessThan(1);
  });
});

describe('watch', () => {
  const away = { yaw: 70, pitch: 0 };

  it('raises nothing for a single frame', () => {
    const step = watch(emptyWatchState, { at: 0, faces: 0, pose: null });
    expect(step.raised).toEqual([]);
  });

  it('raises no-face only once the run passes the threshold', () => {
    let state = emptyWatchState;
    let raised: ReturnType<typeof watch>['raised'] = [];
    for (let second = 0; second <= 10; second += 1) {
      const step = watch(state, { at: second * 1000, faces: 0, pose: null });
      state = step.state;
      raised = raised.concat(step.raised);
    }
    expect(raised.map((row) => row.flag)).toEqual(['no-face']);
    expect(raised[0]?.seconds).toBe(10);
  });

  it('raises one flag for one run, however long it lasts', () => {
    let state = emptyWatchState;
    const flags: string[] = [];
    for (let second = 0; second <= 40; second += 1) {
      const step = watch(state, { at: second * 1000, faces: 1, pose: away });
      state = step.state;
      flags.push(...step.raised.map((row) => row.flag));
    }
    expect(flags).toEqual(['looking-away']);
  });

  it('raises again after the condition stopped and started once more', () => {
    let state = emptyWatchState;
    const flags: string[] = [];
    const feed = (at: number, faces: number, pose: { yaw: number; pitch: number } | null) => {
      const step = watch(state, { at, faces, pose });
      state = step.state;
      flags.push(...step.raised.map((row) => row.flag));
    };
    for (let second = 0; second <= AWAY_SECONDS; second += 1) feed(second * 1000, 1, away);
    feed(20_000, 1, { yaw: 0, pitch: 0 });
    for (let second = 30; second <= 30 + AWAY_SECONDS; second += 1) feed(second * 1000, 1, away);
    expect(flags).toEqual(['looking-away', 'looking-away']);
  });

  it('notices a second face sooner than a missing one', () => {
    let state = emptyWatchState;
    const flags: string[] = [];
    for (let second = 0; second <= 4; second += 1) {
      const step = watch(state, { at: second * 1000, faces: 2, pose: null });
      state = step.state;
      flags.push(...step.raised.map((row) => row.flag));
    }
    expect(flags).toEqual(['many-faces']);
  });

  it('does not look at the pose when there is no face', () => {
    let state = emptyWatchState;
    const flags: string[] = [];
    for (let second = 0; second <= 20; second += 1) {
      const step = watch(state, { at: second * 1000, faces: 0, pose: away });
      state = step.state;
      flags.push(...step.raised.map((row) => row.flag));
    }
    expect(flags).toEqual(['no-face']);
  });
});

describe('needsReview', () => {
  it('is false for an attempt with no events and true for one with any', () => {
    expect(needsReview([])).toBe(false);
    expect(needsReview([{ flag: 'focus-lost' }])).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import type { FieldAccessArgs, PayloadRequest } from 'payload';
import {
  enrolledCourseIds,
  joinLinkRead,
  lessonRead,
  liveSessionRead,
  staffFieldOnly,
} from '../academy';

/**
 * Who may read a lesson and a live session.
 *
 * The hole these rules close was not on a page but in the API: a published
 * paid lesson came back in full to anyone who asked `/api/lessons` without a
 * session. So each case here is a reader rather than a screen: nobody, a
 * person with no enrolment, a person with one, and staff.
 */

interface Enrolment {
  course: unknown;
}

function reqFor(user: unknown, enrolments: Enrolment[] = []): PayloadRequest {
  return {
    user,
    payload: {
      find: async (args: { collection: string }) => {
        if (args.collection !== 'enrolments') throw new Error(`unexpected ${args.collection}`);
        return { docs: enrolments };
      },
    },
  } as unknown as PayloadRequest;
}

const learner = { id: 7, roles: ['member'] };
const staff = { id: 1, roles: ['admin'] };
const published = { _status: { equals: 'published' } };

const call = async (rule: typeof lessonRead, req: PayloadRequest) =>
  await rule({ req } as Parameters<typeof lessonRead>[0]);

describe('enrolledCourseIds', () => {
  it('is empty for a visitor', async () => {
    expect(await enrolledCourseIds(reqFor(null))).toEqual([]);
  });

  it('reads the id out of a relationship, whether it came back shallow or deep', async () => {
    const req = reqFor(learner, [{ course: 4 }, { course: { id: 9 } }, { course: 4 }]);
    expect(await enrolledCourseIds(req)).toEqual([4, 9]);
  });
});

describe('lessonRead', () => {
  it('lets staff read everything, drafts included', async () => {
    expect(await call(lessonRead, reqFor(staff))).toBe(true);
  });

  it('gives a visitor published preview lessons and nothing else', async () => {
    expect(await call(lessonRead, reqFor(null))).toEqual({
      and: [published, { preview: { equals: true } }],
    });
  });

  it('gives a signed-in person with no enrolment the same', async () => {
    expect(await call(lessonRead, reqFor(learner, []))).toEqual({
      and: [published, { preview: { equals: true } }],
    });
  });

  it('adds the trainings a learner is enrolled in, still published only', async () => {
    expect(await call(lessonRead, reqFor(learner, [{ course: 4 }]))).toEqual({
      or: [
        { and: [published, { preview: { equals: true } }] },
        { and: [published, { course: { in: [4] } }] },
      ],
    });
  });
});

describe('liveSessionRead', () => {
  it('refuses a visitor outright', async () => {
    expect(await call(liveSessionRead, reqFor(null))).toBe(false);
  });

  it('refuses a signed-in person with no enrolment', async () => {
    expect(await call(liveSessionRead, reqFor(learner, []))).toBe(false);
  });

  it('narrows a learner to their own trainings', async () => {
    expect(await call(liveSessionRead, reqFor(learner, [{ course: 4 }, { course: 5 }]))).toEqual({
      course: { in: [4, 5] },
    });
  });

  it('lets staff read every session', async () => {
    expect(await call(liveSessionRead, reqFor(staff))).toBe(true);
  });
});

describe('joinLinkRead', () => {
  const at = (startsAt: Date, user: unknown = learner) =>
    joinLinkRead({
      req: reqFor(user),
      doc: { startsAt: startsAt.toISOString() },
    } as unknown as FieldAccessArgs);

  it('is hidden a day before the session', () => {
    expect(at(new Date(Date.now() + 24 * 60 * 60_000))).toBe(false);
  });

  it('is hidden thirty-one minutes before', () => {
    expect(at(new Date(Date.now() + 31 * 60_000))).toBe(false);
  });

  it('opens half an hour before the start', () => {
    expect(at(new Date(Date.now() + 29 * 60_000))).toBe(true);
  });

  it('stays open while the session runs', () => {
    expect(at(new Date(Date.now() - 60 * 60_000))).toBe(true);
  });

  it('closes a day after the start', () => {
    expect(at(new Date(Date.now() - 25 * 60 * 60_000))).toBe(false);
  });

  it('is never shown to a visitor', () => {
    expect(at(new Date(Date.now() + 5 * 60_000), null)).toBe(false);
  });

  it('is always shown to staff, whatever the clock says', () => {
    expect(at(new Date(Date.now() + 5 * 24 * 60 * 60_000), staff)).toBe(true);
  });
});

describe('staffFieldOnly', () => {
  it('keeps the attendance list and a lesson’s notes to staff', () => {
    expect(staffFieldOnly({ req: reqFor(staff) } as unknown as FieldAccessArgs)).toBe(true);
    expect(staffFieldOnly({ req: reqFor(learner) } as unknown as FieldAccessArgs)).toBe(false);
    expect(staffFieldOnly({ req: reqFor(null) } as unknown as FieldAccessArgs)).toBe(false);
  });
});

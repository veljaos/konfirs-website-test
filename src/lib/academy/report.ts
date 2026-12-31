import type { BasePayload } from 'payload';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { relationId } from '@/lib/payload/ids';
import { answersOf, askedOf, gradeOf, objectivesOf, type AttemptRow } from './exam/attempt';
import { programme } from './data';
import { objectivesOfCourse } from './flow';

/**
 * How one training teaches, in numbers that can be acted on.
 *
 * Every figure is a median and carries the number of people it came from: a
 * mean of eleven people is mostly about one of them. Under twenty people it
 * is said to be a small sample, and it is still shown, because the first
 * twenty are exactly whom a new training is put right for.
 */
export const SMALL_SAMPLE = 20;

export interface Figure {
  /** Null when there was nobody to count. */
  value: number | null;
  people: number;
}

export function median(values: readonly number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const high = sorted[middle] ?? 0;
  return sorted.length % 2 ? high : ((sorted[middle - 1] ?? 0) + high) / 2;
}

const figure = (values: readonly number[]): Figure => {
  const value = median(values);
  return { value: value === null ? null : Math.round(value), people: values.length };
};

export interface QuestionLine {
  key: string;
  prompt: string;
  /** Per cent of those who got it that answered it right. */
  right: number;
  people: number;
}

/** Each question with how many got it right, over all closed attempts. */
export function questionLines(attempts: readonly AttemptRow[]): QuestionLine[] {
  const lines = new Map<string, { prompt: string; right: number; people: number }>();
  for (const attempt of attempts) {
    const { results } = gradeOf(attempt);
    askedOf(attempt).forEach((question, at) => {
      const result = results[at];
      if (!result || result.waiting) return;
      const key = String(question.id);
      const line = lines.get(key) ?? { prompt: question.prompt, right: 0, people: 0 };
      line.people += 1;
      if (result.correct) line.right += 1;
      lines.set(key, line);
    });
  }
  return [...lines].map(([key, line]) => ({
    key,
    prompt: line.prompt,
    right: Math.round((line.right / line.people) * 100),
    people: line.people,
  }));
}

export interface ObjectiveLine {
  id: number;
  statement: string;
  before: Figure;
  after: Figure;
  /** The median of each person's own difference, not of the two medians. */
  gain: Figure;
  month: Figure;
}

export function objectiveLines(
  objectives: readonly { id: number; statement: string }[],
  people: readonly {
    before: AttemptRow | null;
    after: AttemptRow | null;
    month: AttemptRow | null;
  }[],
): ObjectiveLine[] {
  const of = (attempt: AttemptRow | null, id: number) =>
    attempt ? objectivesOf(attempt).find((one) => one.id === id)?.percent : undefined;
  const numbers = (values: (number | undefined)[]) =>
    values.filter((one): one is number => one !== undefined);
  return objectives.map(({ id, statement }) => ({
    id,
    statement,
    before: figure(numbers(people.map((one) => of(one.before, id)))),
    after: figure(numbers(people.map((one) => of(one.after, id)))),
    gain: figure(
      numbers(
        people.map((one) => {
          const before = of(one.before, id);
          const after = of(one.after, id);
          return before === undefined || after === undefined ? undefined : after - before;
        }),
      ),
    ),
    month: figure(numbers(people.map((one) => of(one.month, id)))),
  }));
}

export interface TrainingReport {
  id: number;
  title: string;
  enrolled: number;
  started: number;
  completed: number;
  lessons: { title: string; done: number }[];
  exam: Figure;
  examFirst: Figure;
  month: Figure;
  objectives: ObjectiveLine[];
  hardest: QuestionLine[];
  tooEasy: QuestionLine[];
  surveys: {
    end: { yes: number; partly: number; no: number };
    work: { yes: number; partly: number; no: number };
    said: { when: 'end' | 'work'; obstacle: string | null; example: string | null }[];
  };
}

const TOO_EASY = 95;

export async function trainingReport(
  payload: BasePayload,
  courseId: number,
): Promise<TrainingReport | null> {
  const course = await payload
    .findByID({
      collection: 'courses',
      id: courseId,
      locale: DEFAULT_LOCALE,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null);
  if (!course) return null;
  const all = { pagination: false, depth: 0, overrideAccess: true } as const;
  const [plan, objectives, enrolments, attempts, followUps, surveys] = await Promise.all([
    programme(courseId, DEFAULT_LOCALE),
    objectivesOfCourse(payload, courseId, DEFAULT_LOCALE),
    payload.find({
      collection: 'enrolments',
      where: { and: [{ course: { equals: courseId } }, { status: { not_equals: 'cancelled' } }] },
      ...all,
    }),
    payload.find({
      collection: 'testAttempts',
      where: {
        and: [
          { course: { equals: courseId } },
          { status: { in: ['submitted', 'accepted'] } },
          { use: { in: ['exam', 'diagnostic', 'followUp'] } },
        ],
      },
      sort: 'submittedAt',
      ...all,
    }),
    payload.find({ collection: 'followUps', where: { course: { equals: courseId } }, ...all }),
    payload.find({
      collection: 'courseSurveys',
      where: { course: { equals: courseId } },
      sort: '-createdAt',
      ...all,
    }),
  ]);
  const ids = enrolments.docs.map((one) => one.id);
  const progress = ids.length
    ? await payload.find({
        collection: 'lessonProgress',
        where: { enrolment: { in: ids } },
        ...all,
      })
    : { docs: [] };

  const rows = attempts.docs as unknown as AttemptRow[];
  const answered = (row: AttemptRow) => Object.keys(answersOf(row)).length > 0;
  const lastFollowUp = Math.max(0, ...followUps.docs.map((one) => Number(one.day)));
  const lastIds = new Set(
    followUps.docs
      .filter((one) => Number(one.day) === lastFollowUp)
      .map((one) => relationId(one.attempt)),
  );
  const people = ids.map((id) => {
    const own = rows.filter((row) => relationId(row.enrolment) === id);
    const exams = own.filter((row) => row.use === 'exam');
    return {
      before: own.find((row) => row.use === 'diagnostic') ?? null,
      after: [...exams].sort((a, b) => Number(b.score ?? 0) - Number(a.score ?? 0))[0] ?? null,
      first: exams[0] ?? null,
      month: own.find((row) => row.use === 'followUp' && lastIds.has(Number(row.id))) ?? null,
    };
  });
  const scores = (list: (AttemptRow | null)[]) =>
    list.flatMap((one) => (typeof one?.score === 'number' ? [one.score] : []));

  const done = new Map<number, Set<number>>();
  const started = new Set<number>();
  for (const row of progress.docs) {
    const enrolment = relationId(row.enrolment);
    const lesson = relationId(row.lesson);
    if (enrolment === null || lesson === null) continue;
    started.add(enrolment);
    if (row.completedAt) done.set(lesson, (done.get(lesson) ?? new Set()).add(enrolment));
  }

  const lines = questionLines(rows.filter((row) => row.use === 'exam' && answered(row)));
  const count = (kind: 'end' | 'work', field: 'worth' | 'used') => {
    const of = surveys.docs.filter((one) => one.kind === kind);
    return {
      yes: of.filter((one) => one[field] === 'yes').length,
      partly: of.filter((one) => one[field] === 'partly').length,
      no: of.filter((one) => one[field] === 'no').length,
    };
  };

  return {
    id: courseId,
    title: course.title,
    enrolled: ids.length,
    started: started.size,
    completed: enrolments.docs.filter((one) => one.status === 'completed').length,
    lessons: plan.lessons.map((lesson) => ({
      title: lesson.title,
      done: done.get(Number(lesson.id))?.size ?? 0,
    })),
    exam: figure(scores(people.map((one) => one.after))),
    examFirst: figure(scores(people.map((one) => one.first))),
    month: figure(scores(people.map((one) => one.month))),
    objectives: objectiveLines(objectives, people),
    hardest: [...lines].sort((a, b) => a.right - b.right).slice(0, 10),
    tooEasy: lines.filter((one) => one.right >= TOO_EASY).slice(0, 20),
    surveys: {
      end: count('end', 'worth'),
      work: count('work', 'used'),
      said: surveys.docs
        .filter((one) => one.obstacle ?? one.example)
        .slice(0, 50)
        .map((one) => ({
          when: one.kind,
          obstacle: one.obstacle ?? null,
          example: one.example ?? null,
        })),
    },
  };
}

/** The same figures for a spreadsheet, a line each. */
export function reportCsv(report: TrainingReport): string {
  const cell = (value: string | number | null) => {
    const text = value === null ? '' : String(value);
    // A cell that starts like a formula is run by a spreadsheet.
    const safe = /^[=+\-@\t]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  const rows: (string | number | null)[][] = [
    ['Šta', 'Na šta se odnosi', 'Vrednost', 'Broj ljudi'],
    ['Upisano', report.title, report.enrolled, report.enrolled],
    ['Počelo', report.title, report.started, report.enrolled],
    ['Završilo', report.title, report.completed, report.enrolled],
    ...report.lessons.map((one) => ['Lekciju završilo', one.title, one.done, report.enrolled]),
    [
      'Ispit, prvi pokušaj, medijana %',
      report.title,
      report.examFirst.value,
      report.examFirst.people,
    ],
    ['Ispit, najbolji pokušaj, medijana %', report.title, report.exam.value, report.exam.people],
    ['Posle mesec dana, medijana %', report.title, report.month.value, report.month.people],
    ...report.objectives.flatMap((one) => [
      ['Pre obuke, medijana %', one.statement, one.before.value, one.before.people],
      ['Na ispitu, medijana %', one.statement, one.after.value, one.after.people],
      ['Napredak, medijana', one.statement, one.gain.value, one.gain.people],
      ['Posle mesec dana, medijana %', one.statement, one.month.value, one.month.people],
    ]),
    ...report.hardest.map((one) => ['Najteža pitanja, tačno %', one.prompt, one.right, one.people]),
    ...report.tooEasy.map((one) => ['Prelaka pitanja, tačno %', one.prompt, one.right, one.people]),
    ...report.surveys.said.map((one) => [
      one.when === 'end' ? 'Anketa na kraju' : 'Anketa posle mesec dana',
      [one.obstacle, one.example].filter(Boolean).join(' / '),
      null,
      1,
    ]),
  ];
  return `\uFEFF${rows.map((row) => row.map(cell).join(';')).join('\r\n')}\r\n`;
}

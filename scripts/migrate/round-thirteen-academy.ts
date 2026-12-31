import type { Payload } from 'payload';
import { DEFAULT_LOCALE, LOCALES } from '../../src/lib/i18n/locales';
import { relationId } from '../../src/lib/payload/ids';
import { DEFAULT_PASS_MARK } from '../../src/lib/academy/model';
import type { AskedQuestion, PoolQuestion } from '../../src/lib/academy/exam/draw';

/**
 * The Akademija by the method, on a database that already has one.
 *
 * Three things that stood inside something else get a row of their own: what
 * a training teaches, the questions of a test, and what each old attempt was
 * actually asked. Nothing is taken away from where it was. Run again, it
 * finds its own work and does nothing.
 */
type Row = Record<string, unknown> & { id: number };

const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
const said = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

export async function academyByTheMethod(payload: Payload): Promise<void> {
  const goals = await outcomesToObjectives(payload);
  const questions = await questionsToBank(payload);
  const attempts = await attemptsGetTheirQuestions(payload);
  payload.logger.info(
    `Akademija: ${String(goals)} ciljeva, ${String(questions)} pitanja u banci, ` +
      `${String(attempts.version)} pokušaja sa pitanjima iz tadašnje verzije, ` +
      `${String(attempts.unknown)} kod kojih to ne može da se utvrdi`,
  );
}

const everything = { pagination: false, depth: 0, overrideAccess: true } as const;

/** Rows from before the method have no objective, no feedback, no expert. */
const before = () => ({ beforeTheMethod: true, skipRevalidate: true });

async function outcomesToObjectives(payload: Payload): Promise<number> {
  const courses = await payload.find({
    collection: 'courses',
    locale: 'all',
    draft: true,
    ...everything,
  });
  let made = 0;
  for (const course of courses.docs as unknown as Row[]) {
    const there = await payload.count({
      collection: 'objectives',
      where: { course: { equals: course.id } },
      overrideAccess: true,
    });
    if (there.totalDocs) continue;
    for (const row of list(course.outcomes)) {
      const words = row.text as Record<string, unknown> | string | null;
      const inLocale = (locale: string) =>
        said(typeof words === 'string' ? words : words?.[locale]);
      const statement = inLocale(DEFAULT_LOCALE);
      if (!statement) continue;
      const goal = await payload.create({
        collection: 'objectives',
        locale: DEFAULT_LOCALE,
        data: { course: course.id, statement: lowerFirst(statement) },
        overrideAccess: true,
        context: before(),
      });
      made += 1;
      for (const locale of LOCALES.filter((one) => one !== DEFAULT_LOCALE)) {
        const other = inLocale(locale);
        if (!other || other === statement) continue;
        await payload.update({
          collection: 'objectives',
          id: goal.id,
          locale,
          data: { statement: other },
          overrideAccess: true,
          context: before(),
        });
      }
    }
  }
  return made;
}

const lowerFirst = (value: string) => value.charAt(0).toLocaleLowerCase('sr') + value.slice(1);

/** The training a test belongs to: its own link, or the one that ends in it. */
async function courseOf(payload: Payload, test: Row): Promise<number | null> {
  const own = relationId(test.course);
  if (own !== null) return own;
  const found = await payload.find({
    collection: 'courses',
    where: { finalTest: { equals: test.id } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  });
  return found.docs[0]?.id ?? null;
}

async function questionsToBank(payload: Payload): Promise<number> {
  const tests = (await payload.find({ collection: 'tests', draft: true, ...everything }))
    .docs as unknown as Row[];
  const perCourse = new Map<number, number>();
  const courses = new Map<number, number | null>();
  for (const test of tests) {
    const course = await courseOf(payload, test);
    courses.set(test.id, course);
    if (course !== null) perCourse.set(course, (perCourse.get(course) ?? 0) + 1);
  }

  let made = 0;
  for (const test of tests) {
    const old = list(test.questions).filter((one) => said(one.prompt));
    const course = courses.get(test.id) ?? null;
    if (!old.length) continue;
    if (course === null) {
      payload.logger.warn(
        `Akademija: test „${said(test.title)}” ne pripada nijednoj obuci, pa mu pitanja nisu preneta u banku`,
      );
      continue;
    }
    const bank = await payload.find({
      collection: 'questions',
      where: { and: [{ course: { equals: course } }, { use: { equals: 'exam' } }] },
      ...everything,
    });
    const known = new Set(bank.docs.map((one) => said(one.prompt)));
    const ids: number[] = [];
    for (const one of old) {
      if (known.has(said(one.prompt))) continue;
      const row = await payload.create({
        collection: 'questions',
        locale: DEFAULT_LOCALE,
        data: {
          course,
          use: 'exam',
          type: one.type as 'single',
          prompt: said(one.prompt),
          points: Number(one.points ?? 1),
          options: list(one.options).map((option) => ({
            text: said(option.text),
            correct: option.correct === true,
          })),
          answerNumber: typeof one.answerNumber === 'number' ? one.answerNumber : null,
          tolerance: Number(one.tolerance ?? 0),
          accepted: list(one.accepted).map((answer) => ({ text: said(answer.text) })),
          explanation: said(one.explanation) || null,
          _status: 'published',
        },
        overrideAccess: true,
        context: before(),
      });
      ids.push(row.id);
      made += 1;
    }
    // Two tests of one training kept their questions apart, so they still do.
    if (ids.length && (perCourse.get(course) ?? 0) > 1) {
      await payload.db.updateOne({ collection: 'tests', id: test.id, data: { bank: ids } });
    }
  }
  return made;
}

interface OldTest {
  questions: Record<string, unknown>[];
  passMark: number | null;
}

/** The old question, with the ids and the feedback it never had left out. */
function asQuestion(row: Record<string, unknown>, id: number | null): PoolQuestion {
  return {
    id,
    version: null,
    type: row.type as PoolQuestion['type'],
    prompt: said(row.prompt),
    points: Number(row.points ?? 0),
    options: list(row.options).map((one) => ({
      text: said(one.text),
      correct: one.correct === true,
      feedback: null,
    })),
    answerNumber: typeof row.answerNumber === 'number' ? row.answerNumber : null,
    tolerance: typeof row.tolerance === 'number' ? row.tolerance : null,
    accepted: list(row.accepted).map((one) => ({ text: said(one.text) })),
    items: [],
    pairs: [],
    explanation: said(row.explanation) || null,
    objective: null,
    situation: null,
    document: null,
  };
}

/** What was drawn, written out. Null when the test it points at has changed. */
export function writtenOut(
  drawn: unknown,
  questions: readonly Record<string, unknown>[],
  bankId: (prompt: string) => number | null,
): { asked: AskedQuestion[]; whole: boolean } {
  let whole = true;
  const asked = list(drawn).flatMap((one): AskedQuestion[] => {
    const row = questions[Number(one.index)];
    const shown = Array.isArray(one.options) ? (one.options as number[]) : [];
    const options = list(row?.options).length;
    if (!row || shown.length !== options || shown.some((at) => at < 0 || at >= options)) {
      whole = false;
    }
    if (!row) return [];
    const question = asQuestion(row, bankId(said(row.prompt)));
    return [{ ...question, shown: shown.filter((at) => at >= 0 && at < options) }];
  });
  return { asked, whole };
}

async function attemptsGetTheirQuestions(
  payload: Payload,
): Promise<{ version: number; unknown: number }> {
  const found = (await payload.find({
    collection: 'testAttempts',
    where: { asked: { exists: false } },
    ...everything,
  })) as unknown as { docs: Row[] };
  const count = { version: 0, unknown: 0 };
  const bank = new Map<number, Map<string, number>>();

  for (const attempt of found.docs) {
    if (!Array.isArray(attempt.drawn)) continue;
    const testId = relationId(attempt.test);
    const test = testId
      ? ((await payload
          .findByID({ collection: 'tests', id: testId, depth: 0, overrideAccess: true })
          .catch(() => null)) as unknown as Row | null)
      : null;
    const at = String(attempt.startedAt ?? '');
    const then = test ? await testAt(payload, test, at) : null;
    const course = test ? await courseOf(payload, test) : null;
    if (course !== null && !bank.has(course)) {
      const rows = await payload.find({
        collection: 'questions',
        where: { and: [{ course: { equals: course } }, { use: { equals: 'exam' } }] },
        ...everything,
      });
      bank.set(course, new Map(rows.docs.map((one) => [said(one.prompt), one.id])));
    }
    const ids = course === null ? undefined : bank.get(course);
    const { asked, whole } = writtenOut(
      attempt.drawn,
      then?.test.questions ?? [],
      (prompt) => ids?.get(prompt) ?? null,
    );
    const from = then?.sure && whole ? 'version' : 'unknown';
    count[from] += 1;
    // Past the hooks and with the old date: nothing about the attempt itself
    // has changed, and its score is left exactly as it was given.
    await payload.db.updateOne({
      collection: 'testAttempts',
      id: attempt.id,
      data: {
        asked,
        askedFrom: from,
        passMark: then?.test.passMark ?? DEFAULT_PASS_MARK,
        use: 'exam',
        ...(course === null ? {} : { course }),
        updatedAt: attempt.updatedAt,
      },
    });
  }
  return count;
}

/** The test as it stood at a moment, and whether that is certain. */
async function testAt(
  payload: Payload,
  test: Row,
  at: string,
): Promise<{ test: OldTest; sure: boolean }> {
  const plain = (row: Record<string, unknown>): OldTest => ({
    questions: list(row.questions),
    passMark: typeof row.passMark === 'number' ? row.passMark : null,
  });
  const found = await payload.findVersions({
    collection: 'tests',
    where: {
      and: [
        { parent: { equals: test.id } },
        { 'version._status': { equals: 'published' } },
        { updatedAt: { less_than_equal: at } },
      ],
    },
    sort: '-updatedAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const version = found.docs[0]?.version;
  if (version) return { test: plain(version as unknown as Row), sure: true };
  const unchanged = Date.parse(String(test.updatedAt)) <= Date.parse(at);
  return { test: plain(test), sure: unchanged };
}

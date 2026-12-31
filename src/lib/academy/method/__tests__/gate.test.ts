import { describe, expect, it } from 'vitest';
import { courseGaps, lessonGaps, questionGaps, refusal, stops, type CourseParts } from '../gate';
import {
  FREE_QUESTIONS,
  GOALS,
  PAID_QUESTIONS,
  type Goal,
} from '../../../../../scripts/seed/academy-bank';

/**
 * The gate, one gap at a time: a training that has everything passes, and
 * each thing taken away is named in words an editor understands.
 */
type Row = Record<string, unknown>;

const good = { text: 'da', correct: true, feedback: 'Tako je.' };
const bad = { text: 'ne', correct: false, feedback: 'Nije.' };

const question = (id: number, use: string, extra: Row = {}): Row => ({
  id,
  use,
  type: 'single',
  prompt: `Pitanje ${String(id)}`,
  objective: 1,
  options: [good, bad],
  _status: 'published',
  ...extra,
});

const lesson = (extra: Row = {}): Row => ({
  id: 5,
  title: 'Prva',
  type: 'concept',
  objective: 1,
  body: [{ blockType: 'lessonNote', tone: 'counterexample' }, { blockType: 'lessonQuestions' }],
  ...extra,
});

const whole = (extra: Partial<CourseParts> = {}): CourseParts => ({
  course: {
    id: 9,
    outcome: 'Posle ovoga umete da pročitate bilans.',
    reviewBy: '2027-12-01',
    responsible: 3,
    pricing: 'free',
    finalTest: 4,
    pilot: [{ name: 'Proba' }],
  },
  objectives: [{ id: 1, statement: 'pročitate bilans' }],
  lessons: [lesson()],
  questions: [
    question(1, 'practice'),
    question(2, 'practice'),
    question(3, 'exam'),
    question(4, 'exam'),
    question(5, 'exam'),
    question(6, 'diagnostic'),
    question(7, 'followUp'),
  ],
  cases: [],
  ...extra,
});

const said = (parts: CourseParts) => courseGaps(parts).map((one) => one.what);

describe('the publishing gate', () => {
  it('says nothing about a training that has everything', () => {
    expect(courseGaps(whole())).toEqual([]);
  });

  it('asks for an amount that exists and that somebody has checked', () => {
    const text = (words: string) => ({
      blockType: 'lessonText',
      body: { root: { children: [{ children: [{ text: words }] }] } },
    });
    const withText = (words: string, extra: Row = {}) => {
      const body = [text(words), ...(lesson().body as Row[])];
      return whole({
        lessons: [lesson({ body, ...extra })],
        amounts: new Map([
          ['dnevnica', { written: '3.471 dinar', unread: false }],
          ['prevoz', { written: '5.782 dinara', unread: true }],
        ]),
      });
    };
    expect(said(withText('Dnevnica je {{iznos:dnevnica}}.'))).toEqual([]);
    expect(said(withText('Prevoz je {{iznos:prevoz}}.')).join()).toMatch(/prevoz.*nije potvrđen/);
    expect(said(withText('Poklon je {{iznos:poklon}}.')).join()).toMatch(/poklon.*ne postoji/);
    const rule = {
      statesRule: true,
      legalSources: [1],
      effectiveFrom: '2027-01-01',
      verifiedOn: '2027-01-02',
      reviewBy: '2027-12-01',
      verifiedBy: 3,
    };
    const typed = courseGaps(withText('Dnevnica je 3.471 dinar.', rule));
    expect(typed.map((one) => one.level)).toEqual(['warn']);
    // A made-up amount in an example is not a rule.
    expect(courseGaps(withText('Račun je 120.000 dinara.'))).toEqual([]);
  });

  it('does not publish a long recording without chapters', () => {
    const video = (minutes: number, chapters: Row[] = []) =>
      courseGaps(
        whole({
          lessons: [
            lesson({
              body: [
                { blockType: 'lessonVideo', video: 8, transcript: 'Tekst.', chapters },
                ...(lesson().body as Row[]),
              ],
            }),
          ],
          videos: [{ id: '8', title: 'Snimak', minutes, captions: true }],
        }),
      ).map((one) => one.level);
    expect(video(6)).toEqual(['warn']);
    expect(video(45)).toEqual(['warn', 'block']);
    expect(video(45, [{ at: 0, title: 'Uvod' }])).toEqual(['warn']);
  });

  it.each([
    ['outcome', 'Naučite bilans.', /počinje sa „Posle ovoga umete da/],
    ['outcome', '', /šta polaznik posle obuke ume/],
    ['reviewBy', null, /ponovo da se pregleda/],
    ['responsible', null, /ko odgovara za sadržaj/],
    ['pricing', 'paid', /koliko dugo traje pristup/],
  ])('names a missing %s', (field, value, words) => {
    const parts = whole();
    expect(said({ ...parts, course: { ...parts.course, [field]: value } })).toEqual([
      expect.stringMatching(words),
    ]);
  });

  it('counts the published questions of every objective', () => {
    const parts = whole();
    const less = parts.questions.filter((one) => one.id !== 2 && one.id !== 5);
    expect(said({ ...parts, questions: less })).toEqual([
      expect.stringMatching(/za vežbu ima 1, treba bar 2/),
      expect.stringMatching(/za ispit ima 2, treba bar 3/),
    ]);
  });

  it('leaves the exam alone where there is no exam', () => {
    const parts = whole();
    expect(
      said({
        ...parts,
        course: { ...parts.course, finalTest: null },
        questions: parts.questions.filter((one) => one.use !== 'exam'),
      }),
    ).toEqual([]);
  });

  it('finds an exam question that was already asked in practice', () => {
    const parts = whole();
    const twice = parts.questions.map((one) =>
      one.id === 3 ? { ...one, prompt: '  PITANJE 1 ' } : one,
    );
    expect(said({ ...parts, questions: twice })).toEqual([
      expect.stringMatching(/Pitanje sa ispita .* stoji i ovde/),
    ]);
  });

  it('wants a word for every answer, right or wrong', () => {
    const gaps = questionGaps(question(1, 'exam', { options: [good, { ...bad, feedback: ' ' }] }));
    expect(gaps.map((one) => one.what)).toEqual(['Pitanje: drugi odgovor nema objašnjenje']);
    expect(gaps[0]?.href).toBe('/admin/collections/questions/1');
  });

  it('wants the source, the dates and the person behind a rule', () => {
    const gaps = lessonGaps(lesson({ type: 'regulatoryChange' }));
    expect(gaps.filter((one) => one.level !== 'warn').map((one) => one.what)).toEqual([
      expect.stringMatching(/izvor, datum od kada propis važi, datum provere, rok/),
      expect.stringMatching(/ne piše ko je proverio propis/),
    ]);
    const full = lesson({
      type: 'regulatoryChange',
      legalSources: [1],
      effectiveFrom: '2027-01-01',
      verifiedOn: '2027-01-02',
      reviewBy: '2027-06-01',
      verifiedBy: 1,
    });
    expect(lessonGaps(full)).toEqual([]);
  });

  it('lets nobody skip the expert, and lets a reason skip the rest', () => {
    const parts = whole();
    const gaps = courseGaps({
      ...parts,
      course: { ...parts.course, reviewBy: null },
      lessons: [lesson({ needsExpertReview: true })],
    });
    expect(stops(gaps, '')).toHaveLength(2);
    const left = stops(gaps, 'Rok pregleda dogovaramo u ponedeljak.');
    expect(left.map((one) => one.level)).toEqual(['expert']);
  });

  it('is not held back by a question that is only a draft', () => {
    const parts = whole();
    const draft = question(8, 'exam', { needsExpertReview: true, options: [], _status: 'draft' });
    expect(said({ ...parts, questions: [...parts.questions, draft] })).toEqual([]);
  });

  it('writes a refusal that can be worked through', () => {
    const gaps = Array.from({ length: 15 }, (_, at) => ({
      level: 'block' as const,
      what: `stvar ${String(at)}`,
    }));
    const text = refusal(gaps, 'Obuka');
    expect(text.split('\n')).toHaveLength(14);
    expect(text).toContain('još ne može da se objavi');
    expect(text).toContain('… i još 3');
  });
});

describe('the sample trainings', () => {
  it.each([
    ['free', FREE_QUESTIONS],
    ['paid', PAID_QUESTIONS],
  ])('ask by the method: %s', (_name, questions) => {
    const goals = [...new Set(questions.map((one) => one.goal))];
    for (const goal of goals) {
      expect(GOALS[goal as Goal].statement).toBeTruthy();
      const of = (use: string) =>
        questions.filter((one) => one.goal === goal && one.use === use).length;
      expect(of('practice'), goal).toBeGreaterThanOrEqual(2);
      expect(of('exam'), goal).toBeGreaterThanOrEqual(3);
    }
    for (const one of questions) {
      const gaps = questionGaps({ ...one, objective: 1 }).filter((gap) => gap.level !== 'expert');
      expect(gaps, one.prompt).toEqual([]);
    }
    const prompts = questions.map((one) => one.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
  });
});

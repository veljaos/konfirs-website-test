import { OUTCOME_OPENING, QUESTION_USE_LABELS, type LessonType, type QuestionType } from '../model';
import { amountKeys, type Amounts } from '@/lib/calculators/amounts';
import { foldAnswer } from '../exam/grade';

/**
 * What stands between a text and the public.
 *
 * The method is kept by the site and not by memory: this is the whole list,
 * in the words an editor reads, each with the place where it is put right.
 * It is pure, so the hook that refuses to publish and the panel that shows
 * what is missing can never disagree.
 *
 * `expert` cannot be skipped by anybody. `block` can, by an administrator
 * who writes why. `warn` stops nothing.
 */
export interface Gap {
  level: 'expert' | 'block' | 'warn';
  what: string;
  href?: string;
}

type Row = Record<string, unknown>;

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const list = (value: unknown): Row[] => (Array.isArray(value) ? (value as Row[]) : []);
const idOf = (value: unknown): string =>
  value === null || value === undefined
    ? ''
    : String(typeof value === 'object' ? ((value as Row).id ?? '') : value);
const at = (collection: string, id: unknown) =>
  id ? `/admin/collections/${collection}/${idOf(id)}` : undefined;
const short = (value: string) => (value.length > 70 ? `${value.slice(0, 70)}…` : value);

const ORDINALS = ['prvi', 'drugi', 'treći', 'četvrti', 'peti', 'šesti', 'sedmi', 'osmi'];
const ordinal = (index: number) => ORDINALS[index] ?? `${String(index + 1)}.`;

const EXPERT = 'čeka stručnu proveru, pa ne može da se objavi';

/**
 * An amount that changes every year is named and not typed. One the table
 * does not have, or has and nobody checked, would reach a reader.
 */
function amountGaps(value: unknown, amounts: Amounts | undefined): string[] {
  if (!amounts) return [];
  return amountKeys(value).flatMap((key) => {
    const one = amounts.get(key);
    if (!one) return [`iznos „${key}” ne postoji u Vrednostima za kalkulatore`];
    return one.unread ? [`iznos „${key}” još nije potvrđen u Vrednostima za kalkulatore`] : [];
  });
}

/** An amount typed by hand: a number and a currency or a percentage. */
const TYPED = /\d[\d.,]*\s*(?:dinar|din\b|rsd\b|evr|%)/iu;

/** Everything one question lacks. `name` is how the list calls it. */
export function questionGaps(question: Row, name = 'Pitanje', amounts?: Amounts): Gap[] {
  const href = at('questions', question.id);
  const out: Gap[] = [];
  const block = (what: string) => out.push({ level: 'block', what: `${name}: ${what}`, href });
  const type = text(question.type) as QuestionType;

  if (question.needsExpertReview) out.push({ level: 'expert', what: `${name} ${EXPERT}`, href });
  if (!idOf(question.objective)) block('nije izabran cilj koji proverava');
  amountGaps(question, amounts).forEach(block);

  if (type === 'single' || type === 'multiple') {
    const options = list(question.options);
    if (options.length < 2) block('treba bar dva ponuđena odgovora');
    options.forEach((option, index) => {
      if (!text(option.feedback)) block(`${ordinal(index)} odgovor nema objašnjenje`);
    });
    const right = options.filter((option) => option.correct === true).length;
    if (options.length && right === 0) block('nijedan odgovor nije označen kao tačan');
    if (type === 'single' && right > 1) block('ima više tačnih odgovora, a traži jedan');
  } else {
    if (!text(question.explanation)) block('nema objašnjenje rešenja');
    if (type === 'number' && typeof question.answerNumber !== 'number') {
      block('nije upisan tačan broj');
    }
    if (type === 'text' && !list(question.accepted).length) block('nema nijedan prihvaćen odgovor');
    if (type === 'order' && list(question.items).length < 2) block('treba bar dva koraka');
    if (type === 'match' || type === 'classify') {
      if (list(question.pairs).length < 2) block('treba bar dva para');
      const groups = new Set(list(question.pairs).map((pair) => text(pair.right)));
      if (list(question.pairs).length > 1 && groups.size < 2) block('sve stavke su u istoj grupi');
    }
  }
  return out;
}

export function caseGaps(row: Row, name = 'Slučaj', amounts?: Amounts): Gap[] {
  const href = at('cases', row.id);
  const out: Gap[] = [];
  const block = (what: string) => out.push({ level: 'block', what: `${name}: ${what}`, href });
  if (row.needsExpertReview) out.push({ level: 'expert', what: `${name} ${EXPERT}`, href });
  if (!idOf(row.objective)) block('nije izabran cilj');
  amountGaps(row, amounts).forEach(block);
  if (!text(row.solution)) block('nema rešenje');
  if (!text(row.reasoning)) block('nema objašnjenje kako se do rešenja dolazi');
  if (row.supportLevel === 'partial' && !text(row.startOfReasoning)) {
    block('delimično rešen slučaj nema početak rešenja');
  }
  return out;
}

/** What a recording is known to have. */
export interface VideoFacts {
  id: string;
  title: string;
  minutes: number;
  captions: boolean;
}

const VIDEO_WARNING_MINUTES = 10;
const CHAPTERS_FROM_MINUTES = 5;

export function lessonGaps(
  lesson: Row,
  videos: readonly VideoFacts[] = [],
  amounts?: Amounts,
): Gap[] {
  const href = at('lessons', lesson.id);
  const name = `Lekcija „${short(text(lesson.title))}”`;
  const out: Gap[] = [];
  const block = (what: string) => out.push({ level: 'block', what: `${name}: ${what}`, href });
  const warn = (what: string) => out.push({ level: 'warn', what: `${name}: ${what}`, href });
  const type = text(lesson.type) as LessonType | '';
  const body = list(lesson.body);
  const has = (...slugs: string[]) => body.some((one) => slugs.includes(String(one.blockType)));

  if (lesson.needsExpertReview) out.push({ level: 'expert', what: `${name} ${EXPERT}`, href });
  if (!type) block('nije izabrana vrsta lekcije');
  if (!idOf(lesson.objective)) block('nije izabran cilj');

  amountGaps(body, amounts).forEach(block);

  if (type === 'regulatoryChange' || lesson.statesRule === true) {
    if (
      body.some((one) => one.blockType === 'lessonText' && TYPED.test(JSON.stringify(one.body)))
    ) {
      warn(
        'u tekstu je iznos upisan rukom. Ako se menja svake godine, upišite {{iznos:ključ}}, a ključ je na strani Vrednosti kroz vreme',
      );
    }
    const lacks: string[] = [];
    if (!(Array.isArray(lesson.legalSources) && lesson.legalSources.length)) lacks.push('izvor');
    if (!lesson.effectiveFrom) lacks.push('datum od kada propis važi');
    if (!lesson.verifiedOn) lacks.push('datum provere');
    if (!lesson.reviewBy) lacks.push('rok za sledeći pregled');
    if (lacks.length) block(`navodi propis, a nema: ${lacks.join(', ')}`);
    // Who stands behind a rule is part of the expert check, so it is not
    // something a reason can replace.
    if (!idOf(lesson.verifiedBy)) {
      out.push({ level: 'expert', what: `${name}: ne piše ko je proverio propis`, href });
    }
  }

  for (const one of body.filter((row) => row.blockType === 'lessonCheck')) {
    list(one.options).forEach((option, index) => {
      if (!text(option.feedback)) {
        block(`provera „${short(text(one.prompt))}”, ${ordinal(index)} odgovor nema objašnjenje`);
      }
    });
  }

  for (const one of body.filter((row) => row.blockType === 'lessonVideo')) {
    const video = videos.find((row) => row.id === idOf(one.video));
    if (!text(one.transcript)) block('snimak nema ispisan tekst');
    if (video && !video.captions) block(`snimak „${video.title}” nema titl`);
    if (video && video.minutes > VIDEO_WARNING_MINUTES) {
      warn(`snimak traje ${String(Math.round(video.minutes))} minuta, a cilj je do 8`);
    }
    if (video && video.minutes > CHAPTERS_FROM_MINUTES && !list(one.chapters).length) {
      // A long recording is a live seminar, and nobody finds anything in one
      // without them.
      if (video.minutes > VIDEO_WARNING_MINUTES) block('snimak duži od 10 minuta nema poglavlja');
      else warn('snimak duži od 5 minuta nema poglavlja');
    }
  }

  if (type && !has('lessonCheck', 'lessonQuestions', 'lessonCase', 'lessonCommit')) {
    warn('nema vežbu');
  }
  if (
    type === 'concept' &&
    !body.some((one) => one.blockType === 'lessonNote' && one.tone === 'counterexample')
  ) {
    warn('pojam nema suprotan primer');
  }
  return out;
}

export interface CourseParts {
  course: Row;
  lessons: readonly Row[];
  objectives: readonly Row[];
  questions: readonly Row[];
  cases: readonly Row[];
  videos?: readonly VideoFacts[];
  /** What a text may name, as it applies today. */
  amounts?: Amounts;
}

const PRACTICE_PER_OBJECTIVE = 2;
const EXAM_PER_OBJECTIVE = 3;
const CASES_PER_DECISION = 4;

/** Everything a training lacks before it may be offered. */
export function courseGaps(parts: CourseParts): Gap[] {
  const { course, lessons, objectives, questions, cases } = parts;
  const href = at('courses', course.id);
  const out: Gap[] = [];
  const block = (what: string, link = href) => out.push({ level: 'block', what, href: link });
  const warn = (what: string, link = href) => out.push({ level: 'warn', what, href: link });

  if (course.needsExpertReview) {
    out.push({ level: 'expert', what: `Obuka ${EXPERT}`, href });
  }
  const outcome = text(course.outcome);
  if (!outcome) block('Nije napisano šta polaznik posle obuke ume');
  else if (!outcome.toLowerCase().startsWith(OUTCOME_OPENING.toLowerCase())) {
    block(`Ishod obuke počinje sa „${OUTCOME_OPENING}…”`);
  }
  if (!course.reviewBy) block('Nije upisano do kada obuka treba ponovo da se pregleda');
  if (!idOf(course.responsible)) block('Nije upisano ko odgovara za sadržaj');
  if (course.pricing === 'paid' && !text(course.accessNote)) {
    block('Obuka se plaća, a ne piše koliko dugo traje pristup');
  }

  if (!objectives.length) block('Nema nijedan cilj');
  if (!lessons.length) block('Nema nijednu lekciju');
  for (const lesson of lessons) out.push(...lessonGaps(lesson, parts.videos, parts.amounts));

  const exam = Boolean(idOf(course.finalTest));
  const live = questions.filter((one) => one._status !== 'draft');
  const forUse = (objective: unknown, use: string) =>
    live.filter((one) => idOf(one.objective) === idOf(objective) && one.use === use).length;

  for (const goal of objectives) {
    const name = `Cilj „${short(text(goal.statement))}”`;
    const link = at('objectives', goal.id);
    const practice = forUse(goal.id, 'practice');
    if (practice < PRACTICE_PER_OBJECTIVE) {
      block(
        `${name}: objavljenih pitanja za vežbu ima ${String(practice)}, treba bar ${String(PRACTICE_PER_OBJECTIVE)}`,
        link,
      );
    }
    const onExam = forUse(goal.id, 'exam');
    if (exam && onExam < EXAM_PER_OBJECTIVE) {
      block(
        `${name}: objavljenih pitanja za ispit ima ${String(onExam)}, treba bar ${String(EXAM_PER_OBJECTIVE)}`,
        link,
      );
    }
    const decides = lessons.some(
      (one) => one.type === 'decision' && idOf(one.objective) === idOf(goal.id),
    );
    const told = cases.filter((one) => idOf(one.objective) === idOf(goal.id)).length;
    if (decides && told < CASES_PER_DECISION) {
      warn(
        `${name}: slučajeva ima ${String(told)}, za odlučivanje treba bar ${String(CASES_PER_DECISION)}`,
        link,
      );
    }
  }

  live.forEach((one, index) =>
    out.push(...questionGaps(one, `Pitanje ${String(index + 1)}`, parts.amounts)),
  );
  for (const one of cases.filter((row) => row._status !== 'draft')) {
    out.push(...caseGaps(one, `Slučaj „${short(text(one.title))}”`, parts.amounts));
  }
  // A question that is still waiting for an expert, written but not
  // published, holds nobody back: it is not in the training yet.

  const seen = new Map<string, string>();
  for (const one of live.filter((row) => row.use !== 'exam')) {
    seen.set(foldAnswer(text(one.prompt)), QUESTION_USE_LABELS[one.use as 'practice'] ?? '');
  }
  for (const lesson of lessons) {
    for (const one of list(lesson.body).filter((row) => row.blockType === 'lessonCheck')) {
      seen.set(foldAnswer(text(one.prompt)), `lekcija „${short(text(lesson.title))}”`);
    }
  }
  for (const one of live.filter((row) => row.use === 'exam')) {
    const elsewhere = seen.get(foldAnswer(text(one.prompt)));
    if (elsewhere) {
      block(
        `Pitanje sa ispita „${short(text(one.prompt))}” stoji i ovde: ${elsewhere}`,
        at('questions', one.id),
      );
    }
  }

  if (!list(course.pilot).length) warn('Obuku još niko nije probao pre prvog prodavanja');
  if (!live.some((one) => one.use === 'diagnostic')) warn('Nema uvodnu proveru');
  if (!live.some((one) => one.use === 'followUp')) {
    warn('Nema pitanja za ponavljanje posle obuke, pa se neće ni slati');
  }
  return out;
}

/** What stops a publication, given whether somebody wrote a reason. */
export function stops(gaps: readonly Gap[], reason: unknown): Gap[] {
  return gaps.filter((one) => one.level === 'expert' || (one.level === 'block' && !text(reason)));
}

/** The refusal, as one message an editor can work through. */
export function refusal(gaps: readonly Gap[], what: string): string {
  const shown = gaps.slice(0, 12).map((one) => `• ${one.what}`);
  const more = gaps.length > shown.length ? [`… i još ${String(gaps.length - shown.length)}`] : [];
  return [`${what} još ne može da se objavi:`, ...shown, ...more].join('\n');
}

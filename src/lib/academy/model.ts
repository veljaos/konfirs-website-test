/**
 * The vocabulary of Konfirs Akademija, in one file.
 *
 * Every list here is read by three places at once: the Payload field that
 * stores it, the page that renders it, and the seed that writes the sample
 * trainings. When these lists lived in the collections, a value could be
 * accepted by a form and refused by the database, which is the one class of
 * bug a learning platform cannot afford on the day a course opens.
 */

/** What a training is called. The three words Veljko uses for the three shapes. */
export const TRAINING_KINDS = ['obuka', 'seminar', 'kurs'] as const;
export type TrainingKind = (typeof TRAINING_KINDS)[number];

/** Self-paced: start whenever. Cohort: one group, one start date. */
export const TRAINING_FORMATS = ['self-paced', 'cohort'] as const;
export type TrainingFormat = (typeof TRAINING_FORMATS)[number];

/** Free or paid. There is no third case: a price of zero is "free". */
export const PRICING_KINDS = ['free', 'paid'] as const;
export type PricingKind = (typeof PRICING_KINDS)[number];

/**
 * What a learner has to do to finish. A training picks one; `combination`
 * means every requirement that is switched on has to be met.
 */
export const COMPLETION_RULES = ['lessons', 'test', 'attendance', 'combination'] as const;
export type CompletionRule = (typeof COMPLETION_RULES)[number];

/** What the learner receives at the end, if anything. */
export const DOCUMENT_KINDS = ['none', 'potvrda', 'sertifikat', 'both'] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

/** How strictly a test is watched. The levels are the brief's, unchanged. */
export const PROCTORING_LEVELS = [0, 1, 2] as const;
export type ProctoringLevel = (typeof PROCTORING_LEVELS)[number];

/** Lessons in any order, or each one unlocked by the one before it. */
export const LESSON_ORDERS = ['free', 'sequential'] as const;
export type LessonOrder = (typeof LESSON_ORDERS)[number];

/** How somebody came to be enrolled. */
export const ENROLMENT_SOURCES = ['free', 'order', 'seat', 'manual'] as const;
export type EnrolmentSource = (typeof ENROLMENT_SOURCES)[number];

export const QUESTION_TYPES = ['single', 'multiple', 'number', 'text'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

/**
 * An attempt's life. `submitted` is a finished attempt with nothing to look
 * at; `review` is one the proctor flagged, which only a person closes.
 */
export const ATTEMPT_STATUSES = ['started', 'submitted', 'review', 'accepted', 'annulled'] as const;
export type AttemptStatus = (typeof ATTEMPT_STATUSES)[number];

/**
 * A completion document's life. `queued` is waiting for Veljko's card,
 * `issued` is in the learner's hands.
 */
export const CERTIFICATE_STATUSES = ['queued', 'issued', 'revoked', 'replaced', 'failed'] as const;
export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

/** The flags the browser proctor can raise. Nothing here fails an attempt. */
export const PROCTOR_FLAGS = [
  'no-face',
  'many-faces',
  'looking-away',
  'left-fullscreen',
  'window-hidden',
  'focus-lost',
  'copy',
  'paste',
  'context-menu',
  'screen-share-stopped',
  'second-screen',
  'analysis-unavailable',
  'reloaded',
] as const;
export type ProctorFlag = (typeof PROCTOR_FLAGS)[number];

/** Labels an editor reads in the admin. English, like the rest of the admin. */
export const KIND_LABELS: Record<TrainingKind, string> = {
  obuka: 'Obuka (training)',
  seminar: 'Seminar',
  kurs: 'Kurs (course)',
};

export const FORMAT_LABELS: Record<TrainingFormat, string> = {
  'self-paced': 'Self-paced: starts when the learner enrols',
  cohort: 'Cohort: one group, one start date',
};

export const COMPLETION_LABELS: Record<CompletionRule, string> = {
  lessons: 'Every lesson done',
  test: 'A minimum score on the final test',
  attendance: 'Attendance at the live sessions',
  combination: 'A combination of the three',
};

export const DOCUMENT_LABELS: Record<DocumentKind, string> = {
  none: 'No document',
  potvrda: 'Potvrda only',
  sertifikat: 'Sertifikat only',
  both: 'Both: Sertifikat and Potvrda',
};

export const PROCTORING_LABELS: Record<ProctoringLevel, string> = {
  0: 'Level 0: none',
  1: 'Level 1: watched in the browser',
  2: 'Level 2: Safe Exam Browser',
};

/** VAT is added to a training's price exactly as it is on the rest of the site. */
export const COURSE_VAT_RATE = 0.2;

/** How a document's number reads: KA-2027-000123. */
export function certificateNumber(year: number, counter: number, prefix = 'KA'): string {
  return `${prefix}-${String(year)}-${String(counter).padStart(6, '0')}`;
}

export function isTrainingKind(value: unknown): value is TrainingKind {
  return typeof value === 'string' && (TRAINING_KINDS as readonly string[]).includes(value);
}

export function isProctoringLevel(value: unknown): value is ProctoringLevel {
  return value === 0 || value === 1 || value === 2;
}

/**
 * What a flag means, in a sentence a person reads in the review queue.
 *
 * They are statements about what was observed and nothing more: "the face was
 * not in the picture", not "the learner cheated". The difference matters,
 * because whoever reads this list is about to decide.
 */
export const PROCTOR_LABELS: Record<ProctorFlag, string> = {
  'no-face': 'No face in the picture',
  'many-faces': 'More than one face in the picture',
  'looking-away': 'Head turned away from the screen',
  'left-fullscreen': 'Left fullscreen',
  'window-hidden': 'The window was hidden or another tab came forward',
  'focus-lost': 'The window lost focus',
  copy: 'Tried to copy',
  paste: 'Tried to paste',
  'context-menu': 'Opened the right-click menu',
  'screen-share-stopped': 'Stopped sharing the screen',
  'second-screen': 'A second screen appeared',
  'analysis-unavailable': 'The camera analysis could not run on this computer',
  reloaded: 'The page was reloaded while the attempt was running',
};

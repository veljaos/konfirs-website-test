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
/**
 * What a training gives at the end.
 *
 * There were four: none, a Potvrda, a Sertifikat, or both. There are two.
 * The Potvrda is no longer issued by finishing a training: it is a plain
 * business document, drawn by Liro Folio, and it is made when somebody asks
 * for one. So a training either gives a Sertifikat or it gives nothing, and
 * what used to be `potvrda` or `both` is read as `sertifikat`.
 */
export const DOCUMENT_KINDS = ['none', 'sertifikat'] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

/** How strictly a test is watched. The levels are the brief's, unchanged. */
export const PROCTORING_LEVELS = [0, 1, 2] as const;
export type ProctoringLevel = (typeof PROCTORING_LEVELS)[number];

/** Lessons in any order, or each one unlocked by the one before it. */
export const LESSON_ORDERS = ['free', 'sequential'] as const;
export type LessonOrder = (typeof LESSON_ORDERS)[number];

/** How somebody came to be enrolled. */
export const ENROLMENT_SOURCES = ['free', 'order', 'seat', 'manual', 'subscription'] as const;
export type EnrolmentSource = (typeof ENROLMENT_SOURCES)[number];

export const QUESTION_TYPES = [
  'single',
  'multiple',
  'number',
  'text',
  'order',
  'match',
  'classify',
  'free',
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single: 'Jedan tačan odgovor',
  multiple: 'Više tačnih odgovora',
  number: 'Broj, sa dozvoljenim odstupanjem',
  text: 'Kratak odgovor rečima',
  order: 'Poređajte korake',
  match: 'Povežite parove',
  classify: 'Razvrstajte u grupe',
  free: 'Slobodan odgovor, čita ga predavač',
};

/** What a question is for. One question has one use, so an exam stays unseen. */
export const QUESTION_USES = ['diagnostic', 'practice', 'exam', 'followUp'] as const;
export type QuestionUse = (typeof QUESTION_USES)[number];

export const QUESTION_USE_LABELS: Record<QuestionUse, string> = {
  diagnostic: 'Uvodna provera',
  practice: 'Vežba',
  exam: 'Ispit',
  followUp: 'Ponavljanje posle obuke',
};

/** What an attempt was at. */
export const ATTEMPT_USES = ['exam', 'diagnostic', 'module', 'trial', 'followUp'] as const;
export type AttemptUse = (typeof ATTEMPT_USES)[number];

export const ATTEMPT_USE_LABELS: Record<AttemptUse, string> = {
  exam: 'Ispit',
  diagnostic: 'Uvodna provera',
  module: 'Provera celine',
  trial: 'Proba pred ispit, ne računa se',
  followUp: 'Ponavljanje posle obuke',
};

/** The four kinds of lesson. The kind decides how a lesson is built. */
export const LESSON_TYPES = ['concept', 'procedure', 'regulatoryChange', 'decision'] as const;
export type LessonType = (typeof LESSON_TYPES)[number];

export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  concept: 'Pojam',
  procedure: 'Postupak',
  regulatoryChange: 'Novina u propisu',
  decision: 'Odlučivanje',
};

/** How much of a case is done for the learner. */
export const SUPPORT_LEVELS = ['worked', 'partial', 'independent'] as const;
export type SupportLevel = (typeof SUPPORT_LEVELS)[number];

export const SUPPORT_LABELS: Record<SupportLevel, string> = {
  worked: 'Rešen primer',
  partial: 'Delimično rešen',
  independent: 'Samostalno',
};

/** The companies a case may be about. Never a client. */
export const DEMO_COMPANIES = [
  'Dunavik Solutions d.o.o.',
  'Morava Trade Group d.o.o.',
  'Vektor Plus d.o.o.',
  'Zlatni Horizont d.o.o.',
  'Nova Era Systems d.o.o.',
  'Balkan Vision d.o.o.',
  'Sigma Projekt d.o.o.',
] as const;

/** Every objective and every outcome begins like this. */
export const OUTCOME_OPENING = 'Posle ovoga umete da';

/** The passing mark of a new test, and of a training that does not say. */
export const DEFAULT_PASS_MARK = 80;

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

export const CERTIFICATE_STATUS_LABELS: Record<CertificateStatus, string> = {
  queued: 'Čeka potpis',
  issued: 'Izdat',
  revoked: 'Poništen',
  replaced: 'Zamenjen novijim',
  failed: 'Crtanje nije uspelo',
};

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

/** Labels an editor reads in the admin. Serbian, like the rest of the admin. */
export const KIND_LABELS: Record<TrainingKind, string> = {
  obuka: 'Obuka',
  seminar: 'Seminar',
  kurs: 'Kurs',
};

export const FORMAT_LABELS: Record<TrainingFormat, string> = {
  'self-paced': 'Svojim tempom: počinje kada se polaznik prijavi',
  cohort: 'Grupa: jedna grupa, jedan datum početka',
};

export const COMPLETION_LABELS: Record<CompletionRule, string> = {
  lessons: 'Sve lekcije završene',
  test: 'Najmanji broj poena na završnom testu',
  attendance: 'Prisustvo na živim sesijama',
  combination: 'Kombinacija ta tri uslova',
};

export const DOCUMENT_LABELS: Record<DocumentKind, string> = {
  none: 'Bez dokumenta',
  sertifikat: 'Sertifikat',
};

/** An older row may still say `potvrda` or `both`; both mean a Sertifikat. */
export function documentKindOf(value: unknown): DocumentKind {
  return value === 'none' || value === undefined || value === null ? 'none' : 'sertifikat';
}

export const PROCTORING_LABELS: Record<ProctoringLevel, string> = {
  0: 'Nivo 0: bez nadzora',
  1: 'Nivo 1: nadzor u pregledaču',
  2: 'Nivo 2: Safe Exam Browser',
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
/**
 * What was noted, in the words the review page shows.
 *
 * Serbian, because the person reading them is Veljko deciding what to do
 * about an attempt, not a developer reading a log.
 */
export const PROCTOR_LABELS: Record<ProctorFlag, string> = {
  'no-face': 'Nema lica na slici',
  'many-faces': 'Više lica na slici',
  'looking-away': 'Glava okrenuta od ekrana',
  'left-fullscreen': 'Izašao iz režima celog ekrana',
  'window-hidden': 'Prozor je sakriven ili je druga kartica došla napred',
  'focus-lost': 'Prozor je izgubio fokus',
  copy: 'Pokušao da kopira',
  paste: 'Pokušao da nalepi',
  'context-menu': 'Otvorio meni desnim klikom',
  'screen-share-stopped': 'Prestao da deli ekran',
  'second-screen': 'Pojavio se drugi ekran',
  'analysis-unavailable': 'Analiza slike nije mogla da radi na ovom računaru',
  reloaded: 'Strana je ponovo učitana dok je ispit trajao',
};

/**
 * The predavač's name off a course row, however deep Payload returned it.
 *
 * A relationship comes back as an id when the query asked for depth 0 and as
 * the document when it asked for more. Only a name is of any use on a card,
 * so an id reads as nobody.
 */
export function instructorName(value: unknown): string | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const name = (value as { name?: unknown }).name;
  return typeof name === 'string' && name.trim() !== '' ? name : null;
}

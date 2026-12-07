/**
 * "Paušal ili d.o.o." — the chooser behind /pausal-ili-doo.
 *
 * Five questions, then a recommendation with the reasoning both ways. It is
 * deliberately not a calculator: nothing here is a number, because the
 * question is which legal form fits, and that is answered by what a business
 * does, not by what it earns to the dinar.
 *
 * Two kinds of rule live in the table below, and the difference matters:
 *
 *   • facts — a partnership cannot be a sole trader, a sole trader answers
 *     with everything they own. These do not change with a tax year.
 *   • judgements — that heavy provable costs argue for keeping books, that
 *     foreign clients more often expect a company. These are Konfirs's
 *     opinion, they are marked `judgement: true`, and the wording of each
 *     belongs to Veljko: see docs/DECISIONS.md.
 *
 * The recommendation is reached by counting, not by a tree of ifs, so that a
 * reader can be shown every reason that pointed elsewhere as well. On a tie
 * the simpler form wins, because the cost of the wrong simple form is lower
 * than the cost of the wrong complicated one.
 */

export const CHOOSER_STEPS = ['revenue', 'clients', 'costs', 'employees', 'partners'] as const;

export type ChooserStep = (typeof CHOOSER_STEPS)[number];

export const CHOOSER_OPTIONS = {
  revenue: ['under', 'over', 'unsure'],
  clients: ['domestic', 'foreign', 'consumers'],
  costs: ['low', 'high'],
  employees: ['yes', 'no'],
  partners: ['yes', 'no'],
} as const satisfies Record<ChooserStep, readonly string[]>;

export type ChooserAnswer<S extends ChooserStep> = (typeof CHOOSER_OPTIONS)[S][number];

export type ChooserAnswers = { [S in ChooserStep]?: ChooserAnswer<S> };

/** Answers with every question settled. */
export type CompleteAnswers = { [S in ChooserStep]: ChooserAnswer<S> };

/** The three forms a new business in Serbia chooses between. */
export const FORMS = ['pausal', 'knjige', 'doo'] as const;

export type BusinessForm = (typeof FORMS)[number];

/** Simplest first: the order a tie is broken in. */
const SIMPLICITY: readonly BusinessForm[] = FORMS;

interface Rule {
  /** A message key under `chooser.reasons`. */
  reason: string;
  applies: (answers: CompleteAnswers) => boolean;
  /** The forms this reason speaks for. */
  favours: readonly BusinessForm[];
  /**
   * Forms this answer rules out as a matter of law, not of preference. A
   * partnership cannot be a sole trader; revenue over the flat-rate limit
   * cannot be taxed at the flat rate. Counting reasons must never be allowed
   * to recommend something that is not permitted, so exclusions are applied
   * before anything is counted.
   */
  excludes?: readonly BusinessForm[];
  /** Konfirs's opinion rather than a rule: wording to be confirmed. */
  judgement?: boolean;
}

const RULES: readonly Rule[] = [
  {
    reason: 'partnersTwoOwners',
    applies: (a) => a.partners === 'yes',
    favours: ['doo'],
    excludes: ['pausal', 'knjige'],
  },
  {
    reason: 'revenueOverLimit',
    applies: (a) => a.revenue === 'over',
    favours: ['knjige', 'doo'],
    excludes: ['pausal'],
  },
  {
    reason: 'revenueUnderLimit',
    applies: (a) => a.revenue === 'under',
    favours: ['pausal'],
  },
  {
    reason: 'revenueUnsure',
    applies: (a) => a.revenue === 'unsure',
    favours: ['pausal'],
    judgement: true,
  },
  {
    reason: 'costsHigh',
    applies: (a) => a.costs === 'high',
    favours: ['knjige', 'doo'],
    judgement: true,
  },
  {
    reason: 'costsLow',
    applies: (a) => a.costs === 'low',
    favours: ['pausal'],
    judgement: true,
  },
  {
    reason: 'employeesPlanned',
    applies: (a) => a.employees === 'yes',
    favours: ['doo'],
    judgement: true,
  },
  {
    reason: 'employeesNone',
    applies: (a) => a.employees === 'no',
    favours: ['pausal'],
    judgement: true,
  },
  {
    reason: 'clientsForeign',
    applies: (a) => a.clients === 'foreign',
    favours: ['doo'],
    judgement: true,
  },
  {
    reason: 'clientsDomestic',
    applies: (a) => a.clients === 'domestic',
    favours: ['pausal', 'knjige', 'doo'],
    judgement: true,
  },
  {
    reason: 'clientsConsumers',
    applies: (a) => a.clients === 'consumers',
    favours: ['pausal', 'knjige', 'doo'],
    judgement: true,
  },
  {
    reason: 'liabilityOwnProperty',
    applies: () => true,
    favours: ['doo'],
  },
];

export interface Recommendation {
  form: BusinessForm;
  /** Message keys under `chooser.reasons` that speak for the recommended form. */
  why: readonly string[];
  /** Keys that speak for one of the others, so the reader sees both sides. */
  against: readonly string[];
  /** True when the rules left only one form open, so nothing was weighed. */
  settledByRule: boolean;
}

export function isComplete(answers: ChooserAnswers): answers is CompleteAnswers {
  return CHOOSER_STEPS.every((step) => answers[step] !== undefined);
}

/** How many of the five are answered, for the progress line. */
export function answeredCount(answers: ChooserAnswers): number {
  return CHOOSER_STEPS.filter((step) => answers[step] !== undefined).length;
}

/** The first question still unanswered, which is the one to put on screen. */
export function nextStep(answers: ChooserAnswers): ChooserStep | null {
  return CHOOSER_STEPS.find((step) => answers[step] === undefined) ?? null;
}

export function recommend(answers: ChooserAnswers): Recommendation | null {
  if (!isComplete(answers)) return null;

  const fired = RULES.filter((rule) => rule.applies(answers));

  const ruledOut = new Set<BusinessForm>();
  for (const rule of fired) {
    for (const form of rule.excludes ?? []) ruledOut.add(form);
  }
  // A d.o.o. is open to everyone, so this list is never empty in practice;
  // the fallback is here so that a future rule cannot leave it empty.
  const allowed = SIMPLICITY.filter((form) => !ruledOut.has(form));
  const open = allowed.length ? allowed : SIMPLICITY;

  const score = new Map<BusinessForm, number>(open.map((form) => [form, 0]));
  for (const rule of fired) {
    for (const form of rule.favours) {
      if (score.has(form)) score.set(form, (score.get(form) ?? 0) + 1);
    }
  }

  const best = pickBest(open, score);

  return {
    form: best,
    why: fired.filter((rule) => rule.favours.includes(best)).map((rule) => rule.reason),
    against: fired.filter((rule) => !rule.favours.includes(best)).map((rule) => rule.reason),
    settledByRule: open.length === 1,
  };
}

/** The highest score among the forms still open; a tie goes to the simpler one. */
function pickBest(open: readonly BusinessForm[], score: Map<BusinessForm, number>): BusinessForm {
  let best = open[0] as BusinessForm;
  for (const form of open) {
    if ((score.get(form) ?? 0) > (score.get(best) ?? 0)) best = form;
  }
  return best;
}

/**
 * Read answers off a query string. The answers are in the address so that a
 * recommendation can be sent to somebody else, bookmarked, or arrived at
 * without any scripting at all: every option on the page is a link.
 */
export const CHOOSER_PARAMS: Record<ChooserStep, string> = {
  revenue: 'promet',
  clients: 'klijenti',
  costs: 'troskovi',
  employees: 'zaposleni',
  partners: 'partneri',
};

export function readAnswers(query: Record<string, string | string[] | undefined>): ChooserAnswers {
  // Gathered as plain strings and typed once at the end: the step is a
  // variable here, so no single assignment can be narrowed on its own, and a
  // cast per step would hide the check that each value is on the list.
  const answers: Record<string, string> = {};
  for (const step of CHOOSER_STEPS) {
    const raw = query[CHOOSER_PARAMS[step]];
    const value = Array.isArray(raw) ? raw[0] : raw;
    const allowed: readonly string[] = CHOOSER_OPTIONS[step];
    if (value !== undefined && allowed.includes(value)) answers[step] = value;
  }
  return answers as ChooserAnswers;
}

/** The address with one answer set, or cleared when the value is null. */
export function withAnswer(
  answers: ChooserAnswers,
  step: ChooserStep,
  value: string | null,
): string {
  const search = new URLSearchParams();
  for (const other of CHOOSER_STEPS) {
    const current = other === step ? value : answers[other];
    if (current) search.set(CHOOSER_PARAMS[other], current);
  }
  const rest = search.toString();
  return rest ? `?${rest}` : '';
}

/** Which rules are opinions rather than law, for the page's own honesty note. */
export function judgementReasons(): readonly string[] {
  return RULES.filter((rule) => rule.judgement).map((rule) => rule.reason);
}

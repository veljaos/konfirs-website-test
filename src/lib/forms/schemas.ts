import { z } from 'zod';
import { LEAD_KINDS } from './kinds';
import { SITE_KEYS } from '@/lib/site';
import { normalisePib } from './pib';

/**
 * One schema family for every form. The same object validates in the browser
 * and again on the server, so a form that works without JavaScript is checked
 * exactly as strictly as one that does not.
 *
 * There is no telephone field in any of these, and there will not be.
 */

const trimmed = z.string().trim();

export const emailSchema = trimmed.min(3).max(254).pipe(z.email());

export const pibSchema = trimmed
  .max(20)
  .transform(normalisePib)
  .refine((value) => value === '' || /^\d{9}$/.test(value), { message: 'pibInvalid' });

export const baseLeadSchema = z.object({
  kind: z.enum(LEAD_KINDS),
  site: z.enum(SITE_KEYS),
  name: trimmed.min(2, { message: 'fieldInvalid' }).max(120),
  email: emailSchema,
  consent: z
    .union([z.literal('on'), z.literal('true'), z.boolean()])
    .transform(() => true)
    .describe('The privacy and file-handling consent. Required.'),
  newsletterOptIn: z
    .union([z.literal('on'), z.literal('true'), z.boolean(), z.literal('')])
    .optional()
    .transform((value) => value === 'on' || value === 'true' || value === true),
  sourceUrl: trimmed.max(500).optional(),
  locale: z.string().max(8).optional(),
});

/** The short form: contact, Friday question, Liro trial, academy interest. */
export const shortLeadSchema = baseLeadSchema.extend({
  company: trimmed.max(200).optional(),
  pib: pibSchema.optional(),
  message: trimmed.min(5, { message: 'fieldInvalid' }).max(4000),
});

/** Newsletter: an address and a consent, nothing more. */
export const newsletterSchema = z.object({
  email: emailSchema,
  consent: z.union([z.literal('on'), z.literal('true'), z.boolean()]).transform(() => true),
  site: z.enum(SITE_KEYS),
  sourceUrl: trimmed.max(500).optional(),
});

export const LEGAL_FORMS = ['doo', 'pausal', 'preduzetnik-knjige', 'other'] as const;
/**
 * Who is asking. A d.o.o. is offered classic bookkeeping; a preduzetnik is
 * offered one service in which Konfirs does all of it, and is never asked
 * for a trial balance, because a paušalac has none; somebody whose company
 * does not exist yet is asked what they are about to found.
 */
export const ENTITY_KINDS = ['doo', 'preduzetnik', 'new'] as const;
export type EntityKind = (typeof ENTITY_KINDS)[number];

export function isEntityKind(value: unknown): value is EntityKind {
  return typeof value === 'string' && (ENTITY_KINDS as readonly string[]).includes(value);
}

export const EMPLOYEE_BANDS = ['0', '1-5', '6-20', '21-50', '50+'] as const;
export const CURRENT_ACCOUNTANT = ['none', 'in-house', 'agency'] as const;
export const VAT_STATUS = ['registered', 'not-registered', 'unsure'] as const;
export const NEED_KINDS = [
  'knjigovodstvo',
  // Only a preduzetnik is offered these two: the whole job taken over, and
  // the one question every paušalac eventually asks.
  'sve-umesto-mene',
  'pausal-ili-knjige',
  'prelazak',
  'osnivanje',
  'konsalting',
  'other',
] as const;

/** Which needs are offered to whom. The rest of the list stays valid data. */
export const NEEDS_BY_ENTITY: Record<EntityKind, readonly (typeof NEED_KINDS)[number][]> = {
  doo: ['knjigovodstvo', 'prelazak', 'osnivanje', 'konsalting'],
  preduzetnik: ['sve-umesto-mene', 'pausal-ili-knjige', 'prelazak', 'konsalting'],
  new: ['osnivanje', 'knjigovodstvo', 'sve-umesto-mene', 'konsalting'],
};
/** "Šta Vas najviše muči": several may be true at once, so it is a list. */
export const PROBLEMS = [
  'ne-dobijam-odgovore',
  'ne-znam-gde-mi-je-firma',
  'kazne-i-rokovi',
  'previse-papira',
  // The one a preduzetnik lies awake over, and nobody else. The
  // independence test left this list with the texts about it: it is a
  // checklist a reader works through on the calculator, not a worry to
  // tick on the way in.
  'limit',
  'nesto-drugo',
] as const;

/** Which worries are offered to whom. */
export const PROBLEMS_BY_ENTITY: Record<EntityKind, readonly (typeof PROBLEMS)[number][]> = {
  doo: [
    'ne-dobijam-odgovore',
    'ne-znam-gde-mi-je-firma',
    'kazne-i-rokovi',
    'previse-papira',
    'nesto-drugo',
  ],
  preduzetnik: ['ne-dobijam-odgovore', 'limit', 'previse-papira', 'nesto-drugo'],
  new: ['ne-znam-gde-mi-je-firma', 'kazne-i-rokovi', 'previse-papira', 'nesto-drugo'],
};

/**
 * The questionnaire, five steps and a confirmation.
 *
 * `registryNumber` is the one number the visitor types. Eight digits is a
 * matični broj, which the APR register resolves into the company's name,
 * seat and legal form; nine is a PIB, which APR's open data does not carry
 * at all, so that path asks for the name instead. Whichever was typed is
 * kept as it was given, and `company` holds the name, looked up or typed.
 *
 * Every answer but the contact step is optional: an incomplete
 * questionnaire still tells the office more than an empty mailbox.
 */
export const intakeSchema = baseLeadSchema.extend({
  entity: z.enum(ENTITY_KINDS).optional(),
  company: trimmed.max(300).optional(),
  registryNumber: trimmed.max(20).optional(),
  pib: pibSchema.optional(),
  mb: trimmed
    .max(20)
    .optional()
    .refine((value) => !value || /^\d{8}$/.test(value), { message: 'fieldInvalid' }),
  employees: z.enum(EMPLOYEE_BANDS).optional(),
  activity: trimmed.max(600).optional(),
  need: z.enum(NEED_KINDS).optional(),
  oneSentence: trimmed.max(400).optional(),
  currentAccountant: z.enum(CURRENT_ACCOUNTANT).optional(),
  vatStatus: z.enum(VAT_STATUS).optional(),
  problems: z.array(z.enum(PROBLEMS)).max(PROBLEMS.length).optional(),
  uploadIds: z.array(z.string().max(64)).max(10).optional(),
});

/** One question, with files: Konfirs Intelligence and the consulting variant. */
export const oneQuestionSchema = baseLeadSchema.extend({
  company: trimmed.max(200).optional(),
  pib: pibSchema.optional(),
  message: trimmed.min(10, { message: 'fieldInvalid' }).max(4000),
  uploadIds: z.array(z.string().max(64)).max(10).optional(),
});

/**
 * "Send me this result." Not built on the base schema: there is no name to
 * ask for and no message, only an address, a consent and the figures that
 * were on the screen.
 */
export const calculatorResultSchema = z.object({
  kind: z.literal('kalkulator'),
  site: z.enum(SITE_KEYS),
  email: emailSchema,
  consent: z.union([z.literal('on'), z.literal('true'), z.boolean()]).transform(() => true),
  calculator: trimmed.min(1).max(120),
  calculatorName: trimmed.min(1).max(200),
  year: z.coerce.number().int().min(2000).max(2100),
  /** The rows the shell rendered, as JSON, so the e-mail cannot disagree with the screen. */
  result: trimmed.max(4000),
  sourceUrl: trimmed.max(500).optional(),
  locale: z.string().max(8).optional(),
});

export const resultRowsSchema = z
  .array(z.object({ label: trimmed.max(120), value: trimmed.max(80) }))
  .max(40);

export type ShortLead = z.infer<typeof shortLeadSchema>;
export type CalculatorResultRequest = z.infer<typeof calculatorResultSchema>;
/**
 * Closing a company down.
 *
 * Four questions, because the answers decide whether liquidation is the
 * right path at all: a firm that cannot pay its debts goes a different way,
 * and that is a thing to say before anybody pays for anything. Each answer
 * may be "nisam siguran", which is the honest answer for most people and
 * better than a guess written into a file.
 */
const YES_NO_UNSURE = ['da', 'ne', 'nisam-siguran'] as const;

export const liquidationSchema = shortLeadSchema.extend({
  company: trimmed.max(300).optional(),
  pib: pibSchema.optional(),
  active: z.enum(YES_NO_UNSURE).optional(),
  employees: z.enum(YES_NO_UNSURE).optional(),
  debts: z.enum(YES_NO_UNSURE).optional(),
  property: z.enum(YES_NO_UNSURE).optional(),
});

export type LiquidationLead = z.infer<typeof liquidationSchema>;

export type IntakeLead = z.infer<typeof intakeSchema>;
export type OneQuestionLead = z.infer<typeof oneQuestionSchema>;
export type NewsletterSignup = z.infer<typeof newsletterSchema>;

/** Which schema a kind uses. */
export function schemaForKind(kind: string) {
  switch (kind) {
    case 'newsletter':
      return newsletterSchema;
    case 'kalkulator':
      return calculatorResultSchema;
    case 'intake':
    case 'prelazak':
    case 'books-review':
    case 'diagnostics':
      return intakeSchema;
    case 'one-question':
    case 'trial-report':
    case 'cfo':
      return oneQuestionSchema;
    case 'likvidacija':
      return liquidationSchema;
    default:
      return shortLeadSchema;
  }
}

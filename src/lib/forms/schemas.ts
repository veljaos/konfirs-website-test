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
export const EMPLOYEE_BANDS = ['0', '1-5', '6-20', '21-50', '50+'] as const;
export const CURRENT_ACCOUNTANT = ['none', 'in-house', 'agency'] as const;
export const VAT_STATUS = ['registered', 'not-registered', 'unsure'] as const;
export const NEED_KINDS = [
  'knjigovodstvo',
  'prelazak',
  'osnivanje',
  'konsalting',
  'other',
] as const;
export const PROBLEMS = [
  'ne-znam-gde-stojim',
  'kasne-informacije',
  'strah-od-kazne',
  'skupo-je',
  'ne-razumem-izvestaje',
  'knjigovodja-ne-odgovara',
  'other',
] as const;

/** The five-step questionnaire. Every answer but the contact step is optional. */
export const intakeSchema = baseLeadSchema.extend({
  company: trimmed.max(200).optional(),
  pib: pibSchema.optional(),
  legalForm: z.enum(LEGAL_FORMS).optional(),
  city: trimmed.max(120).optional(),
  employees: z.enum(EMPLOYEE_BANDS).optional(),
  activity: trimmed.max(200).optional(),
  need: z.enum(NEED_KINDS).optional(),
  oneSentence: trimmed.max(400).optional(),
  currentAccountant: z.enum(CURRENT_ACCOUNTANT).optional(),
  vatStatus: z.enum(VAT_STATUS).optional(),
  payroll: z
    .union([z.literal('on'), z.literal('true'), z.literal(''), z.boolean()])
    .optional()
    .transform((value) => value === 'on' || value === 'true' || value === true),
  software: trimmed.max(200).optional(),
  problem: z.enum(PROBLEMS).optional(),
  problemText: trimmed.max(1000).optional(),
  uploadIds: z.array(z.string().max(64)).max(10).optional(),
});

/** One question, with files: Konfirs Intelligence and the consulting variant. */
export const oneQuestionSchema = baseLeadSchema.extend({
  company: trimmed.max(200).optional(),
  pib: pibSchema.optional(),
  message: trimmed.min(10, { message: 'fieldInvalid' }).max(4000),
  uploadIds: z.array(z.string().max(64)).max(10).optional(),
});

export type ShortLead = z.infer<typeof shortLeadSchema>;
export type IntakeLead = z.infer<typeof intakeSchema>;
export type OneQuestionLead = z.infer<typeof oneQuestionSchema>;
export type NewsletterSignup = z.infer<typeof newsletterSchema>;

/** Which schema a kind uses. */
export function schemaForKind(kind: string) {
  switch (kind) {
    case 'newsletter':
      return newsletterSchema;
    case 'intake':
    case 'prelazak':
    case 'books-review':
    case 'diagnostics':
      return intakeSchema;
    case 'one-question':
    case 'trial-report':
      return oneQuestionSchema;
    default:
      return shortLeadSchema;
  }
}

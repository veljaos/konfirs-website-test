import type { LeadKind } from './kinds';

/**
 * Everything a visitor can be asked for, as stored in
 * `privateUploads.askedFor`. The collection builds its options from this list
 * and the upload route validates against it, so a new ask is one line here
 * and one pair of message keys under `intake.asks`.
 */
export const UPLOAD_ASKS = [
  'bruto-bilans',
  'bilans',
  'prijave',
  'ugovor',
  'kartice',
  'other',
] as const;

export type UploadAsk = (typeof UPLOAD_ASKS)[number];

/**
 * What each ask is called in the admin list. A visitor reads the message
 * catalogue instead, under `intake.asks`; this is the label an editor sees
 * beside a file in Payload.
 */
export const UPLOAD_ASK_LABELS: Record<UploadAsk, string> = {
  'bruto-bilans': 'Bruto bilans',
  bilans: 'Bilans stanja i uspeha',
  prijave: 'Poreske prijave',
  ugovor: 'Ugovor sa knjigovođom',
  kartice: 'Kartice',
  other: 'Nešto drugo',
};

export function isUploadAsk(value: string | null | undefined): value is UploadAsk {
  return typeof value === 'string' && (UPLOAD_ASKS as readonly string[]).includes(value);
}

/**
 * What each form asks for by name, as `privateUploads.askedFor` values.
 *
 * The label and the one line of "why we need this" are message keys under
 * `intake.asks.<value>`, so the same ask reads the same wherever it appears
 * and works in both scripts.
 *
 * A form whose kind is not here takes no documents; `LEAD_KIND_META.takesFiles`
 * and this table are kept in step by a test.
 */
export const ASKS_BY_KIND: Partial<Record<LeadKind, readonly UploadAsk[]>> = {
  intake: ['bruto-bilans', 'bilans', 'prijave', 'ugovor', 'other'],
  prelazak: ['bruto-bilans', 'bilans', 'prijave', 'ugovor', 'other'],
  'books-review': ['bruto-bilans', 'bilans', 'prijave', 'other'],
  diagnostics: ['bruto-bilans', 'bilans', 'other'],
  // One question comes with whatever the question is about.
  'one-question': ['other'],
  // The finance director starts from the figures as they stand today.
  cfo: ['bruto-bilans', 'bilans', 'other'],
  // A trial report is read off the statements, so that is all it asks for.
  'trial-report': ['bilans', 'bruto-bilans'],
  // Closing a firm starts from what state its books are in. Everything here
  // is optional: somebody whose last accountant left with the papers is
  // exactly the person who needs to ask.
  likvidacija: ['bruto-bilans', 'bilans', 'prijave', 'other'],
};

export function asksFor(kind: LeadKind): readonly UploadAsk[] {
  return ASKS_BY_KIND[kind] ?? [];
}

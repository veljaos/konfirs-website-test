/**
 * Every form on the platform is one of these kinds. The kind decides where
 * the notification goes, what the confirmation says, and which fields the
 * form shows. One list, used by the block config, the server action, the
 * `leads` collection and the reports.
 *
 * `prelazak` is the intake questionnaire entered from the switching page: the
 * same five steps, with the trial balance asked for by name (brief 7.1).
 *
 * `kalkulator` is the "send me this result" form under a calculator. It is a
 * lead because it is an address someone gave us on purpose, and because the
 * office should see which figures a visitor was looking at when they asked.
 */

export const LEAD_KINDS = [
  'intake',
  'prelazak',
  'likvidacija',
  'predaja',
  'saradnja',
  'licenca',
  'contact',
  'books-review',
  'one-question',
  'cfo',
  'diagnostics',
  'trial-report',
  'liro',
  'liro-partner',
  'academy-interest',
  'friday-question',
  'kalkulator',
  'newsletter',
] as const;

export type LeadKind = (typeof LEAD_KINDS)[number];

export const LEAD_STATUSES = ['new', 'answered', 'won', 'lost'] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** What each state of an enquiry is called where a person reads it. */
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Nov',
  answered: 'Odgovoreno',
  won: 'Dobijen',
  lost: 'Izgubljen',
};

export interface LeadKindMeta {
  kind: LeadKind;
  /** Shown in the admin list and in the notification subject. */
  label: string;
  /** Which host this kind belongs to, for reports and for the notification. */
  site: 'www' | 'liro' | 'intelligence' | 'insights' | 'akademija';
  /** Whether the form takes documents. */
  takesFiles: boolean;
  /** Whether the form is the five-step questionnaire or a short form. */
  shape: 'questionnaire' | 'short';
}

export const LEAD_KIND_META: Record<LeadKind, LeadKindMeta> = {
  intake: {
    kind: 'intake',
    label: 'Upitnik',
    site: 'www',
    takesFiles: true,
    shape: 'questionnaire',
  },
  prelazak: {
    kind: 'prelazak',
    label: 'Prelazak kod nas',
    site: 'www',
    takesFiles: true,
    shape: 'questionnaire',
  },
  /*
   * Closing a company down. It takes documents, because the first question
   * is always what state the books are in. Its questions are in the admin,
   * under Vođeni obrasci: somebody closing a firm is not choosing a
   * bookkeeping package.
   */
  likvidacija: {
    kind: 'likvidacija',
    label: 'Likvidacija',
    site: 'www',
    takesFiles: true,
    shape: 'short',
  },
  /** An accountant who is leaving the trade and hands the office over. */
  predaja: {
    kind: 'predaja',
    label: 'Predaja kancelarije',
    site: 'www',
    takesFiles: false,
    shape: 'short',
  },
  /** Another firm that would work with Konfirs. */
  saradnja: {
    kind: 'saradnja',
    label: 'Predlog saradnje',
    site: 'www',
    takesFiles: false,
    shape: 'short',
  },
  /** A licence for one of the programs on /programi. */
  licenca: { kind: 'licenca', label: 'Licenca', site: 'www', takesFiles: false, shape: 'short' },
  contact: { kind: 'contact', label: 'Kontakt', site: 'www', takesFiles: false, shape: 'short' },
  'books-review': {
    kind: 'books-review',
    label: 'Pregled knjiga',
    site: 'www',
    takesFiles: true,
    shape: 'questionnaire',
  },
  'one-question': {
    kind: 'one-question',
    label: 'Jedno pitanje',
    site: 'intelligence',
    takesFiles: true,
    shape: 'short',
  },
  /*
   * The finance director service. It lives on the intelligence host and
   * takes documents, but it is a short form rather than the five-step
   * questionnaire: the questionnaire is served on konfirs.com only, and a
   * host that does not serve it cannot link to its own copy.
   */
  cfo: {
    kind: 'cfo',
    label: 'Finansijski direktor',
    site: 'intelligence',
    takesFiles: true,
    shape: 'short',
  },
  diagnostics: {
    kind: 'diagnostics',
    label: 'Dijagnostika',
    site: 'www',
    takesFiles: true,
    shape: 'questionnaire',
  },
  'trial-report': {
    kind: 'trial-report',
    label: 'Probni izveštaj',
    site: 'insights',
    takesFiles: true,
    shape: 'short',
  },
  liro: {
    kind: 'liro',
    label: 'Liro Business Apps, upit',
    site: 'liro',
    takesFiles: false,
    shape: 'short',
  },
  'liro-partner': {
    kind: 'liro-partner',
    label: 'Liro, partner',
    site: 'liro',
    takesFiles: false,
    shape: 'short',
  },
  'academy-interest': {
    kind: 'academy-interest',
    label: 'Akademija, prijava',
    site: 'akademija',
    takesFiles: false,
    shape: 'short',
  },
  'friday-question': {
    kind: 'friday-question',
    label: 'Petak pitanja',
    site: 'www',
    takesFiles: false,
    shape: 'short',
  },
  kalkulator: {
    kind: 'kalkulator',
    label: 'Rezultat kalkulatora',
    site: 'www',
    takesFiles: false,
    shape: 'short',
  },
  newsletter: {
    kind: 'newsletter',
    label: 'Bilten',
    site: 'www',
    takesFiles: false,
    shape: 'short',
  },
};

export function isLeadKind(value: string | undefined | null): value is LeadKind {
  return !!value && (LEAD_KINDS as readonly string[]).includes(value);
}

/** What a visitor may attach. Enforced on the client and again on the server. */
export const UPLOAD_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'text/csv',
  'image/png',
  'image/jpeg',
] as const;

export const UPLOAD_EXTENSIONS = [
  '.pdf',
  '.xlsx',
  '.xls',
  '.csv',
  '.png',
  '.jpg',
  '.jpeg',
] as const;

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_UPLOAD_FILES = 10;

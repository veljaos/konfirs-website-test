/**
 * Everything the site knows how to remind of. One list, for the settings in
 * the admin, the rows on its first screen and the mail.
 */
export const TODO_KINDS = [
  'inquiry',
  'certificate',
  'recording',
  'withdrawal',
  'complaint',
  'question',
  'payment',
  'receipt',
  'ending',
  'unread',
  'figures',
  'review',
  'job',
  'mail',
  'backup',
  'own',
] as const;
export type TodoKind = (typeof TODO_KINDS)[number];

export interface KindMeta {
  label: string;
  /** What "Dana" means for this kind, or null where the period is not ours. */
  days: { value: number; means: string } | null;
  /** Why there is no number, said in the settings. */
  fixed?: string;
}

export const KIND_META: Record<TodoKind, KindMeta> = {
  inquiry: {
    label: 'Upit bez odgovora',
    days: { value: 1, means: 'radnih dana od kada je upit stigao' },
  },
  certificate: {
    label: 'Dokument za potpis',
    days: null,
    fixed: 'Rok je isti onaj koji polaznik vidi: Akademija, „Sertifikat potpisujemo za”.',
  },
  recording: {
    label: 'Snimak ispita za pregled',
    days: { value: 7, means: 'dana od predaje ispita, i ponovo 10 dana pre brisanja' },
  },
  withdrawal: {
    label: 'Odustanak i povraćaj novca',
    days: null,
    fixed: 'Rok je iz „Kupovina i odustanak”, 14 dana od izjave.',
  },
  complaint: {
    label: 'Reklamacija',
    days: null,
    fixed: 'Rok je zakonski: odgovor za 8 dana, rešenje za 15 dana od prijema.',
  },
  question: {
    label: 'Pitanje predavaču i zahtev za mesto',
    days: { value: 1, means: 'radnih dana od pitanja' },
  },
  payment: { label: 'Uplata ili faktura sa problemom', days: null, fixed: 'Istog dana.' },
  receipt: { label: 'Fiskalni račun koji se dodaje ručno', days: null, fixed: 'Istog dana.' },
  ending: {
    label: 'Pretplata koja ističe',
    days: { value: 14, means: 'dana pre isteka' },
  },
  unread: { label: 'Tekstovi koji čekaju čitanje', days: null, fixed: 'Jednom nedeljno.' },
  figures: {
    label: 'Vrednosti i neradni dani za novi period',
    days: { value: 14, means: 'dana pre početka perioda' },
  },
  review: {
    label: 'Tekst čiji je propis promenjen ili je vreme da se pregleda',
    days: { value: 0, means: 'dana pre upisanog datuma' },
  },
  job: { label: 'Posao na serveru koji nije uspeo', days: null, fixed: 'Istog dana.' },
  mail: { label: 'Imejl koji nije otišao', days: null, fixed: 'Istog dana.' },
  backup: {
    label: 'Rezervna kopija koja nedostaje',
    days: { value: 2, means: 'dana od poslednje kopije' },
  },
  own: { label: 'Vaša obaveza', days: null, fixed: 'Datum upisujete Vi.' },
};

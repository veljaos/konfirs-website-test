import sr from '../../../messages/sr.json';

export interface LeadRow {
  label: string;
  value: string;
}

const LABELS: Record<string, string> = {
  name: 'Ime i prezime',
  email: 'Imejl adresa',
  company: 'Firma',
  mb: 'Matični broj',
  pib: 'PIB',
  employees: 'Zaposleni',
  activity: 'Čime se bavi',
  need: 'Šta treba',
  oneSentence: 'U jednoj rečenici',
  currentAccountant: 'Ko vodi knjige',
  vatStatus: 'PDV',
  problems: 'Šta najviše muči',
  message: 'Poruka',
};

/** A form stores what was chosen as a code; a person reads the words of the form. */
const WORDS: Record<string, Record<string, string>> = {
  entity: sr.intake.entityOptions,
  employees: sr.intake.employeesOptions,
  need: sr.intake.needOptions,
  currentAccountant: sr.intake.accountantOptions,
  vatStatus: sr.intake.vatOptions,
  problems: sr.intake.problemOptions,
};

const written = (key: string, value: unknown): string => {
  if (value === true) return 'da';
  const word = String(value);
  return WORDS[key]?.[word] ?? word;
};

/** What was sent, line by line, for the e-mail and for the inquiry in the admin. */
export function leadRows(values: Record<string, unknown>): LeadRow[] {
  const rows: LeadRow[] = [];
  for (const [key, label] of Object.entries(LABELS)) {
    const value = values[key];
    if (value === undefined || value === null || value === '' || value === false) continue;
    const list = (Array.isArray(value) ? value : [value]).map((one) => written(key, one));
    if (list.length) rows.push({ label, value: list.join(', ') });
  }
  const answers = values.answers;
  for (const one of Array.isArray(answers) ? (answers as Record<string, unknown>[]) : []) {
    if (one.question && one.answer) {
      rows.push({ label: String(one.question), value: String(one.answer) });
    }
  }
  return rows;
}

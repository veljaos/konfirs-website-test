import { describe, expect, it } from 'vitest';
import { BUSINESS_DOCUMENTS } from '../../../../scripts/seed/business-documents';
import { EMPLOYMENT_DOCUMENTS, LEAVE_FITS } from '../../../../scripts/seed/employment-documents';
import { currentYear } from '@/lib/time/day';
import {
  asked,
  compose,
  fill,
  holds,
  printable,
  problemOf,
  problemsIn,
  problemWhileTyping,
  readTable,
  warnings,
  workingDays,
  type DocumentField,
} from '../compose';
import { HEADER } from '../header';
import {
  buildEnvelope,
  formSchema,
  questionsFor,
  readBody,
  readChecks,
  readFields,
} from '../envelope';

describe('a condition', () => {
  it('reads an answer, its absence, a choice, and both joined', () => {
    expect(holds(undefined, {})).toBe(true);
    expect(holds('rok', { rok: 'x' })).toBe(true);
    expect(holds('!rok', { rok: ' ' })).toBe(true);
    expect(holds('vrsta=Određeno vreme&!kraj', { vrsta: 'Određeno vreme' })).toBe(true);
    expect(holds('vrsta=Određeno vreme&!kraj', { vrsta: 'Određeno vreme', kraj: 'x' })).toBe(false);
    expect(holds('a=1|b=1', { b: '1' })).toBe(true);
    expect(holds('a!=1', {})).toBe(true);
  });
});

describe('the text', () => {
  it('drops an optional piece when what it names was not answered', () => {
    const text = 'Dunavik[[, MB: {{mb}}]][[, PIB: {{pib}}]].';
    expect(fill(text, { mb: '21111111' })).toBe('Dunavik, MB: 21111111.');
    expect(fill(text, {}, '………')).toBe('Dunavik.');
  });

  it('never ends a sentence with two full stops', () => {
    expect(fill('Povratak: {{dan}}.', { dan: '19.01.2027.' })).toBe('Povratak: 19.01.2027.');
    expect(fill('Od {{dan}} do kraja.', { dan: '19.01.2027.' })).toBe('Od 19.01.2027. do kraja.');
  });

  it('writes an amount the way it is written here, however it was typed', () => {
    for (const typed of ['120000', '120.000', '120.000,00']) {
      expect(printable(typed, 'amount')).toBe('120.000,00');
    }
  });

  it('reads a table out of lines', () => {
    const table = readTable('Trošak :60 | Iznos :-40\nPrevoz | 5\n= Ukupno | 5');
    expect(table.columns[0]).toEqual({ label: 'Trošak', width: 60, right: false });
    expect(table.columns[1]).toEqual({ label: 'Iznos', width: 40, right: true });
    expect(table.rows).toEqual([
      { cells: ['Prevoz', '5'], sum: false },
      { cells: ['Ukupno', '5'], sum: true },
    ]);
  });
});

const TEMPLATES = [...EMPLOYMENT_DOCUMENTS, ...BUSINESS_DOCUMENTS];

const named = (slug: string) => {
  const found = TEMPLATES.find((one) => one.slug === slug);
  if (!found) throw new Error(slug);
  const { engine } = found;
  const template = {
    type: engine.type,
    fields: readFields(engine.fields),
    body: readBody(engine.body),
    letterhead: engine.letterhead,
    company: engine.company,
  };
  return { ...template, checks: readChecks(engine.checks), questions: questionsFor(template) };
};

/** Something for every question, so a document can be drawn whole. */
const answered = (document: ReturnType<typeof named>, typed: Record<string, string> = {}) => {
  const answers: Record<string, string> = { ...typed };
  for (const field of document.questions) {
    if (answers[field.name] !== undefined) continue;
    answers[field.name] =
      field.name === 'zaglavlje_pib'
        ? ''
        : field.name === 'zaglavlje_mb'
          ? '21111111'
          : field.kind === 'date'
            ? '2027-02-01'
            : field.kind === 'year'
              ? String(currentYear())
              : field.kind === 'number' || field.kind === 'amount'
                ? '20'
                : field.kind === 'select'
                  ? (field.options?.[0]?.value ?? '')
                  : 'nešto';
  }
  return answers;
};

describe.each(TEMPLATES.map((one) => one.slug))('%s', (slug) => {
  const document = named(slug);

  it('is a draft, and names no field or answer that is not there', () => {
    expect(TEMPLATES.find((one) => one.slug === slug)?.draft).toBe(true);
    const names = new Set(document.questions.map((field) => field.name));
    const options = new Map(
      document.questions.map((field) => [field.name, field.options?.map((one) => one.value)]),
    );
    const texts = document.body.flatMap((block) => [block.text, block.role ?? '']);
    for (const text of texts) {
      for (const [, name = ''] of text.matchAll(/\{\{\s*([\w-]+)\s*\}\}/g)) {
        expect(names, name).toContain(name);
      }
    }
    const conditions = [...document.fields, ...document.body, ...document.checks].flatMap((one) =>
      one.when ? one.when.split(/[|&]/) : [],
    );
    for (const condition of conditions) {
      const [name = '', value] = condition.replace(/^!/, '').split(/!?=/);
      expect(names, condition).toContain(name);
      if (value && options.get(name)) expect(options.get(name), condition).toContain(value);
    }
    for (const check of document.checks) expect(names).toContain(check.field);
  });

  it('speaks in the third person and leaves no mark of the template behind', () => {
    const typed = answered(document);
    const parsed = formSchema(document.questions, typed).safeParse(typed);
    expect(parsed.error?.issues).toBeUndefined();
    const whole = compose(document, typed)
      .map((block) => `${block.text}\n${block.role ?? ''}`)
      .join('\n');
    expect(whole).not.toMatch(/\{\{|\}\}|\[\[|\]\]/);
    expect(whole).not.toMatch(/\b(Vi|Vam|Vas|Vaš\w*)\b/);
    expect(whole).not.toMatch(/[\u2013\u2014]/);
    expect(whole).not.toMatch(/\.\./);
    expect(buildEnvelope(document, typed, { show: true, line: 'x' })).toMatchObject({
      type: document.type,
    });
  });
});

describe('what each one warns about', () => {
  const said = (slug: string, typed: Record<string, string>) =>
    Object.keys(warnings(named(slug).checks, typed));

  it('the notice after the signing day', () => {
    const slug = 'sporazum-o-prestanku-radnog-odnosa';
    const day = { dokument_datum: '2027-01-11' };
    expect(said(slug, { ...day, obavestenje_datum: '2027-01-12' })).toEqual(['obavestenje_datum']);
    expect(said(slug, { ...day, obavestenje_datum: '2027-01-11' })).toEqual([]);
    expect(said(slug, { poslednji_dan: '2027-01-31', isplata_do: '2027-03-03' })).toEqual([
      'isplata_do',
    ]);
    expect(said(slug, { poslednji_dan: '2027-01-31', isplata_do: '2027-03-02' })).toEqual([]);
  });

  it('leave under twenty days, and a first part under ten', () => {
    const slug = 'resenje-o-godisnjem-odmoru';
    expect(said(slug, { ukupno: '19' })).toEqual(['ukupno']);
    expect(said(slug, { ukupno: '20' })).toEqual([]);
    expect(said(slug, { deo: 'Prvi deo', dana: '9', ukupno: '20' })).toEqual(['dana']);
    expect(said(slug, { deo: 'Prvi deo', dana: '10', ukupno: '20' })).toEqual([]);
    expect(said(slug, { deo: 'Drugi deo', dana: '9', ukupno: '20' })).toEqual([]);
  });

  it('a decision given late, unless the employee asked for the leave', () => {
    const slug = 'resenje-o-godisnjem-odmoru';
    const day = { dokument_datum: '2027-06-21', prvi_dan: '2027-07-05' };
    expect(said(slug, { ...day, ko_je_trazio: 'Poslodavac je odredio vreme' })).toEqual([
      'prvi_dan',
    ]);
    expect(said(slug, { ...day, ko_je_trazio: 'Zaposleni je tražio odmor' })).toEqual([]);
  });

  it('a return before the departure', () => {
    const slug = 'putni-nalog';
    expect(said(slug, { polazak: '2027-01-19', povratak: '2027-01-18' })).toEqual(['povratak']);
    expect(said(slug, { polazak: '2027-01-18', povratak: '2027-01-18' })).toEqual([]);
  });

  it('a fixed term over two years', () => {
    const slug = 'ugovor-o-radu';
    const typed = { vrsta: 'Određeno vreme', pocetak: '2027-01-18' };
    expect(said(slug, { ...typed, kraj: '2029-01-18' })).toEqual([]);
    expect(said(slug, { ...typed, kraj: '2029-01-19' })).toEqual(['kraj']);
  });
});

describe('a travel order', () => {
  const document = named('putni-nalog');

  it('fills in no amount of its own', () => {
    const typed = answered(document, { dnevnica: '', akontacija: '' });
    const whole = compose(document, typed)
      .map((block) => block.text)
      .join('\n');
    expect(whole).not.toContain('dinara');
    const open = asked(document.questions, typed).filter((field) => field.kind === 'amount');
    expect(open.map((field) => [field.required, field.hint?.includes('RSD')])).toEqual([
      [false, false],
      [false, false],
    ]);
  });

  it('asks for the vehicle only when there is one', () => {
    const names = (prevoz: string) =>
      asked(document.questions, { prevoz }).map((field) => field.name);
    expect(names('Voz')).not.toContain('registracija');
    expect(names('Službeno vozilo')).toContain('registracija');
  });
});

describe('what is wrong with an answer', () => {
  const field = (kind: DocumentField['kind'], name = 'polje', required = true): DocumentField => ({
    name,
    label: name,
    kind,
    required,
  });
  const year = currentYear();

  it.each([
    [field('amount'), 'tri hiljade', 'amount'],
    [field('amount'), '3.000,50', null],
    [field('number'), '-3', 'number'],
    [field('year'), '120000', 'year'],
    [field('year'), String(year - 2), 'year'],
    [field('year'), String(year + 1), null],
    [field('date'), '2027-02-30', 'date'],
    [field('date'), '1.2', 'date'],
    [field('date'), '2027-02-28', null],
    [field('text'), '  ', 'required'],
    [field('text', 'polje', false), '', null],
    [field('text', HEADER.pib, false), '114457216', null],
    [field('text', HEADER.pib, false), '114457217', 'pib'],
    [field('text', HEADER.mb, false), '2202642', 'mb'],
  ] as const)('%o "%s"', (one, typed, problem) => {
    expect(problemOf(one, typed)).toBe(problem);
  });

  it('while it is typed, says only what no further key can put right', () => {
    expect(problemWhileTyping(field('amount'), 'tri')).toBe('amount');
    expect(problemWhileTyping(field('amount'), '3.0')).toBeNull();
    expect(problemWhileTyping(field('text', HEADER.pib), '11445')).toBeNull();
    expect(problemWhileTyping(field('text', HEADER.pib), '114457217')).toBe('pib');
    expect(problemWhileTyping(field('text', HEADER.mb), '2202642a')).toBe('mb');
    expect(problemWhileTyping(field('year'), '202')).toBeNull();
    expect(problemWhileTyping(field('year'), '1200')).toBe('year');
  });

  it('a question that is not asked has no problem', () => {
    const rows = [field('select'), { ...field('text', 'vozilo'), when: 'polje=Auto' }];
    expect(problemsIn(rows, { polje: 'Voz' })).toEqual({});
  });
});

describe('the working days of a leave', () => {
  // 01., 02. and 07.01.2027. are holidays; the second is a Saturday.
  const free = new Set(['2027-01-01', '2027-01-02', '2027-01-07']);

  it('counts Mondays to Fridays without the holidays', () => {
    expect(workingDays('2026-12-28', '2027-01-08', free)).toBe(8);
    expect(workingDays('2027-01-08', '2027-01-04', free)).toBeNull();
  });

  it('warns when more days are written than there are', () => {
    const answers = { prvi_dan: '2026-12-28', poslednji_dan: '2027-01-08', dana: '10' };
    expect(warnings([LEAVE_FITS], answers, free).dana).toContain('ima 8 radnih dana');
    expect(warnings([LEAVE_FITS], { ...answers, dana: '8' }, free)).toEqual({});
  });
});

describe('the warnings of the employer documents', () => {
  const checksOf = (slug: string) => EMPLOYMENT_DOCUMENTS.find((one) => one.slug === slug)!;
  const doubts = (slug: string, answers: Record<string, string>) =>
    warnings(checksOf(slug).engine.checks ?? [], answers);

  it('the return is after the last day of the leave, never on it', () => {
    const leave = { prvi_dan: '2027-02-01', poslednji_dan: '2027-02-12' };
    const slug = 'resenje-o-godisnjem-odmoru';
    expect(doubts(slug, { ...leave, povratak: '2027-02-12' }).povratak).toBeTruthy();
    expect(doubts(slug, { ...leave, povratak: '2027-02-15' }).povratak).toBeUndefined();
  });

  it('a fixed term is 24 months at most', () => {
    const term = { vrsta: 'Određeno vreme', pocetak: '2027-01-01' };
    expect(doubts('ugovor-o-radu', { ...term, kraj: '2029-01-02' }).kraj).toBeTruthy();
    expect(doubts('ugovor-o-radu', { ...term, kraj: '2028-12-31' }).kraj).toBeUndefined();
  });
});

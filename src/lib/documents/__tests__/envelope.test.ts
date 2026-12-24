import { describe, expect, it } from 'vitest';
import {
  buildEnvelope,
  fill,
  formSchema,
  printable,
  questionsFor,
  readBody,
  readFields,
} from '../envelope';
import { HEADER, HEADER_FIELDS, headerFrom } from '../header';

/** Konfirs's own details, which must not appear on anybody else's document. */
const KONFIRS = { pib: '114457216', mb: '22026429', name: 'Konfirs d.o.o. Beograd' };

/** What a visitor making a document for their own company would type. */
const typed = {
  [HEADER.name]: 'Primer firma d.o.o.',
  [HEADER.address]: 'Nemanjina 4, 11000 Beograd',
  [HEADER.mb]: '21111111',
  [HEADER.pib]: '111222333',
  [HEADER.number]: '14/2027',
  datum: '31. decembra 2026',
};

const footer = { show: true, line: 'Napravljeno na konfirs.com' };

describe('the head of a document', () => {
  it('is built from what the visitor typed, not from our settings', () => {
    const head = headerFrom(typed, '2026-12-08');
    expect(head.name).toBe('Primer firma d.o.o.');
    expect(head.lines).toEqual(['Nemanjina 4, 11000 Beograd', 'PIB: 111222333', 'MB: 21111111']);
    expect(head.number).toBe('14/2027');
  });

  it('leaves out a detail nobody filled in, rather than printing a blank row', () => {
    const head = headerFrom({ [HEADER.name]: 'Pera PR' }, '2026-12-08');
    expect(head.lines).toEqual([]);
    expect(head.number).toBe('');
  });

  it('fills today in when no date was given', () => {
    expect(headerFrom({}, '2026-12-08').date).toBe('2026-12-08');
    expect(headerFrom({ [HEADER.date]: '2027-01-05' }, '2026-12-08').date).toBe('2027-01-05');
  });
});

describe('what the visitor is asked', () => {
  it('asks for the head first, then the template\u2019s own questions', () => {
    const own = readFields([{ name: 'datum', label: 'Datum', kind: 'date', required: true }]);
    const asked = questionsFor({ fields: own, letterhead: true });
    expect(asked.slice(0, HEADER_FIELDS.length)).toEqual(HEADER_FIELDS);
    expect(asked.at(-1)?.name).toBe('datum');
  });

  it('asks only the template\u2019s own where there is no letterhead', () => {
    const own = readFields([{ name: 'datum', label: 'Datum', kind: 'date', required: true }]);
    expect(questionsFor({ fields: own, letterhead: false })).toEqual(own);
  });

  it('refuses a template field that would overwrite one of the head\u2019s', () => {
    const fields = readFields([
      { name: HEADER.name, label: 'Nešto drugo', kind: 'text', required: true },
      { name: 'datum', label: 'Datum', kind: 'date', required: true },
    ]);
    expect(fields.map((one) => one.name)).toEqual(['datum']);
  });
});

describe('readFields and readBody', () => {
  it('drops a row the admin left half-filled', () => {
    const fields = readFields([
      { name: 'komisija', label: 'Članovi komisije', kind: 'textarea', required: true },
      { name: '', label: 'No name', kind: 'text' },
      { label: 'No name either' },
    ]);
    expect(fields).toHaveLength(1);
    expect(fields[0]?.kind).toBe('textarea');
  });

  it('defaults an unknown field kind to text rather than refusing the row', () => {
    expect(readFields([{ name: 'a', label: 'A', kind: 'colour' }])[0]?.kind).toBe('text');
  });

  it('drops a block whose kind the engine does not have', () => {
    const body = readBody([
      { kind: 'title', text: 'O D L U K U' },
      { kind: 'carousel', text: 'nope' },
    ]);
    expect(body.map((block) => block.kind)).toEqual(['title']);
  });
});

describe('fill', () => {
  it('puts the answers in and leaves an unknown name empty', () => {
    expect(fill('Popis počinje {{datum}}. {{nepoznato}}', { datum: '31. decembra' })).toBe(
      'Popis počinje 31. decembra. ',
    );
  });

  it('is not fooled by spacing inside the braces', () => {
    expect(fill('{{ ime }}', { ime: 'Jelena' })).toBe('Jelena');
  });
});

describe('formSchema', () => {
  const fields = readFields([
    { name: 'datum', label: 'Datum', kind: 'date', required: true },
    { name: 'iznos', label: 'Iznos', kind: 'number', required: false },
    { name: 'ime', label: 'Ime', kind: 'text', required: true },
  ]);

  it('takes a complete answer', () => {
    const parsed = formSchema(fields).safeParse({
      datum: '2026-12-31',
      iznos: '1200,50',
      ime: 'Jelena Petrović',
    });
    expect(parsed.success).toBe(true);
  });

  it('refuses a required field left empty', () => {
    expect(formSchema(fields).safeParse({ datum: '2026-12-31', iznos: '', ime: '' }).success).toBe(
      false,
    );
  });

  it('refuses a date that is not one', () => {
    expect(
      formSchema(fields).safeParse({ datum: '31.12.2026.', iznos: '', ime: 'Jelena' }).success,
    ).toBe(false);
  });

  it('ignores a field the document does not declare', () => {
    const parsed = formSchema(fields).safeParse({
      datum: '2026-12-31',
      iznos: '',
      ime: 'Jelena',
      potpis: 'something the form did not ask for',
    });
    expect(parsed.success).toBe(true);
    expect(parsed.success && 'potpis' in parsed.data).toBe(false);
  });
});

describe('buildEnvelope', () => {
  const document = {
    type: 'act.decision',
    fields: readFields([{ name: 'datum', label: 'Datum', kind: 'date', required: true }]),
    letterhead: true,
    body: readBody([
      { kind: 'preamble', text: 'Direktor donosi' },
      { kind: 'title', text: 'O D L U K U\nO POPISU' },
      { kind: 'point', text: 'Popis počinje {{datum}}.' },
      { kind: 'text', text: '{{nepostojece}}' },
      { kind: 'signature', text: 'Veljko Stanojević', role: 'Direktor' },
    ]),
  };

  const envelope = buildEnvelope(document, typed, footer, { today: '2026-12-08' });
  const body = envelope.document as {
    number: string;
    footer: string;
    blocks: Record<string, unknown>[];
  };

  it('names the type the row carries and nothing else', () => {
    expect(envelope.type).toBe('act.decision');
    expect(envelope.schemaVersion).toBe('1');
    expect(envelope.locale).toEqual({ lang: 'sr', script: 'Latn' });
  });

  it('opens with the visitor\u2019s own letterhead and the meta rows', () => {
    expect(body.blocks[0]).toEqual({
      k: 'letterhead',
      gap: 0,
      name: 'Primer firma d.o.o.',
      lines: ['Nemanjina 4, 11000 Beograd', 'PIB: 111222333', 'MB: 21111111'],
    });
    expect(body.blocks[1]).toEqual({
      k: 'meta',
      gap: 5,
      rows: [
        { key: 'number', value: '14/2027' },
        // The engine writes the date itself, so it is printed the same way
        // as every other date in the document and in the same script.
        { key: 'date', value: { format: 'date', value: '2026-12-08', style: 'short' } },
      ],
    });
  });

  it('splits a title into its lines and fills a point in', () => {
    expect(body.blocks[3]).toEqual({ k: 'title', gap: 5.04, lines: ['O D L U K U', 'O POPISU'] });
    expect(body.blocks[4]).toEqual({
      k: 'point',
      gap: 5.04,
      text: 'Popis počinje 31. decembra 2026.',
    });
  });

  it('leaves out a block that filled in to nothing', () => {
    expect(body.blocks.some((block) => block.k === 'text')).toBe(false);
  });

  it('ends with the signature and its role', () => {
    expect(body.blocks.at(-1)).toEqual({
      k: 'signature',
      gap: 9,
      role: 'Direktor',
      lines: ['Veljko Stanojević'],
      area: true,
    });
  });

  it('leaves the letterhead out for a family that does not take one', () => {
    const contract = buildEnvelope(
      { ...document, type: 'contract.standard', letterhead: false },
      typed,
      footer,
      { today: '2026-12-08' },
    );
    const blocks = (contract.document as { blocks: Record<string, unknown>[] }).blocks;
    expect(blocks.some((block) => block.k === 'letterhead' || block.k === 'meta')).toBe(false);
    expect(blocks[0]?.k).toBe('preamble');
  });

  it('carries the visitor\u2019s own number and the one line in the footer', () => {
    expect(body.number).toBe('14/2027');
    expect(body.footer).toBe('Napravljeno na konfirs.com');
  });

  it('leaves the number row out when the company keeps no book of numbers', () => {
    const without = buildEnvelope(document, { ...typed, [HEADER.number]: '' }, footer, {
      today: '2026-12-08',
    });
    const rows = (
      (without.document as { blocks: Record<string, unknown>[] }).blocks[1] as {
        rows: { key: string }[];
      }
    ).rows;
    expect(rows.map((row) => row.key)).toEqual(['date']);
  });

  it('prints no footer at all when the setting is off', () => {
    const quiet = buildEnvelope(
      document,
      typed,
      { show: false, line: 'x' },
      {
        today: '2026-12-08',
      },
    );
    expect((quiet.document as { footer: string }).footer).toBe('');
  });

  it('issues the document in the visitor\u2019s name, not ours', () => {
    expect(envelope.issuer).toEqual({ name: 'Primer firma d.o.o.' });
  });

  /**
   * The whole point of this round's third fix. The generator used to put
   * the Konfirs letterhead, PIB, matični broj and a Konfirs document number
   * on a decision belonging to somebody else's company.
   */
  it('carries nothing of Konfirs anywhere in it', () => {
    const text = JSON.stringify(envelope);
    expect(text).not.toContain(KONFIRS.pib);
    expect(text).not.toContain(KONFIRS.mb);
    expect(text).not.toContain(KONFIRS.name);
    expect(text).not.toContain('Timočka');
    expect(text).not.toContain('OD-POPIS');
  });
});

describe('printable', () => {
  it('writes a date the way a Serbian document prints it', () => {
    expect(printable('2026-12-31', 'date')).toBe('31.12.2026.');
    expect(printable('2027-01-05', 'date')).toBe('05.01.2027.');
  });

  it('leaves everything else exactly as it was typed', () => {
    expect(printable('1200,50', 'number')).toBe('1200,50');
    expect(printable('Ana Anić', 'text')).toBe('Ana Anić');
    // A date field that somehow holds something else is not reshaped.
    expect(printable('uskoro', 'date')).toBe('uskoro');
  });
});

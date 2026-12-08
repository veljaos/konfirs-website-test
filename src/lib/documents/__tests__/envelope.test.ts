import { describe, expect, it } from 'vitest';
import {
  buildEnvelope,
  fill,
  formSchema,
  issuerFrom,
  printable,
  readBody,
  readFields,
} from '../envelope';

const issuer = issuerFrom(
  {
    companyName: 'Konfirs d.o.o. Beograd',
    address: 'Timočka 22',
    city: '11118 Beograd-Vračar',
    pib: '114457216',
    mb: '22026429',
  },
  'office@konfirs.com',
);

describe('issuerFrom', () => {
  it('builds the letterhead and the footer', () => {
    expect(issuer.name).toBe('Konfirs d.o.o. Beograd');
    expect(issuer.lines).toEqual([
      'Timočka 22',
      '11118 Beograd-Vračar',
      'PIB: 114457216',
      'MB: 22026429',
    ]);
    expect(issuer.footer).toBe('Konfirs d.o.o. Beograd · MB: 22026429 · office@konfirs.com');
  });

  it('leaves out a detail nobody has filled in', () => {
    const thin = issuerFrom({ companyName: 'Konfirs d.o.o. Beograd' }, 'office@konfirs.com');
    expect(thin.lines).toEqual([]);
    expect(thin.footer).toBe('Konfirs d.o.o. Beograd · office@konfirs.com');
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
    number: 'OD-2027-0001',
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

  const envelope = buildEnvelope(document, { datum: '31. decembra 2026' }, issuer, {
    today: '2026-12-08',
  });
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

  it('opens with the letterhead and the meta rows', () => {
    expect(body.blocks[0]).toEqual({
      k: 'letterhead',
      gap: 0,
      name: 'Konfirs d.o.o. Beograd',
      lines: issuer.lines,
    });
    expect(body.blocks[1]).toEqual({
      k: 'meta',
      gap: 5,
      rows: [
        { key: 'number', value: 'OD-2027-0001' },
        // The engine writes the date itself, so it is printed the same way
        // as every other date in the document and in the same script.
        { key: 'date', value: { format: 'date', value: '2026-12-08', style: 'long' } },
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
      { datum: '31. decembra 2026' },
      issuer,
      { today: '2026-12-08' },
    );
    const blocks = (contract.document as { blocks: Record<string, unknown>[] }).blocks;
    expect(blocks.some((block) => block.k === 'letterhead' || block.k === 'meta')).toBe(false);
    expect(blocks[0]?.k).toBe('preamble');
  });

  it('carries the number and the footer the document is printed with', () => {
    expect(body.number).toBe('OD-2027-0001');
    expect(body.footer).toBe(issuer.footer);
  });
});

describe('printable', () => {
  it('writes a date the way a Serbian document prints it', () => {
    expect(printable('2026-12-31', 'date')).toBe('31.12.2026.');
    expect(printable('2027-01-05', 'date')).toBe('5.1.2027.');
  });

  it('leaves everything else exactly as it was typed', () => {
    expect(printable('1200,50', 'number')).toBe('1200,50');
    expect(printable('Ana Anić', 'text')).toBe('Ana Anić');
    // A date field that somehow holds something else is not reshaped.
    expect(printable('uskoro', 'date')).toBe('uskoro');
  });
});

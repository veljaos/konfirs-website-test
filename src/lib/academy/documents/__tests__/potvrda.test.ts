import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hoursInWords, potvrdaDocument } from '../potvrda';

/**
 * The Potvrda, against the sample Liro Folio renders.
 *
 * `documents/samples/documents/potvrda.json` is the document the engine drew
 * `potvrda.pdf` from, so the test is not "does this look right" but "is this
 * the same document": every block, every word and the order they come in.
 */

const SAMPLE = path.join(process.cwd(), 'documents', 'samples', 'documents', 'potvrda.json');

const INPUT = {
  number: 'KA-C86A-K842-06FX-4VTR',
  issuedOn: '17.12.2026.',
  issuedOnWords: '17. decembra 2026. godine',
  holderName: 'Jelena Marković',
  gender: 'f' as const,
  courseTitle: 'Čitanje bilansa za vlasnike',
  completedOn: '15.12.2026.',
  hours: 6,
  topics: ['prihod i trošak', 'rezultat godine', 'potraživanja i gotovina'],
  place: 'Beograd',
  billing: {
    companyName: 'Konfirs d.o.o. Beograd',
    address: 'Timočka 22',
    city: '11118 Beograd-Vračar',
    pib: '114457216',
    mb: '22026429',
  } as never,
  senderEmail: 'office@konfirs.com',
  signatory: 'Veljko Stanojević',
  signatoryRole: 'direktor',
  verifyUrl: 'akademija.konfirs.com/provera',
  withNumber: true,
  signatureBox: false,
  logo: { mime: 'image/svg+xml', data: 'LOGO' },
  qr: { mime: 'image/png', data: 'QR' },
};

describe('the Potvrda o završenoj obuci', () => {
  it('is the document the sample was drawn from', () => {
    const sample = JSON.parse(readFileSync(SAMPLE, 'utf8')) as Record<string, unknown>;
    expect(potvrdaDocument(INPUT)).toEqual(sample);
  });

  it('says who finished what, in the right gender', () => {
    const blocks = (potvrdaDocument(INPUT).document as { blocks: { text?: string }[] }).blocks;
    const body = blocks.map((block) => block.text ?? '').join(' ');
    expect(body).toContain('Jelena Marković završila obuku');
    expect(body).toContain('„Čitanje bilansa za vlasnike”');

    const his = potvrdaDocument({ ...INPUT, gender: 'm', holderName: 'Marko Marković' });
    const hisBody = (his.document as { blocks: { text?: string }[] }).blocks
      .map((block) => block.text ?? '')
      .join(' ');
    expect(hisBody).toContain('Marko Marković završio obuku');
  });

  it('counts hours the way Serbian counts them', () => {
    expect(hoursInWords(1)).toBe('1 čas');
    expect(hoursInWords(2)).toBe('2 časa');
    expect(hoursInWords(4)).toBe('4 časa');
    expect(hoursInWords(5)).toBe('5 časova');
    expect(hoursInWords(11)).toBe('11 časova');
    expect(hoursInWords(12)).toBe('12 časova');
    expect(hoursInWords(21)).toBe('21 čas');
    expect(hoursInWords(22)).toBe('22 časa');
    expect(hoursInWords(25)).toBe('25 časova');
  });

  it('drops the number, the QR and the line about checking it when they are off', () => {
    const plain = potvrdaDocument({ ...INPUT, withNumber: false });
    expect((plain.document as { number?: string }).number).toBeUndefined();
    expect((plain.document as { qr?: unknown }).qr).toBeUndefined();
    expect((plain.assets as Record<string, unknown>).qr).toBeUndefined();

    const text = (plain.document as { blocks: { text?: string }[] }).blocks
      .map((block) => block.text ?? '')
      .join(' ');
    expect(text).not.toContain('Verodostojnost');
  });

  it('leaves the topics out when a training has none', () => {
    const none = potvrdaDocument({ ...INPUT, topics: [] });
    const blocks = (none.document as { blocks: { k: string }[] }).blocks;
    expect(blocks.some((block) => block.k === 'numbered-sub')).toBe(false);
  });

  it('says nothing about hours when the training records none', () => {
    const none = potvrdaDocument({ ...INPUT, hours: null });
    const text = (none.document as { blocks: { text?: string }[] }).blocks
      .map((block) => block.text ?? '')
      .join(' ');
    expect(text).not.toContain('trajanju');
  });
});

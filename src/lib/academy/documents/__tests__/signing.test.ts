import { describe, expect, it, vi } from 'vitest';
import { documentNumber } from '../numbers';

// `signing.ts` reaches for the real Payload client at import time, which
// needs the whole admin configuration. What is tested here is three pure
// functions, so the module only has to exist.
vi.mock('@/lib/payload/client', () => ({
  payloadClient: () => Promise.reject(new Error('not used in this test')),
}));

const { languageInText, numberInText, readFilename } = await import('../signing');

/**
 * Matching a signed file back to the document it belongs to.
 *
 * It used to be matched by its file name, split on spaces. That works right
 * up until something renames the file, which is what a signing tool, a
 * browser, a mail client and a person all do. The real case:
 * `Potvrda_KA-HHWD-ZG0B-CCR6-EX96_sr-Latn_-_eUprava.pdf` came back from
 * eUprava and was refused as an unknown number.
 *
 * The number is on the page and carries its own check character, so that is
 * what is read now, and the file name is only the fallback.
 */

const NUMBER = documentNumber({
  kind: 'potvrda',
  enrolmentId: 11,
  holderName: 'Jelena Marković',
  courseId: 3,
  completedOn: '2026-12-17',
  key: Buffer.from('a-key-for-the-test'),
});

describe('the number printed on the page', () => {
  it('is found in the words of the document', () => {
    const pages = [
      `KONFIRS AKADEMIJA POTVRDA Broj ${NUMBER} Jelena Marković Čitanje bilansa za vlasnike`,
    ];
    expect(numberInText(pages)).toBe(NUMBER);
  });

  it('is found however the page is spaced and cased', () => {
    expect(numberInText([`broj: ${NUMBER.toLowerCase()}, izdato 17.12.2026.`])).toBe(NUMBER);
  });

  it('ignores something that only looks like a number', () => {
    // The right shape, the wrong check character.
    const broken = `${NUMBER.slice(0, -1)}${NUMBER.endsWith('A') ? 'B' : 'A'}`;
    expect(numberInText([`Broj ${broken}`])).toBeNull();
  });

  it('answers nothing for a page with no number on it', () => {
    expect(numberInText(['Ovo je neki drugi dokument.'])).toBeNull();
  });

  it('reads the language off the page', () => {
    expect(languageInText(['КОНФИРС АКАДЕМИЈА ПОТВРДА'])).toBe('sr-Cyrl');
    expect(languageInText(['KONFIRS ACADEMY Certificate of completion'])).toBe('en');
    expect(languageInText(['Konfirs Akademija, potvrda o završenoj obuci'])).toBeNull();
  });
});

describe('the file name, as a fallback', () => {
  it('reads the ordinary name we hand out', () => {
    expect(readFilename(`Potvrda ${NUMBER} sr-Latn.pdf`)).toEqual({
      number: NUMBER,
      lang: 'sr-Latn',
    });
  });

  /** The real file eUprava sent back, which used to be refused. */
  it('reads the name with underscores and a suffix', () => {
    expect(readFilename(`Potvrda_${NUMBER}_sr-Latn_-_eUprava.pdf`)).toEqual({
      number: NUMBER,
      lang: 'sr-Latn',
    });
  });

  it('reads a name a browser has numbered', () => {
    expect(readFilename(`Sertifikat ${NUMBER} en (1).pdf`)).toEqual({
      number: NUMBER,
      lang: 'en',
    });
  });

  it('falls back to Serbian latin when the language was dropped', () => {
    expect(readFilename(`${NUMBER}.pdf`)).toEqual({ number: NUMBER, lang: 'sr-Latn' });
  });

  it('matches the language whatever its casing', () => {
    expect(readFilename(`Potvrda_${NUMBER}_SR-CYRL.pdf`)?.lang).toBe('sr-Cyrl');
  });

  it('answers nothing when there is no number in the name', () => {
    expect(readFilename('Potvrda potpisano.pdf')).toBeNull();
    // A string of the right shape but the wrong check character is not a
    // number, and a near miss must not find somebody else's document.
    expect(readFilename('Potvrda KA-AAAA-BBBB-CCCC-DDDD sr-Latn.pdf')).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { chunksOf } from '../chunks';
import { fold, mark, termsOf, windowAround } from '../highlight';
import { looksLikeAQuestion } from '../hybrid';
import { toVectorLiteral } from '../embed';

describe('cutting a document into passages', () => {
  it('puts the name of the thing in a chunk of its own', () => {
    const chunks = chunksOf('Amortizacija', 'Dug tekst o tome.', 'Trošenje sredstva kroz vreme.');
    expect(chunks[0]?.text).toBe('Amortizacija\n\nTrošenje sredstva kroz vreme.');
    expect(chunks[1]?.text).toContain('Dug tekst');
  });

  it('carries the title into every passage', () => {
    const body = Array.from({ length: 8 }, (_, index) =>
      `Paragraf broj ${String(index)}. `.repeat(20),
    ).join('\n\n');
    const chunks = chunksOf('Naslov', body);
    expect(chunks.length).toBeGreaterThan(2);
    for (const chunk of chunks) expect(chunk.text.startsWith('Naslov')).toBe(true);
  });

  it('numbers the passages from zero, without a gap', () => {
    const body = Array.from({ length: 6 }, (_, index) =>
      `Rečenica ${String(index)}. `.repeat(30),
    ).join('\n\n');
    const chunks = chunksOf('Naslov', body, 'Sažetak');
    expect(chunks.map((chunk) => chunk.position)).toEqual(chunks.map((_, index) => index));
  });

  it('does not leave a scrap of two words as a passage', () => {
    // The first chunk is the name, which is as short as the name. The ones
    // after it are passages, and a passage of one word is not worth a vector.
    const chunks = chunksOf('Naslov', `${'Dugačak paragraf. '.repeat(60)}\n\nKraj.`);
    expect(chunks.slice(1).every((chunk) => chunk.text.length > 60)).toBe(true);
    expect(chunks.at(-1)?.text).toContain('Kraj.');
  });

  it('gives an empty document nothing but its name', () => {
    expect(chunksOf('Samo naslov', '')).toEqual([{ position: 0, text: 'Samo naslov' }]);
  });
});

describe('telling a question from a word', () => {
  it('knows a question when it sees one', () => {
    expect(looksLikeAQuestion('Kada mi stiže PDV?')).toBe(true);
    expect(looksLikeAQuestion('kako se obračunava porez na zaradu')).toBe(true);
    expect(looksLikeAQuestion('da li moram u PDV ako prodajem usluge')).toBe(true);
  });

  it('leaves a code or a term alone', () => {
    expect(looksLikeAQuestion('PPP-PD')).toBe(false);
    expect(looksLikeAQuestion('amortizacija')).toBe(false);
    expect(looksLikeAQuestion('obrazac M-4')).toBe(false);
  });
});

describe('marking what matched', () => {
  it('folds both scripts and the diacritics onto one another', () => {
    expect(fold('Ćevapi')).toBe('cevapi');
    expect(fold('ПОРЕЗ')).toBe('porez');
    expect(fold('Đorđe')).toBe('dorde');
  });

  it('keeps one character for one character, so a mark cannot drift', () => {
    for (const text of ['Њива', 'Џak', 'ljubav', 'ПОРЕЗ', 'Ćirilica']) {
      expect(fold(text).length).toBe(text.length);
    }
  });

  it('marks the word that was searched for', () => {
    const runs = mark('Porez na zaradu se plaća mesečno.', 'porez');
    expect(runs.filter((run) => run.hit).map((run) => run.text)).toEqual(['Porez']);
    expect(runs.map((run) => run.text).join('')).toBe('Porez na zaradu se plaća mesečno.');
  });

  it('marks across the scripts', () => {
    const runs = mark('Порез на зараду', 'porez');
    expect(runs.filter((run) => run.hit).map((run) => run.text)).toEqual(['Порез']);
  });

  it('never loses a character, whatever it marks', () => {
    const text = 'Ćevapi, đevrek i džem: sve sa Њ i Љ.';
    expect(
      mark(text, 'cevapi dzem')
        .map((run) => run.text)
        .join(''),
    ).toBe(text);
  });

  it('leaves the short words out', () => {
    expect(termsOf('da li je porez')).toEqual(['porez']);
  });

  it('shows the part of a passage that matched', () => {
    const passage = `${'uvod '.repeat(80)}amortizacija je trošenje ${'kraj '.repeat(80)}`;
    const shown = windowAround(passage, 'amortizacija', 120);
    expect(shown).toContain('amortizacija');
    expect(shown.length).toBeLessThan(170);
    expect(shown.startsWith('…')).toBe(true);
  });

  it('shows the beginning when nothing matched', () => {
    const shown = windowAround('a'.repeat(400), 'nepostojeca', 100);
    expect(shown.endsWith('…')).toBe(true);
  });
});

describe('a vector, as Postgres reads it', () => {
  it('is a bracketed list of numbers', () => {
    expect(toVectorLiteral([0.5, -0.25, 0])).toBe('[0.500000,-0.250000,0.000000]');
  });
});

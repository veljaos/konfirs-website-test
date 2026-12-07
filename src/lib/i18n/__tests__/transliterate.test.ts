import { describe, expect, it } from 'vitest';
import {
  bothScripts,
  cyrillicToLatin,
  latinToCyrillic,
  toSearchLatin,
} from '../transliterate';

describe('latinToCyrillic', () => {
  it('reads lj, nj and dž as single letters', () => {
    expect(latinToCyrillic('Ljubljana')).toBe('Љубљана');
    expect(latinToCyrillic('njegov')).toBe('његов');
    expect(latinToCyrillic('džep')).toBe('џеп');
    expect(latinToCyrillic('NJEGOV')).toBe('ЊЕГОВ');
  });

  it('splits a digraph that straddles a prefix', () => {
    expect(latinToCyrillic('nadživeti')).toBe('надживети');
    expect(latinToCyrillic('nadživela')).toBe('надживела');
    expect(latinToCyrillic('injekcija')).toBe('инјекција');
    expect(latinToCyrillic('konjunktura')).toBe('конјунктура');
    expect(latinToCyrillic('podžanr')).toBe('поджанр');
  });

  it('maps the whole alphabet, upper and lower case', () => {
    expect(latinToCyrillic('abcčćdđefghijklmnoprsštuvzž')).toBe(
      'абцчћдђефгхијклмнопрсштувзж',
    );
    expect(latinToCyrillic('ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ')).toBe(
      'АБЦЧЋДЂЕФГХИЈКЛМНОПРСШТУВЗЖ',
    );
  });

  it('leaves wordmarks, addresses and links in Latin', () => {
    expect(latinToCyrillic('Konfirs vodi knjige')).toBe('Konfirs води књиге');
    expect(latinToCyrillic('Liro je gotov proizvod')).toBe('Liro је готов производ');
    expect(latinToCyrillic('Pišite na office@konfirs.com')).toBe(
      'Пишите на office@konfirs.com',
    );
    expect(latinToCyrillic('Vidi https://konfirs.com/usluge danas')).toBe(
      'Види https://konfirs.com/usluge данас',
    );
  });

  it('keeps punctuation, digits and formatting as they are', () => {
    expect(latinToCyrillic('7. 12. 2026. — 1.234,56 RSD')).toBe(
      '7. 12. 2026. — 1.234,56 РСД',
    );
  });

  it('is empty-safe', () => {
    expect(latinToCyrillic('')).toBe('');
  });
});

describe('cyrillicToLatin', () => {
  it('maps single letters and digraph letters', () => {
    expect(cyrillicToLatin('порез')).toBe('porez');
    expect(cyrillicToLatin('Љубљана')).toBe('Ljubljana');
    expect(cyrillicToLatin('ЊЕГОВ')).toBe('NJEGOV');
    expect(cyrillicToLatin('џеп')).toBe('džep');
  });

  it('round-trips a sentence authored in Latin', () => {
    const latin = 'Knjigovodstvo za male firme, bez čekanja i bez žurbe.';
    expect(cyrillicToLatin(latinToCyrillic(latin))).toBe(latin);
  });
});

describe('toSearchLatin', () => {
  it('reduces both scripts and both cases to one form', () => {
    expect(toSearchLatin('порез')).toBe('porez');
    expect(toSearchLatin('Porez')).toBe('porez');
    expect(toSearchLatin('POREZ')).toBe('porez');
  });

  it('keeps diacritics, which the search engine folds itself', () => {
    expect(toSearchLatin('Čačak')).toBe('čačak');
  });
});

describe('bothScripts', () => {
  it('yields a field that matches a query in either script', () => {
    const indexed = bothScripts('porez na dodatu vrednost');
    expect(indexed).toContain('porez na dodatu vrednost');
    expect(indexed).toContain('порез на додату вредност');
  });
});

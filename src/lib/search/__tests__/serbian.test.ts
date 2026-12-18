import { describe, expect, it } from 'vitest';
import {
  fold,
  latin,
  lexicalQuery,
  looksLikeACode,
  stemWord,
  stems,
  tokens,
  yearIn,
} from '../serbian';

/**
 * The three things that stop a Serbian search from working, each checked on
 * the words people actually type.
 */

describe('folding', () => {
  it('brings the two scripts together', () => {
    expect(fold('Порез')).toBe('porez');
    expect(fold('Porez')).toBe('porez');
    expect(fold('ПОРЕЗ')).toBe('porez');
  });

  it('makes dj and đ meet, which is the point of the fold', () => {
    expect(fold('pređite')).toBe('predjite');
    expect(fold('predjite')).toBe('predjite');
    expect(fold('Ђорђе')).toBe('djordje');
  });

  it('drops the other diacritics', () => {
    expect(fold('Čačak')).toBe('cacak');
    expect(fold('Šabac')).toBe('sabac');
    expect(fold('žiro')).toBe('ziro');
    expect(fold('džak')).toBe('dzak');
    expect(fold('Њива')).toBe('njiva');
  });

  it('keeps the diacritics in the exact Latin form', () => {
    expect(latin('Порез на зараду')).toBe('porez na zaradu');
    expect(latin('Čačak')).toBe('čačak');
  });

  it('cuts words on anything that is not a letter or a digit', () => {
    expect(tokens('PPP-PD, rok: 2027.')).toEqual(['ppp', 'pd', 'rok', '2027']);
  });
});

describe('codes', () => {
  it('knows a form code and a number from an ordinary word', () => {
    expect(looksLikeACode('POPDV')).toBe(true);
    expect(looksLikeACode('PIB')).toBe(true);
    expect(looksLikeACode('2027')).toBe(true);
    expect(looksLikeACode('114457216')).toBe(true);
    expect(looksLikeACode('porez')).toBe(false);
    expect(looksLikeACode('Amortizacija')).toBe(false);
  });

  it('leaves a code exactly as it is, rather than stemming it', () => {
    expect(stemWord('popdv')).toBe('popdv');
    expect(stemWord('2027')).toBe('2027');
  });
});

describe('stemming', () => {
  /** Every case of the same noun has to land on the same stem. */
  const sameStem = (words: string[]) => {
    const found = new Set(words.map((word) => stemWord(fold(word))));
    expect([...found]).toHaveLength(1);
  };

  it('brings the cases of a noun together', () => {
    sameStem(['porez', 'poreza', 'porezu', 'porezom', 'porezi', 'porezima']);
    sameStem(['zarada', 'zarade', 'zaradi', 'zaradu', 'zaradom', 'zaradama']);
    sameStem(['rok', 'roka', 'roku', 'rokom', 'rokovi', 'rokova', 'rokovima']);
  });

  it('brings an adjective together with its cases', () => {
    sameStem(['poreski', 'poreska', 'poresko', 'poreske', 'poreskog', 'poreskim']);
  });

  it('leaves a short word alone, because the stem would stop telling words apart', () => {
    expect(stemWord('pdv')).toBe('pdv');
    expect(stemWord('rok')).toBe('rok');
    expect(stemWord('ime')).toBe('ime');
  });

  it('never cuts a word down to nothing', () => {
    for (const word of ['oni', 'ovi', 'ima', 'ama', 'ste']) {
      expect(stemWord(word).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('turns a text into its stems, once each', () => {
    const out = stems('Porez na zaradu i porezi na zarade');
    expect(out).toContain(stemWord('porez'));
    expect(new Set(out).size).toBe(out.length);
  });
});

describe('a question as a query', () => {
  it('drops the scaffolding and keeps the subject', () => {
    expect(lexicalQuery('Šta znači amortizacija?')).toBe('amortizacija');
    expect(lexicalQuery('Koliko je prag za PDV u 2027?')).toBe('prag pdv 2027');
    expect(lexicalQuery('Da li moram da predam POPDV')).toBe('predam popdv');
  });

  it('hands the query on whole when nothing would be left', () => {
    expect(lexicalQuery('kako')).toBe('kako');
    expect(lexicalQuery('da li')).toBe('da li');
  });

  it('finds the year a question is about', () => {
    expect(yearIn('prag za PDV 2027')).toBe(2027);
    expect(yearIn('prag za PDV')).toBeNull();
    // A PIB is nine digits and is not a year.
    expect(yearIn('PIB 114457216')).toBeNull();
  });
});

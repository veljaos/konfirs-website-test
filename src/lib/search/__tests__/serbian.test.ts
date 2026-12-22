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
    expect(looksLikeACode('PPPD')).toBe(true);
    expect(looksLikeACode('PIB')).toBe(true);
    expect(looksLikeACode('2027')).toBe(true);
    expect(looksLikeACode('114457216')).toBe(true);
    expect(looksLikeACode('porez')).toBe(false);
    expect(looksLikeACode('Amortizacija')).toBe(false);
  });

  it('leaves a code exactly as it is, rather than stemming it', () => {
    expect(stemWord('pppd')).toBe('pppd');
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
    expect(lexicalQuery('Da li moram da predam PPP-PD')).toBe('predam ppp pd');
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

/**
 * The words round 7c found the stemmer getting wrong.
 *
 * Every pair here is a base form and an inflected one that a reader may
 * type either way. They used to land in different places, which is worse
 * than over-stemming both: a reader typing "sistem" did not match a title
 * that said "sistemu". The stemmer now cuts more than once, so the two
 * meet, and two endings that read as case endings but are the end of a
 * common noun, "ma" and "mi", are gone.
 */
describe('a base form and an inflected one meet', () => {
  const pairs: [string, string][] = [
    ['sistem', 'sistemu'],
    ['popis', 'popisu'],
    ['prag', 'praga'],
    ['rok', 'rokovi'],
    ['rok', 'rokova'],
    ['porez', 'poreza'],
    ['porez', 'porezima'],
    ['poreski', 'poreskom'],
    ['firma', 'firmi'],
    ['firma', 'firme'],
    ['firma', 'firmama'],
    ['forma', 'forme'],
    ['cena', 'ceni'],
    ['kontrola', 'kontroli'],
    ['odluka', 'odluku'],
    ['obuka', 'obuke'],
    ['seminar', 'seminaru'],
    ['zarada', 'zaradama'],
    ['faktura', 'fakture'],
    ['bilans', 'bilansu'],
    ['kurs', 'kursu'],
    ['iznos', 'iznosu'],
    ['doprinos', 'doprinosa'],
    ['izvestaj', 'izvestaji'],
    ['knjiga', 'knjige'],
  ];

  it.each(pairs)('%s and %s have the same stem', (one, two) => {
    expect(stemWord(one)).toBe(stemWord(two));
  });

  it('does not cut a derived word down to nothing', () => {
    // Three letters of nothing meet half the dictionary. "Ulaska" used to
    // come back as "ula"; a derivational ending now keeps four letters,
    // while a plain case ending still keeps three so that "tema" and
    // "rokovi" can come back to "tem" and "rok".
    for (const word of ['ulaska', 'gradjevinski', 'poslovanja', 'knjigovodstvo']) {
      expect(stemWord(word).length, word).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('a message, rather than a search', () => {
  it('drops the wrapping and keeps the words that matter', () => {
    /*
     * "Jedno pitanje" is left in, and that is a decision rather than an
     * oversight. Round 8 put both words on the list of things a person
     * wraps a question in; round 9 found that this is also the name of a
     * service on Intelligence, and with the words thrown away that page
     * could not be found by its own name. A word that names a page is
     * never dropped, and the price is two extra words in a long message,
     * which the ranking can carry.
     */
    expect(
      lexicalQuery(
        'pozdrav, imam jedno pitanje, jel moze neko da mi kaze koliko kosta knjigovodstvo za doo, hvala unapred',
      ),
    ).toBe('jedno pitanje kosta knjigovodstvo doo');
  });

  it('keeps the words that carry the question', () => {
    // "sistem", "prag" and "ulazak" are the subject, not scaffolding: they
    // must survive both the question words and the index's stop words.
    const kept = lexicalQuery('Koliki je prag za ulazak u sistem PDV-a?');
    for (const word of ['prag', 'ulazak', 'sistem', 'pdv']) {
      expect(kept, word).toContain(word);
    }
  });
});

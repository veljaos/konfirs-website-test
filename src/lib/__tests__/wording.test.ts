import { describe, expect, it } from 'vitest';
import { adminCopy, otherCopy, pageCopy } from './sources/copy';

/**
 * The words this platform uses, one rule per decision of 22. and 23.12.2026.
 *
 * Everything a person can read is read here: the pages the seed writes, both
 * catalogues, the e-mails, the documents, and the admin.
 */
const seen = [...pageCopy, ...otherCopy];
const everything = [...seen, ...adminCopy];

/** A sentence, or a label, and not a key, a class name or an address. */
const isSerbian = (text: string) =>
  /[šđčćžŠĐČĆŽ]|\b(i|je|na|za|se|sa|u|od|ne|Vi|Vam|Vaš[aeu]?)\b/.test(text);

const wrong = (list: [string, string][], pattern: RegExp, except?: RegExp) =>
  list
    .filter(([, text]) => pattern.test(except ? text.replace(except, '') : text))
    .map(([where, text]) => `${where}: ${text.slice(0, 140)}`);

const inSerbian = everything.filter(
  ([where, text]) =>
    !where.startsWith('en:') && isSerbian(text) && !/^import |className/.test(text),
);
const inEnglish = seen.filter(([where, text]) => where.startsWith('en:') || !isSerbian(text));

describe('one word for e-mail', () => {
  it('is "imejl" in Serbian', () => {
    // An address (`office@…`), a keyword people type and a field's own name
    // are not sentences.
    const seedSearch = /scripts\/seed\/search|knowledge/;
    expect(
      wrong(
        inSerbian.filter(([where]) => !seedSearch.test(where)),
        /(?<![a-zšđčćž.])(e-?po[šs]t[a-z]+|e-?adres[a-z]+|e-mail[a-z]*|email|mejl(?!ing)[a-z]*)\b(?![-:.@/=}])/i,
      ),
    ).toEqual([]);
  });

  it('is "email" in English', () => {
    expect(wrong(inEnglish, /\be-mail/i)).toEqual([]);
  });
});

describe('English does not talk about telephoning either', () => {
  for (const pattern of [
    /\btelephone(?! bill|,)\b/i,
    /\bno (phone |telephone )?calls?\b/i,
    /\bno meetings?\b/i,
    /\bphone (call|number)s?\b/i,
    /\b(call us|give us a call|by phone)\b/i,
  ]) {
    it(`never writes ${pattern.source}`, () => {
      expect(wrong(inEnglish, pattern)).toEqual([]);
    });
  }
});

describe('how long things take', () => {
  it('is 48 hours for the report on Insights, and never 24', () => {
    const insights = seen.filter(
      ([where, text]) =>
        /pages\/insights|trialReport/.test(where) || /bilans i dobijate/.test(text),
    );
    expect(insights.length).toBeGreaterThan(50);
    expect(wrong(insights, /\b24\s+(sat|čas|hour)/i)).toEqual([]);
    expect(insights.some(([, text]) => /48 časova/.test(text))).toBe(true);
  });

  it('is three minutes for the questionnaire', () => {
    // The list of cookies says ten minutes of a cookie, not of the questionnaire.
    const aboutIt = seen.filter(
      ([where, text]) => !where.includes('seed/legal') && /upitnik|questionnaire/i.test(text),
    );
    expect(
      wrong(aboutIt, /\b(dva|pet|deset|par|five|ten|two|under three|2|5|10)\s+minut/i),
    ).toEqual([]);
    expect(wrong(seen, /\bpar minuta\b|\bdeset minuta\b/i)).toEqual([]);
  });
});

describe('abbreviations take their ending', () => {
  it('in the genitive: u sistemu PDV-a, obveznik PDV-a', () => {
    expect(
      wrong(
        inSerbian,
        /\b(sistem[a-z]*|obvezni[a-zčć]+|stop[a-z]+|prag[a-z]*|bez|iznos[a-z]*|povraćaj[a-z]*|osnovic[a-z]+) PDV(?![-\p{L}])/u,
      ),
    ).toEqual([]);
  });

  it('once', () => {
    expect(wrong(everything, /\b(PDV|APR|SEF|NBS)-[a-z]{1,3}-[a-z]/)).toEqual([]);
  });
});

describe('Serbian quotation marks', () => {
  it('close with ”, never with “', () => {
    expect(wrong(everything, /„[^”“]*“/)).toEqual([]);
  });
});

describe('nothing a visitor reads is a note to ourselves', () => {
  // A marked text reaches nobody; what is left is on a page.
  // The seed's own notes ("koje Veljko potvrđuje pre objave") are written
  // into a field only the admin shows; the crawl in e2e/links.spec.ts reads
  // the pages themselves for the same words.
  const published = seen.filter(
    ([, text]) => !/\[PLACEHOLDER\]|koj[eu] Veljko potvrđuje pre/.test(text),
  );

  it('holds no [PROVERITI', () => {
    expect(wrong(pageCopy, /\[PROVERITI/)).toEqual([]);
  });

  it('never says who types what, or names the admin', () => {
    expect(
      wrong(
        published.filter(
          ([where, text]) =>
            !/drafts|seed\/legal|types\.ts|seed\/(index|users)|templates\.ts/.test(where) &&
            isSerbian(text),
        ),
        /\badminu\b|\bu admin(-u|istraciji)\b|Veljko\s+(ih\s+|ga\s+|je\s+)?(piše|pise|upisuje|unosi|dopisuje|potvrđuje)/i,
      ),
    ).toEqual([]);
  });
});

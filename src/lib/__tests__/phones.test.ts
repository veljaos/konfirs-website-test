import { describe, expect, it } from 'vitest';
import { otherCopy, pageCopy } from './sources/copy';

/**
 * Konfirs does not telephone, and does not say so either.
 *
 * The decision is that nothing a visitor reads mentions phoning, in any
 * direction: no number, no "call us", and no promise that we will not call.
 * "Ne zovemo telefonom" was written to reassure, but it puts the telephone
 * on the page, invites the question whether a call can be arranged, and
 * reads as a complaint about other accountants.
 *
 * A phone as a device is a different thing and stays: an invoice approved
 * on a phone, an authenticator app on a phone, the telephone bill as a cost
 * in a profit and loss account. Only the three phrases below are banned,
 * and each is banned because it is about telephoning somebody.
 */

const FORBIDDEN: [string, RegExp][] = [
  ['"ne zovemo"', /\bne\s+zovemo\b/i],
  ['"telefonom"', /\btelefonom\b/i],
  ['"bez telefona"', /\bbez\s+telefona\b/i],
  ['"we do not telephone"', /\bwe\s+do\s+not\s+telephone\b/i],
  ['"lose your phone"', /\blose\s+your\s+phone\b/i],
];

const everything = [...pageCopy, ...otherCopy];

/**
 * "Sastanak ili poziv" is how Veljko himself named one service of the price
 * list. The whole sentence is let through and nothing like it: no number,
 * no booking, and no second place that offers a call.
 */
const HIS_OWN = new Set([
  'Poresko i poslovno savetovanje, sastanak ili poziv',
  'Tax and business advice, a meeting or a call',
]);
const CALLS: [string, RegExp][] = [
  [
    'a call offered',
    /\b(sastanak ili poziv|zakaži\p{L}* (poziv|razgovor|sastanak)|meeting or a call|book a call)\b/iu,
  ],
];

describe('no talk about telephoning', () => {
  for (const [name, pattern] of CALLS) {
    it(`never writes ${name}, but for the one service named that way`, () => {
      const said = everything.filter(([, text]) => pattern.test(text));
      expect(said.filter(([, text]) => !HIS_OWN.has(text))).toEqual([]);
      expect(said.length).toBeGreaterThan(0);
    });
  }

  it('reads enough copy to be worth trusting', () => {
    expect(everything.length).toBeGreaterThan(2000);
  });

  for (const [name, pattern] of FORBIDDEN) {
    it(`never writes ${name}`, () => {
      const wrong = everything
        .filter(([, text]) => pattern.test(text))
        .map(([where, text]) => `${where}: ${text.slice(0, 110)}`);
      expect(wrong).toEqual([]);
    });
  }

  it('still allows a phone as a device', () => {
    const device = everything.filter(([, text]) => /\bna telefonu\b/i.test(text));
    expect(device.length).toBeGreaterThan(0);
  });
});

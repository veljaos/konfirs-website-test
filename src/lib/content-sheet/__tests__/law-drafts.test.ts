import { describe, expect, it, vi } from 'vitest';
import { BUSINESS_DOCUMENTS } from '../../../../scripts/seed/business-documents';
import { CRITERIA } from '../../../../scripts/seed/independence';
import { correctedDeadlines, DEADLINES } from '../../../../scripts/seed/deadlines';
import { EMPLOYMENT_DOCUMENTS } from '../../../../scripts/seed/employment-documents';
import { ACTS, actLink } from '../../../../scripts/seed/knowledge/acts';
import { TITLES, TITLES_EXPLAINED } from '../../../../scripts/seed/titles';
import { MINIMUM_WAGE, NON_TAXABLE, withYearly } from '../../../../scripts/seed/yearly';
import { isUnread } from '@/lib/blocks/placeholders';
import { richTextFromDraft } from '@/lib/payload/rich-text';
import { parseRules } from '@/lib/deadlines';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));
const { draftBody, KNOWLEDGE_DRAFTS, noteOf } = await import('../../../../scripts/seed/knowledge');

/** The addresses these texts may lead to without a database to ask. */
const KNOWN = new Set([
  '/upitnik',
  '/kontakt',
  '/kalendar-rokova',
  '/neoporezivi-iznosi',
  '/racunovodstvo',
  '/administracija',
  ...KNOWLEDGE_DRAFTS.map((one) => `/baza-znanja/${one.slug}`),
  ...[...BUSINESS_DOCUMENTS, ...EMPLOYMENT_DOCUMENTS].map((one) => `/dokumenti/${one.slug}`),
  ...['otpremnina', 'zatezna-kamata', 'pdv-prag', 'test-samostalnosti', 'neto-bruto'].map(
    (slug) => `/kalkulatori/${slug}`,
  ),
]);

describe.each(KNOWLEDGE_DRAFTS.map((one) => [one.slug, one] as const))('%s', (_slug, draft) => {
  const body = draftBody(draft);

  it('is a draft with its sources, each with a link and the day it was read', () => {
    expect(isUnread(noteOf(draft))).toBe(true);
    expect(draft.sources.length).toBeGreaterThan(0);
    for (const [act, articles] of draft.sources) {
      expect(body).toContain(actLink(act));
      expect(articles, act).not.toBe('');
    }
    expect(body).toMatch(/Pročitano 31\.12\.2026\./);
  });

  it('follows the rules of the copy and says nothing to itself', () => {
    const whole = [draft.title, draft.summary, body, ...draft.questions].join('\n');
    expect(whole).not.toMatch(/[\u2013\u2014]/);
    expect(whole).not.toMatch(/(?<!\p{L})(vi|vam|vas|vaš|vaša|vaše|vašu|vašem|vašoj)(?!\p{L})/u);
    expect(isUnread(whole)).toBe(false);
    expect(() => richTextFromDraft(body)).not.toThrow();
  });

  it('leads only to pages that exist', () => {
    for (const [, href = ''] of body.matchAll(/\]\((\/[^)#?]*)/g)) {
      expect(KNOWN, href).toContain(href);
    }
  });
});

describe('the documents', () => {
  it('each name the acts they were written from', () => {
    for (const one of BUSINESS_DOCUMENTS) {
      expect(one.sources?.length, one.slug).toBeGreaterThan(0);
      expect(one.draft).toBe(true);
    }
  });

  it('two acts never share an address', () => {
    const addresses = Object.values(ACTS).map((one) => one[1]);
    expect(new Set(addresses).size).toBe(addresses.length);
  });
});

describe('the deadlines', () => {
  it('each name an article, and those Veljko has not read stay off the calendar', () => {
    for (const one of DEADLINES) expect(one.source, one.title).toMatch(/član/);
    const shown = parseRules(DEADLINES.map((one) => ({ ...one })));
    expect(shown).toHaveLength(DEADLINES.filter((one) => !one.unread).length);
    expect(shown.some((one) => one.title.startsWith('Godišnji finansijski'))).toBe(false);
  });

  it('correct the two that were wrong and leave what somebody changed', () => {
    const was = [
      { title: 'Godišnji finansijski izveštaj za APR', dayOfMonth: 30, month: 6, id: 'a' },
      { title: 'PPP-PD za zarade isplaćene prethodnog meseca', dayOfMonth: 5, id: 'b' },
      { title: 'Akontacija poreza na dobit', dayOfMonth: 16, id: 'c' },
      { title: 'Naš rok', dayOfMonth: 7, id: 'd' },
    ];
    const now = correctedDeadlines(was) ?? [];
    expect(now[0]).toMatchObject({ id: 'a', dayOfMonth: 31, month: 3, unread: true });
    expect(now[1]).toMatchObject({ id: 'b', dayOfMonth: 31, unread: true });
    expect(now[2]).toMatchObject({ id: 'c', dayOfMonth: 16 });
    expect(now[3]).toEqual(was[3]);
    expect(correctedDeadlines(now)).toBeNull();
    const mine = [{ ...was[0], dayOfMonth: 15 }];
    expect(correctedDeadlines(mine)?.[0]).toMatchObject({ dayOfMonth: 15, month: 6 });
  });
});

describe('the yearly figures', () => {
  it('are filled in where they are empty, once, and wait to be read', () => {
    const years = [
      { year: 2026, salary: { minimumWage: null }, values: [] },
      { year: 2027, salary: { minimumWage: 410 } },
    ];
    const now = withYearly(years) ?? [];
    expect(now[0]?.salary).toMatchObject({ minimumWage: MINIMUM_WAGE[2026] });
    expect(now[1]?.salary).toMatchObject({ minimumWage: 410 });
    expect(now[0]?.values).toHaveLength(NON_TAXABLE.length);
    expect(NON_TAXABLE.every((one) => one.unread === true)).toBe(true);
    expect(withYearly(now)).toBeNull();
  });
});

describe('the words from the law', () => {
  it('nine criteria, whole, without a note of ours', () => {
    expect(CRITERIA).toHaveLength(9);
    for (const one of CRITERIA) expect(one).toMatch(/^[A-ZČĆŽŠĐ].*\.$/);
    expect(isUnread(CRITERIA.join(' '))).toBe(false);
  });

  it('what a title means stays off the site until it is read', () => {
    for (const one of [...Object.values(TITLES).map((title) => title.sr), ...TITLES_EXPLAINED.sr]) {
      expect(isUnread(one)).toBe(true);
    }
  });
});

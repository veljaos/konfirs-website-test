import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

const { LEGAL_DRAFTS, FIRM_DRAFTS } = await import('../../../../scripts/seed/legal');
const { readDraft } = await import('../../../../scripts/seed/legal/parse');
const { LEGAL_KEYS, FIRM_DOCUMENTS, LEGAL_DOCUMENTS } = await import('../documents');
const { namesIn, readLegal, spans, withoutLinks } = await import('../text');
const { LEGAL_NAMES } = await import('../values');

const all = { ...LEGAL_DRAFTS, ...FIRM_DRAFTS } as Record<string, string>;
const read = (key: string) => {
  const draft = readDraft(all[key] ?? '');
  const seen = [
    draft.title,
    draft.lead,
    ...draft.articles.flatMap((one) => [one.heading, one.text]),
  ];
  return { draft, seen: seen.join('\n') };
};

describe('the legal drafts', () => {
  it('has one for each document the code asks for', () => {
    expect(Object.keys(LEGAL_DRAFTS).sort()).toEqual([...LEGAL_KEYS].sort());
    expect(Object.keys(FIRM_DRAFTS).sort()).toEqual(Object.keys(FIRM_DOCUMENTS).sort());
  });

  it.each(Object.keys(all))('%s is whole and follows the rules of the house', (key) => {
    const { draft, seen } = read(key);
    expect(draft.title).toBeTruthy();
    expect(draft.articles.length).toBeGreaterThan(0);
    for (const one of draft.articles) expect(one.text, one.heading).toBeTruthy();
    expect(seen).not.toMatch(/[—–]/);
    expect(seen).not.toMatch(/\+381|\b0\d{1,2}[ /]\d{3}/);
    expect(seen).not.toMatch(/\bemail\b|e-mail/i);
    // A reader is spoken to with a capital letter.
    expect(withoutLinks(seen)).not.toMatch(
      /(?<!\p{L})(vi|vas|vam|vaš|vaša|vaše|vašu|vašeg|vaših)(?!\p{L})/u,
    );
    // Every table is a table: each row is as wide as its head.
    for (const block of draft.articles.flatMap((one) => readLegal(one.text))) {
      if (block.kind === 'table') {
        expect(block.rows.length).toBeGreaterThan(0);
        for (const row of block.rows) expect(row.every(Boolean), row.join('|')).toBe(true);
      }
    }
    expect(draft.articles.some((one) => one.source)).toBe(true);
  });

  it.each(Object.keys(LEGAL_DRAFTS))('%s asks only for figures the settings have', (key) => {
    const { seen } = read(key);
    expect(namesIn(seen).filter((name) => !(name in LEGAL_NAMES))).toEqual([]);
    const legal = spans(seen).flatMap((one) => /^\/pravno\/(.+)$/.exec(one.href ?? '')?.[1] ?? []);
    for (const slug of legal) expect(Object.keys(LEGAL_DOCUMENTS)).toContain(slug);
  });
});

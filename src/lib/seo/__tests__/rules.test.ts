import { describe, expect, it, vi } from 'vitest';
import { postAdvice, readBody, sentences } from '../advice';
import { changedAt, textChanged } from '../changed';
import { sendIndexNow } from '../index-now';
import { follow } from '../moves';
import { headTitle, withYear, yearOf } from '../words';
import { serviceOf } from '@/lib/links/neighbours';

// Nothing here reads the database; the module that could is only on the way.
vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

describe('an address that has moved', () => {
  const rows = [
    { from: '/a', to: '/b', permanent: true },
    { from: '/b', to: '/c', permanent: true },
    { from: '/van', to: 'https://zlo.example', permanent: true },
    { from: '/krug', to: '/krug2', permanent: true },
    { from: '/krug2', to: '/krug', permanent: true },
  ];
  it('leads straight to where the page is now', () => {
    expect(follow(rows, '/a')).toEqual({ from: '/a', to: '/c', permanent: true });
    expect(follow(rows, '/a/')?.to).toBe('/c');
  });
  it('never leads off the site or in a circle', () => {
    expect(follow(rows, '/van')).toBeNull();
    expect(follow(rows, '/krug')).toBeNull();
    expect(follow(rows, '/nema')).toBeNull();
  });
});

describe('the day a text changed', () => {
  const before = { title: 'Naslov', blocks: [{ id: '1', heading: 'A', note: null }], seo: {} };
  it('does not move when the same words are saved again', () => {
    expect(textChanged(before, { ...before, blocks: [{ id: '9', heading: 'A' }] })).toBe(false);
  });
  it('does not move for what only a search engine reads', () => {
    expect(textChanged(before, { seo: { title: 'Drugo' } })).toBe(false);
  });
  it('moves with a word', () => {
    expect(textChanged(before, { blocks: [{ id: '1', heading: 'B' }] })).toBe(true);
  });
  it('is the day of publishing until then', () => {
    expect(changedAt({ publishedAt: '2027-01-02', createdAt: '2026-12-01' })).toBe('2027-01-02');
    expect(changedAt({ textChangedAt: '2027-02-01', publishedAt: '2027-01-02' })).toBe(
      '2027-02-01',
    );
  });
});

describe('the year in a title', () => {
  it('comes from the figures', () => {
    expect(withYear('Kalkulator zarada {godina} · Konfirs', 2027)).toBe(
      'Kalkulator zarada 2027 · Konfirs',
    );
  });
  it('leaves no hole when there is none', () => {
    expect(headTitle('Prag za PDV {godina} · Konfirs', 'x', 'Konfirs')).toBe(
      'Prag za PDV · Konfirs',
    );
  });
  it('is read from the dates of a text, or from its own note', () => {
    expect(yearOf({ validFrom: '2026-12-31T23:00:00.000Z' })).toBe(2027);
    expect(yearOf({ validityNote: 'Važi za 2027.' })).toBe(2027);
    expect(yearOf({ validityNote: 'Važi do izmene zakona.' })).toBeNull();
  });
});

describe('the advice before a post goes out', () => {
  const link = (url: string) => ({ type: 'link', fields: { url }, children: [{ text: 'ovde' }] });
  const body = {
    root: { children: [link('/racunovodstvo'), link('https://konfirs.com/kontakt'), link('/x#a')] },
  };
  it('counts our links and the ones outside', () => {
    expect(readBody(body)).toMatchObject({ ours: 3, outside: 0 });
    expect(readBody({ root: { children: [link('https://www.purs.gov.rs')] } }).outside).toBe(1);
  });
  it('counts sentences as a person does', () => {
    expect(sentences('Prva je ovde. Rok je 15. januar. Treća, za d.o.o. i preduzetnike.')).toBe(3);
  });
  it('says what is missing and never throws', () => {
    const advice = postAdvice({
      title: '',
      description: '',
      tldr: '',
      body: null,
      hasCover: false,
      coverAlt: '',
      hasAuthor: false,
      hasReviewer: false,
      hasYear: false,
    });
    expect(advice.length).toBeGreaterThan(5);
    expect(advice.some((one) => !one.done)).toBe(true);
  });
});

describe('IndexNow', () => {
  it('sends the addresses of one host with the key, and nothing else', async () => {
    const sent: unknown[] = [];
    await sendIndexNow('insights', 'k'.repeat(32), ['/blog/x'], (async (
      url: unknown,
      options: { body: string },
    ) => {
      sent.push([String(url), JSON.parse(options.body)]);
      return new Response(null, { status: 200 });
    }) as unknown as typeof fetch);
    expect(JSON.stringify(sent)).toContain('/blog/x');
    expect(JSON.stringify(sent)).toContain('insights.');
    expect(JSON.stringify(sent)).not.toContain('google');
  });
});

describe('the service a text belongs to', () => {
  it('is told from its subject, in both languages and both scripts', () => {
    expect(serviceOf('www', 'Paušal ili knjige')).toBe('/za-preduzetnike');
    expect(serviceOf('www', 'Паушал или књиге')).toBe('/za-preduzetnike');
    expect(serviceOf('www', 'Prva godina firme')).toBe('/osnivanje-firme');
    expect(serviceOf('www', 'Zatezna kamata')).toBe('/racunovodstvo');
    expect(serviceOf('insights', 'Likvidnost')).toBe('/probni-izvestaj');
  });
});

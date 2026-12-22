import { describe, expect, it } from 'vitest';
import { fill } from '../apply';
import { leavesOf, type FieldLike } from '../fields';
import { readNumber, writeNumber } from '../numbers';
import type { Wish } from '../workbook';

const FIELDS: FieldLike[] = [
  { type: 'text', name: 'title', label: 'Naslov', localized: true },
  { type: 'text', name: 'slug', localized: true },
  { type: 'text', name: 'placeholderNote' },
  { type: 'number', name: 'priceNet' },
  { type: 'number', name: 'order' },
  {
    type: 'tabs',
    tabs: [{ name: 'seo', fields: [{ type: 'textarea', name: 'description', localized: true }] }],
  },
  {
    type: 'blocks',
    name: 'blocks',
    localized: true,
    blocks: [
      {
        slug: 'faq',
        labels: { singular: 'Pitanja' },
        fields: [
          { type: 'text', name: 'heading' },
          { type: 'text', name: 'intro' },
          {
            type: 'array',
            name: 'items',
            fields: [
              { type: 'text', name: 'question' },
              { type: 'textarea', name: 'answer' },
              { type: 'group', name: 'link', fields: [{ type: 'text', name: 'href' }] },
            ],
          },
        ],
      },
    ],
  },
];

const page = () => ({
  id: 4,
  title: 'Osnivanje',
  slug: 'osnivanje',
  placeholderNote: '[PLACEHOLDER] seed',
  priceNet: 18000,
  order: 3,
  seo: { description: '' },
  blocks: [
    {
      id: 'b1',
      blockType: 'faq',
      heading: 'Česta pitanja',
      intro: '',
      items: [
        {
          id: 'i1',
          question: 'Koliko košta?',
          answer: 'Taksa je 8.000 RSD.',
          link: { href: '/x' },
        },
        { id: 'i2', question: 'Koliko traje?', answer: '[PROVERITI rok] pet dana', link: {} },
      ],
    },
  ],
});

const wish = (path: string, current: string, next: string): Wish => ({
  tab: 'konfirs.com',
  line: 2,
  collection: 'pages',
  id: 4,
  path,
  locale: 'sr',
  current,
  next,
});

describe('which fields go out', () => {
  const leaves = leavesOf('pages', FIELDS, page());
  const paths = leaves.map((leaf) => leaf.path);

  it('is every text a visitor reads, and no address, key or order', () => {
    expect(paths).toEqual([
      'title',
      'priceNet',
      'seo.description',
      'blocks[0:faq].heading',
      'blocks[0:faq].items[0].question',
      'blocks[0:faq].items[0].answer',
      'blocks[0:faq].items[1].question',
      'blocks[0:faq].items[1].answer',
    ]);
  });

  it('marks a price, an amount in a sentence, and what is still unread', () => {
    const by = (path: string) => leaves.find((leaf) => leaf.path === path)!;
    expect(by('priceNet')).toMatchObject({ price: true, kind: 'number', localized: false });
    expect(by('blocks[0:faq].items[0].answer').price).toBe(true);
    expect(by('blocks[0:faq].items[1].answer')).toMatchObject({ placeholder: true, price: false });
    expect(by('blocks[0:faq].heading').localized).toBe(true);
  });
});

describe('putting the new text back', () => {
  it('changes the field and nothing around it', () => {
    const doc = page();
    const [one] = fill('pages', FIELDS, doc, [
      wish('blocks[0:faq].items[0].answer', 'Taksa je 8.000 RSD.', 'Taksa je 9.000 RSD.'),
    ]);
    expect(one).toMatchObject({ state: 'ready', found: 'Taksa je 8.000 RSD.' });
    const expected = page();
    expected.blocks[0]!.items[0]!.answer = 'Taksa je 9.000 RSD.';
    expect(doc).toEqual(expected);
  });

  it('refuses a row whose text changed since, and has both to show', () => {
    const doc = page();
    const [one] = fill('pages', FIELDS, doc, [wish('title', 'Stari naslov', 'Novi naslov')]);
    expect(one).toMatchObject({ state: 'refused', found: 'Osnivanje' });
    expect(one!.wish.current).toBe('Stari naslov');
    expect(doc).toEqual(page());
  });

  it('takes the second import of one file as done, not as a conflict', () => {
    const [one] = fill('pages', FIELDS, page(), [wish('title', 'Stari naslov', 'Osnivanje')]);
    expect(one!.state).toBe('same');
  });

  it('refuses a section that is no longer in that place', () => {
    const doc = { ...page(), blocks: [{ blockType: 'heroBand' }, ...page().blocks] };
    const [one] = fill('pages', FIELDS, doc, [
      wish('blocks[0:faq].heading', 'Česta pitanja', 'Pitanja'),
    ]);
    expect(one!.state).toBe('refused');
  });

  it('refuses a mark that may not stand on a live page, before anything is saved', () => {
    const live = { ...page(), _status: 'published' };
    const row = wish('title', 'Osnivanje', 'Rok je [PROVERITI: rok]');
    expect(fill('pages', FIELDS, live, [row])[0]!.state).toBe('refused');
    expect(fill('pages', FIELDS, { ...page(), _status: 'draft' }, [row])[0]!.state).toBe('ready');
  });

  it('writes a number as a number, and refuses what is not one', () => {
    const doc = page();
    const done = fill('pages', FIELDS, doc, [wish('priceNet', '18000', '19.500')]);
    expect(done[0]!.state).toBe('ready');
    expect(doc.priceNet).toBe(19500);
    // The same file a second time: 19.500 and 19500 are one number.
    expect(fill('pages', FIELDS, doc, [wish('priceNet', '18000', '19.500')])[0]!.state).toBe(
      'same',
    );
    const [bad] = fill('pages', FIELDS, page(), [wish('priceNet', '18000', 'po dogovoru')]);
    expect(bad).toMatchObject({ state: 'refused', notes: ['„po dogovoru” nije broj'] });
  });
});

describe('a number as it is typed here', () => {
  it.each([
    ['5.900', 5900],
    ['1.234.567,5', 1234567.5],
    ['0,701', 0.701],
    ['0.701', 0.701],
    ['5,15', 5.15],
    ['51297', 51297],
    ['1 200', 1200],
  ])('%s', (typed, value) => {
    expect(readNumber(typed)).toBe(value);
  });

  it.each(['', '-', '1,2,3', '12.34,5', 'sto', '5.900 RSD'])('is not one: „%s”', (typed) => {
    expect(readNumber(typed)).toBeNull();
  });

  it('is read back the way it was written', () => {
    for (const value of [0, 5.15, 0.701, 103000, 1234.5]) {
      expect(readNumber(writeNumber(value))).toBe(value);
    }
  });
});

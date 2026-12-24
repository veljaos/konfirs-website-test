import { describe, expect, it } from 'vitest';
import type { FieldLike } from '@/lib/content-sheet/fields';
import { englishState, markOf, pair, type Row } from '../marks';
import { translate } from '../translate';

const fields = [
  { name: 'title', type: 'text', localized: true },
  {
    name: 'blocks',
    type: 'blocks',
    localized: true,
    blocks: [
      {
        slug: 'hero',
        fields: [
          { name: 'heading', type: 'text' },
          { name: 'content', type: 'richText' },
        ],
      },
    ],
  },
] as unknown as FieldLike[];

const rich = (text: string) => ({
  root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] },
});
const serbian: Row = {
  title: 'Cenovnik',
  blocks: [{ id: 'a', blockType: 'hero', heading: 'Naslov.', content: rich('Prva rečenica.') }],
};
const table = { Cenovnik: 'Prices', 'Naslov.': 'A heading.', 'Prva rečenica.': 'First sentence.' };
const ours = new Set(Object.values(table).map(markOf));
const mine = (text: string) => ours.has(markOf(text));
const run = (english: Row, from: Row = serbian) =>
  translate('pages', fields, from, english, table, mine);

describe('Serbian that is never translated', () => {
  const own = [
    { name: 'title', type: 'text', localized: true },
    {
      name: 'keywords',
      type: 'array',
      localized: true,
      fields: [{ name: 'text', type: 'text' }],
    },
  ] as unknown as FieldLike[];

  it('is not counted as English that is missing', () => {
    const from: Row = { title: 'Cenovnik', keywords: [{ text: 'koliko košta' }] };
    const marks = { [markOf('Prices')]: [markOf('Cenovnik')] };
    expect(englishState('pages', own, from, { title: 'Prices' }, marks).missing).toEqual([]);
  });
});

describe('English out of the table', () => {
  it('writes every sentence and remembers what it was made from', () => {
    const { doc, marks, missing } = run({});
    expect(missing).toEqual([]);
    expect(doc.title).toBe('Prices');
    expect(JSON.stringify(doc.blocks)).toContain('First sentence.');
    expect(JSON.stringify(doc.blocks)).not.toContain('"id"');
    expect(marks[markOf('Prices')]).toEqual([markOf('Cenovnik')]);
    expect(englishState('pages', fields, serbian, doc, marks)).toEqual({ stale: [], missing: [] });
  });

  it('run twice writes the same, and calls none of it handwritten', () => {
    const first = run({});
    const second = run(first.doc);
    expect(second.theirs).toBe(0);
    expect(second.doc).toEqual(first.doc);
  });

  it('leaves what somebody typed in the admin', () => {
    const { doc, theirs } = run({ title: 'Our prices' });
    expect(doc.title).toBe('Our prices');
    expect(theirs).toBe(1);
  });

  it('says which sentence has no English, and does not call Serbian English', () => {
    const { doc, missing } = run({}, { title: 'Nova reč' });
    expect(missing).toEqual(['Nova reč']);
    expect(doc.title).toBeUndefined();
  });
});

describe('English that is out of date', () => {
  const { doc, marks } = run({});

  it('is the sentence whose Serbian changed, and no other', () => {
    const changed = { ...serbian, title: 'Cene' };
    const state = englishState('pages', fields, changed, doc, marks);
    expect(state.stale.map((leaf) => leaf.text)).toEqual(['Prices']);
  });

  it('is not the one that was only moved', () => {
    const moved = {
      ...serbian,
      blocks: [{ blockType: 'hero', heading: '' }, ...(serbian.blocks as Row[])],
    };
    expect(englishState('pages', fields, moved, doc, marks).stale).toEqual([]);
  });

  it('is settled by typing the new English', () => {
    const changed = { ...serbian, title: 'Cene' };
    const now = { ...doc, title: 'Prices and terms' };
    const after = pair('pages', fields, changed, now, { english: doc, marks });
    expect(englishState('pages', fields, changed, now, after).stale).toEqual([]);
  });
});

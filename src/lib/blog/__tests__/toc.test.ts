import { describe, expect, it } from 'vitest';
import { headingId, nodeText, tableOfContents } from '../toc';

/**
 * The contract that matters here is that the list of links and the headings
 * in the body agree. Both walk the document in order and both ask
 * `headingId`, so these tests walk it the same way the renderer does and
 * check the ids come out the same.
 */
const heading = (tag: string, text: string) => ({
  type: 'heading',
  tag,
  children: [{ type: 'text', text }],
});

const paragraph = (text: string) => ({
  type: 'paragraph',
  children: [{ type: 'text', text }],
});

const document = (...children: unknown[]) => ({ root: { type: 'root', children } });

describe('nodeText', () => {
  it('flattens inline formatting away', () => {
    expect(
      nodeText([
        { type: 'text', text: 'Porez ' },
        { type: 'text', text: 'na dobit', format: 1 },
      ]),
    ).toBe('Porez na dobit');
  });

  it('reaches text through a link', () => {
    expect(nodeText([{ type: 'link', children: [{ type: 'text', text: 'Rečnik' }] }])).toBe(
      'Rečnik',
    );
  });

  it('answers empty for nothing at all', () => {
    expect(nodeText(null)).toBe('');
    expect(nodeText(undefined)).toBe('');
    expect(nodeText({})).toBe('');
  });
});

describe('headingId', () => {
  it('numbers a repeated heading from the second one on', () => {
    const seen = new Map<string, number>();
    expect(headingId('Primer', seen)).toBe('primer');
    expect(headingId('Primer', seen)).toBe('primer-2');
    expect(headingId('Primer', seen)).toBe('primer-3');
  });

  it('falls back to a position when the text slugifies to nothing', () => {
    const seen = new Map<string, number>();
    expect(headingId('2026', seen)).toBe('2026');
    expect(headingId('—', seen)).toBe('odeljak-2');
  });
});

describe('tableOfContents', () => {
  it('lists h2 and h3 in order, and nothing else', () => {
    const toc = tableOfContents(
      document(
        heading('h1', 'Naslov'),
        paragraph('Uvod.'),
        heading('h2', 'Prvi deo'),
        heading('h3', 'Detalj'),
        heading('h4', 'Previše duboko'),
        heading('h2', 'Drugi deo'),
      ),
    );

    expect(toc).toEqual([
      { id: 'prvi-deo', text: 'Prvi deo', level: 2 },
      { id: 'detalj', text: 'Detalj', level: 3 },
      { id: 'drugi-deo', text: 'Drugi deo', level: 2 },
    ]);
  });

  it('gives two headings of the same text two ids', () => {
    const toc = tableOfContents(document(heading('h2', 'Primer'), heading('h2', 'Primer')));
    expect(toc.map((entry) => entry.id)).toEqual(['primer', 'primer-2']);
  });

  it('skips a heading with no text, so it cannot take an id from one that has', () => {
    const toc = tableOfContents(
      document({ type: 'heading', tag: 'h2', children: [] }, heading('h2', 'Primer')),
    );
    expect(toc).toEqual([{ id: 'primer', text: 'Primer', level: 2 }]);
  });

  it('finds a heading nested inside another node', () => {
    const toc = tableOfContents(
      document({ type: 'quote', children: [heading('h2', 'Iz propisa')] }),
    );
    expect(toc.map((entry) => entry.text)).toEqual(['Iz propisa']);
  });

  it('answers with an empty list for a document that is not one', () => {
    expect(tableOfContents(null)).toEqual([]);
    expect(tableOfContents('a string')).toEqual([]);
    expect(tableOfContents({})).toEqual([]);
  });
});

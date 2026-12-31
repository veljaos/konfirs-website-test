import { describe, expect, it } from 'vitest';
import {
  hasPlaceholder,
  publicBlock,
  publicRichText,
  publicRows,
  publicText,
  PLACEHOLDER_MARK,
  withoutNotes,
} from '../placeholders';

const mark = (text: string): string => `${PLACEHOLDER_MARK} ${text}`;

function doc(...paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        children: [{ type: 'text', text }],
      })),
    },
  } as never;
}

describe('hasPlaceholder', () => {
  it('finds the mark however deep it is', () => {
    expect(hasPlaceholder(mark('a price'))).toBe(true);
    expect(hasPlaceholder({ a: { b: [{ c: mark('x') }] } })).toBe(true);
    expect(hasPlaceholder({ a: 'Cena', b: [1, 2, null] })).toBe(false);
  });
});

describe('publicText', () => {
  it('keeps real copy and drops marked copy', () => {
    expect(publicText('Cenovnik', false)).toBe('Cenovnik');
    expect(publicText(mark('potvrditi'), false)).toBeNull();
  });

  it('shows everything in the preview', () => {
    expect(publicText(mark('potvrditi'), true)).toBe(mark('potvrditi'));
  });
});

describe('publicRows', () => {
  it('drops the rows that are still placeholders', () => {
    const rows = [{ title: 'Stvarno' }, { title: mark('ime klijenta') }];
    expect(publicRows(rows, false)).toEqual([{ title: 'Stvarno' }]);
    expect(publicRows(rows, true)).toHaveLength(2);
  });
});

describe('publicRichText', () => {
  it('drops a marked paragraph and keeps the rest', () => {
    const out = publicRichText(doc('Prvi pasus.', mark('ovde ide primer')), false);
    expect((out?.root as unknown as { children: unknown[] }).children).toHaveLength(1);
  });

  it('comes back empty when there was nothing else', () => {
    expect(publicRichText(doc(mark('ceo tekst')), false)).toBeNull();
  });

  it('is the stored document when nothing is marked', () => {
    const state = doc('Prvi pasus.');
    expect(publicRichText(state, false)).toBe(state);
  });
});

describe('publicBlock', () => {
  it('quiets a marked field and keeps the section', () => {
    const out = publicBlock(
      { blockType: 'faq', heading: 'Pitanja', note: mark('proveriti') },
      false,
    );
    expect(out).toEqual({ blockType: 'faq', heading: 'Pitanja' });
  });

  it('drops a section whose every row was a placeholder', () => {
    const out = publicBlock(
      { blockType: 'caseStudyList', caseStudies: [{ title: mark('ime firme') }] },
      false,
    );
    expect(out).toBeNull();
  });

  it('keeps a section that still has one real row', () => {
    const out = publicBlock(
      { blockType: 'faq', items: [{ question: 'A?', answer: 'B.' }, { question: mark('x') }] },
      false,
    );
    expect((out?.items as unknown[]).length).toBe(1);
  });

  it('shows a year of the history before its sentences are written', () => {
    const entry = { when: '2019.', title: 'Prva kancelarija', text: mark('dve rečenice') };
    const out = publicBlock(
      { blockType: 'historyLine', entries: [entry, { ...entry, when: mark('godina') }] },
      false,
    );
    expect(out?.entries).toEqual([{ when: '2019.', title: 'Prva kancelarija' }]);
  });

  it('drops a section whose article was nothing but placeholders', () => {
    expect(publicBlock({ blockType: 'prose', content: doc(mark('tekst')) }, false)).toBeNull();
  });

  it('changes nothing in the preview', () => {
    const block = { blockType: 'faq', heading: mark('x'), items: [] };
    expect(publicBlock(block, true)).toBe(block);
  });
});

describe('a fact that is still to be confirmed', () => {
  it('is kept from a visitor like the other mark, and shown in the preview', () => {
    const text = 'Predaje se u roku [PROVERITI: 60 dana od registracije].';
    expect(hasPlaceholder({ answer: text })).toBe(true);
    expect(publicText(text, false)).toBeNull();
    expect(publicText(text, true)).toBe(text);
    expect(publicBlock({ intro: text, heading: 'Rokovi' }, false)).toEqual({ heading: 'Rokovi' });
  });
});

describe('a heading over sentences nobody has written', () => {
  const h = (tag: string, text: string) => ({
    type: 'heading',
    tag,
    children: [{ type: 'text', text }],
  });
  const p = (text: string) => ({ type: 'paragraph', children: [{ type: 'text', text }] });
  const of = (...children: unknown[]) => ({ root: { type: 'root', children } }) as never;
  const left = (state: never) =>
    (publicRichText(state, false)?.root.children ?? []).map(
      (one) => (one as unknown as { children: { text: string }[] }).children[0]!.text,
    );

  it('goes with them, and so does the one above it', () => {
    expect(
      left(
        of(
          p('Uvod'),
          h('h2', 'Primer'),
          h('h3', 'Brojevi'),
          p(mark('primer')),
          h('h2', 'Kraj'),
          p('Da'),
        ),
      ),
    ).toEqual(['Uvod', 'Kraj', 'Da']);
  });

  it('stays while anything under it is written, or when it was bare to begin with', () => {
    expect(left(of(h('h2', 'Primer'), p('Prvi'), p(mark('drugi'))))).toEqual(['Primer', 'Prvi']);
    expect(left(of(h('h2', 'Sam'), h('h2', 'Drugi'), p('Da'), p(mark('x'))))).toEqual([
      'Sam',
      'Drugi',
      'Da',
    ]);
  });

  it('leaves nothing when nothing was written', () => {
    expect(publicRichText(of(h('h2', 'Šta kaže'), p(mark('prepis'))), false)).toBeNull();
  });
});

describe('withoutNotes', () => {
  it('sends the browser every sentence but the notes to ourselves', () => {
    expect(withoutNotes({ a: 'Tekst', b: { c: '[PLACEHOLDER] Pitamo banku.' }, d: ['x'] })).toEqual(
      {
        a: 'Tekst',
        b: { c: '' },
        d: ['x'],
      },
    );
  });
});

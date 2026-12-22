import { describe, expect, it } from 'vitest';
import { fromPlain, toPlain } from '../rich-text';

const t = (text: string, format = 0) => ({ type: 'text', text, format });
const link = (text: string) => ({
  type: 'link',
  fields: { url: '/kontakt' },
  children: [t(text)],
});
const p = (...children: object[]) => ({ type: 'paragraph', children });
const h = (tag: string, text: string) => ({ type: 'heading', tag, children: [t(text)] });
const list = (listType: string, ...rows: string[]) => ({
  type: 'list',
  listType,
  children: rows.map((row) => ({ type: 'listitem', children: [t(row)] })),
});
const doc = (...children: object[]) => ({ root: { type: 'root', direction: 'ltr', children } });
const nodes = (value: unknown) =>
  (value as { root: { children: Record<string, unknown>[] } }).root.children;

const ARTICLE = doc(
  p(t('Prvi pasus sa '), link('vezom'), t(' i '), t('važnom', 1), t(' rečju.')),
  h('h2', 'Kada se plaća'),
  list('bullet', 'do petnaestog', 'svakog meseca'),
  list('number', 'prvo', 'drugo'),
  p(t('Poslednji pasus.')),
);

describe('formatted text as paragraphs', () => {
  it('is paragraphs with an empty line between them', () => {
    expect(toPlain(ARTICLE)).toEqual({
      locked: null,
      text: [
        'Prvi pasus sa vezom i važnom rečju.',
        '## Kada se plaća',
        '- do petnaestog\n- svakog meseca',
        '1. prvo\n2. drugo',
        'Poslednji pasus.',
      ].join('\n\n'),
    });
  });

  it('comes back node for node when nobody changed it', () => {
    const { value, lost } = fromPlain(toPlain(ARTICLE).text, ARTICLE);
    expect(value).toEqual({ root: { ...ARTICLE.root, version: 1, format: '', indent: 0 } });
    expect(lost).toEqual([]);
  });

  it('keeps every other paragraph as it was when one changes', () => {
    const text = toPlain(ARTICLE).text.replace('Poslednji pasus.', 'Nov kraj.\n\nI još jedan.');
    const { value, lost } = fromPlain(text, ARTICLE);
    expect(nodes(value).slice(0, 4)).toEqual(ARTICLE.root.children.slice(0, 4));
    expect(toPlain(value).text).toBe(text);
    expect(lost).toEqual([]);
  });

  it('keeps a link and a bold word whose words are still there', () => {
    const text = toPlain(ARTICLE).text.replace('Prvi pasus', 'Sasvim nov pasus');
    const { value, lost } = fromPlain(text, ARTICLE);
    const first = nodes(value)[0]!.children as Record<string, unknown>[];
    expect(first).toContainEqual(link('vezom'));
    expect(first).toContainEqual(t('važnom', 1));
    expect(toPlain(value).text).toBe(text);
    expect(lost).toEqual([]);
  });

  it('says which link is lost when its words are gone', () => {
    const text = toPlain(ARTICLE).text.replace('Prvi pasus sa vezom', 'Prvi pasus');
    expect(fromPlain(text, ARTICLE).lost).toEqual(['veza na rečima „vezom”']);
    // And when the paragraph is dropped altogether.
    expect(fromPlain('Samo jedan pasus.', ARTICLE).lost).toContain('veza na rečima „vezom”');
  });

  it('makes a heading and a list out of their marks, in an empty field too', () => {
    const { value } = fromPlain('## Naslov\n\n- a\n- b\n\nRečenica.', null);
    expect(nodes(value).map((node) => node.type)).toEqual(['heading', 'list', 'paragraph']);
    expect(nodes(value)[0]!.tag).toBe('h2');
  });

  it('does not take a sentence that begins with a number for a list', () => {
    const { value } = fromPlain('2027. godine se menja osnovica.', null);
    expect(nodes(value)[0]!.type).toBe('paragraph');
  });

  it.each([
    ['tabela', { type: 'table', children: [] }],
    ['ugrađen blok', { type: 'block', fields: {} }],
    ['slika', { type: 'upload' }],
    [
      'lista u listi',
      { type: 'list', children: [{ type: 'listitem', children: [list('bullet', 'x')] }] },
    ],
  ])('locks what cannot come back: %s', (why, node) => {
    const value = doc(p(t('Tekst.')), node);
    expect(toPlain(value).locked).toBe(why);
    expect(toPlain(value).text).toContain('Tekst.');
    expect(() => fromPlain('Novo', value)).toThrow(why);
  });
});

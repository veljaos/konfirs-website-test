import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIELD_LABELS, labelFields, labelFor, PER_COLLECTION, ROW_LABELS } from '../field-labels';
import type { Field } from 'payload';

/**
 * Every field an editor can see has a Serbian name.
 *
 * The dictionary is applied when the configuration is built, so a field
 * whose name is missing from it does not break: it quietly comes up in
 * English, title-cased from the code. That is exactly the kind of thing
 * nobody notices, so it is checked here instead. A new field fails this
 * test until somebody says what it is called in Serbian.
 */

const ROOT = path.resolve(__dirname, '../../../..');

function sources(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return entry.isFile() && entry.name.endsWith('.ts') ? [full] : [];
  });
}

/** Field names, and whether the file already gives that one a label. */
function fieldsIn(source: string): string[] {
  const out: string[] = [];
  for (const match of source.matchAll(/name: '(\w+)'/g)) {
    const after = source.slice(match.index + match[0].length, match.index + 160);
    const nextTwoLines = after.split('\n').slice(0, 2).join('\n');
    if (/\blabel:/.test(nextTwoLines)) continue;
    out.push(match[1] ?? '');
  }
  return out.filter(Boolean);
}

describe('the Serbian name of every field', () => {
  // The blocks are read too: a block's fields are nested inside the pages
  // collection, so the same walker labels them, and sixty-three of them were
  // quietly coming up in English because nothing checked this folder.
  const files = [
    ...sources(path.join(ROOT, 'src/payload/collections')),
    ...sources(path.join(ROOT, 'src/payload/globals')),
    ...sources(path.join(ROOT, 'src/payload/blocks')),
  ];

  it('reads enough files to be worth trusting', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('covers every field that does not name itself', () => {
    const missing = new Map<string, string>();
    for (const file of files) {
      for (const name of fieldsIn(fs.readFileSync(file, 'utf8'))) {
        if (!(name in FIELD_LABELS)) missing.set(name, path.basename(file));
      }
    }
    expect([...missing].map(([name, file]) => `${name} (${file})`)).toEqual([]);
  });

  it('writes every word in Serbian latinica, capitalised', () => {
    for (const [name, word] of Object.entries(FIELD_LABELS)) {
      expect(word, name).toMatch(/^[A-ZČĆĐŠŽ]/);
      expect(word, name).not.toMatch(/[–—]/);
    }
  });
});

describe('a name that means two things', () => {
  it('takes the collection into account', () => {
    expect(labelFor('order')).toBe('Redosled');
    expect(labelFor('order', 'payments')).toBe('Porudžbina');
    expect(labelFor('order', 'invoices')).toBe('Porudžbina');
  });

  it('answers nothing for a name nobody has written', () => {
    expect(labelFor('somethingNobodyNamed')).toBeUndefined();
  });

  it('only overrides inside the collection it names', () => {
    for (const [collection, fields] of Object.entries(PER_COLLECTION)) {
      for (const name of Object.keys(fields)) {
        expect(labelFor(name, collection), `${collection}.${name}`).toBe(fields[name]);
      }
    }
  });
});

describe('putting the words on', () => {
  it('leaves a label that was written by hand', () => {
    const [field] = labelFields([
      { name: 'title', type: 'text', label: 'Naslov obuke' } as Field,
    ]) as { label?: string }[];
    expect(field?.label).toBe('Naslov obuke');
  });

  it('fills in one that was not', () => {
    const [field] = labelFields([{ name: 'title', type: 'text' } as Field]) as {
      label?: string;
    }[];
    expect(field?.label).toBe('Naslov');
  });

  it('reaches into groups, arrays, tabs and blocks', () => {
    const fields = labelFields([
      { name: 'contact', type: 'group', fields: [{ name: 'email', type: 'text' }] },
      { name: 'items', type: 'array', fields: [{ name: 'label', type: 'text' }] },
      { type: 'tabs', tabs: [{ label: 'Jedan', fields: [{ name: 'note', type: 'text' }] }] },
      {
        name: 'blocks',
        type: 'blocks',
        blocks: [{ slug: 'hero', fields: [{ name: 'heading', type: 'text' }] }],
      },
    ] as Field[]) as unknown as {
      fields?: { label?: string }[];
      tabs?: { fields?: { label?: string }[] }[];
      blocks?: { fields?: { label?: string }[] }[];
    }[];

    expect(fields[0]?.fields?.[0]?.label).toBe('Imejl adresa');
    expect(fields[1]?.fields?.[0]?.label).toBe('Natpis');
    expect(fields[2]?.tabs?.[0]?.fields?.[0]?.label).toBe('Beleška');
    expect(fields[3]?.blocks?.[0]?.fields?.[0]?.label).toBe('Naslov');
  });
});

describe('the Serbian name of one row in a list', () => {
  const files = ['collections', 'globals', 'blocks'].flatMap((folder) =>
    sources(path.join(ROOT, 'src/payload', folder)),
  );

  it('is there for every list that does not name its own', () => {
    const missing: string[] = [];
    let seen = 0;
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8');
      // From the name to the first thing inside the list.
      for (const match of source.matchAll(
        /name: '(\w+)',((?:(?!\bname: ')[\s\S])*?)type: '(?:array|blocks)',([\s\S]*?)\b(?:fields|blocks):/g,
      )) {
        seen += 1;
        if (/\blabels:/.test(`${match[2] ?? ''}${match[3] ?? ''}`)) continue;
        const name = match[1] ?? '';
        if (!(name in ROW_LABELS)) missing.push(`${name} (${path.basename(file)})`);
      }
    }
    expect(seen).toBeGreaterThan(60);
    expect(missing).toEqual([]);
  });

  it('is put on the field, and never over one that is written there', () => {
    const [plain, named] = labelFields([
      { name: 'items', type: 'array', fields: [] },
      { name: 'items', type: 'array', labels: { singular: 'Red', plural: 'Redovi' }, fields: [] },
    ] as Field[]) as { labels?: { singular: string } }[];
    expect(plain?.labels?.singular).toBe('Stavka');
    expect(named?.labels?.singular).toBe('Red');
  });
});

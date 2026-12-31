import { describe, expect, it } from 'vitest';
import type { FieldLike } from '../fields';
import { locate, siteRow } from '../locate';
import type { Doc } from '../rows';
import type { Wish } from '../workbook';

const FIELDS: FieldLike[] = [
  { type: 'text', name: 'title', localized: true },
  { type: 'text', name: 'slug' },
  { type: 'textarea', name: 'note', localized: true },
];

/** Two databases with the same content, seeded in a different order. */
const FIRST: Doc[] = [
  {
    id: 1,
    site: 'www',
    title: 'Test samostalnosti',
    slug: 'test-samostalnosti',
    note: 'Devet pitanja.',
  },
  { id: 2, site: 'www', title: 'Neto i bruto', slug: 'neto-bruto', note: 'Plata.' },
  { id: 3, site: 'liro', title: 'Neto i bruto', slug: 'neto-bruto', note: 'Drugi sajt.' },
];
const SECOND: Doc[] = [
  { ...FIRST[2]!, id: 1 },
  { ...FIRST[1]!, id: 3 },
  { ...FIRST[0]!, id: 2 },
];

const wish = (more: Partial<Wish>): Wish => ({
  tab: 'konfirs.com',
  line: 2,
  site: 'www',
  title: 'Test samostalnosti  /test-samostalnosti',
  collection: 'calculators',
  id: 1,
  path: 'note',
  locale: 'sr',
  current: 'Devet pitanja.',
  next: 'Novo.',
  ...more,
});

describe('which document a row of the table means', () => {
  it('is the one with its site and address, whatever number it has here', () => {
    expect(locate(wish({}), SECOND, FIELDS, false)).toMatchObject({ id: 2 });
    expect(locate(wish({}), SECOND, FIELDS, false).note).toContain('1');
    expect(locate(wish({}), FIRST, FIELDS, false)).toEqual({ id: 1 });
  });

  it('is not the one with the same address on another site', () => {
    const row = wish({ title: 'Neto i bruto  /neto-bruto', id: 2, current: 'Plata.' });
    expect(locate(row, SECOND, FIELDS, false).id).toBe(3);
    expect(locate({ ...row, site: 'liro' }, SECOND, FIELDS, false).id).toBe(1);
  });

  it('is found by its name when the address has moved', () => {
    const moved = SECOND.map((doc) => (doc.id === 2 ? { ...doc, slug: 'samostalnost' } : doc));
    expect(locate(wish({}), moved, FIELDS, false).id).toBe(2);
  });

  it('is refused when there is none, and the number is not tried', () => {
    const gone = SECOND.filter((doc) => doc.id !== 2);
    const found = locate(wish({}), gone, FIELDS, false);
    expect(found.id).toBeNull();
    expect(found.refused).toContain('Test samostalnosti');
  });

  it('is told from a namesake by what it says, and refused when both say it', () => {
    const twins: Doc[] = [
      { id: 7, site: 'www', title: 'Obračun', note: 'Za klijente.' },
      { id: 8, site: 'www', title: 'Obračun', note: 'Za ostale.' },
    ];
    const row = wish({ title: 'Obračun', id: 7, current: 'Za ostale.' });
    expect(locate(row, twins, FIELDS, false).id).toBe(8);
    const same = twins.map((doc) => ({ ...doc, note: 'Isto.' }));
    expect(locate({ ...row, current: 'Isto.' }, same, FIELDS, false).refused).toContain('2');
    // In the database the table came from the number is the right one.
    expect(locate({ ...row, current: 'Isto.' }, same, FIELDS, true).id).toBe(7);
  });
});

describe('the settings of one site', () => {
  it('are found by the site and not by the place in the list', () => {
    const doc: Doc = { sites: [{ site: 'liro' }, { site: 'www' }] };
    expect(siteRow('sites[0].tagline', 'www', doc)).toBe('sites[1].tagline');
    expect(siteRow('tagline', 'www', doc)).toBe('tagline');
  });
});

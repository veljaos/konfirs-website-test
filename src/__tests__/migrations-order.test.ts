import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Text is changed after the shape is complete. Twice a new column was added
 * after a data migration, and a fresh database could not be made: the data
 * migration asked for a column that did not exist yet.
 */
const DIR = path.resolve(import.meta.dirname, '../migrations');
const files = fs
  .readdirSync(DIR)
  .filter((name) => /^\d.*\.ts$/.test(name))
  .sort();
const read = (name: string) => fs.readFileSync(path.join(DIR, name), 'utf8');

describe('the order of the migrations', () => {
  it('ends with the one that does the work of every data migration', () => {
    expect(files.filter((name) => read(name).includes('runWaiting('))).toEqual([files.at(-1)]);
  });

  it('has no data migration that works where it stands', () => {
    const early = files.filter((name) => {
      const text = read(name);
      return (
        /scripts\/migrate\/(?!at-the-end)|scripts\/migrate'/.test(text) &&
        !text.includes('atTheEnd(')
      );
    });
    expect(early).toEqual([]);
  });

  it('is the order the index runs them in', () => {
    const index = read('index.ts');
    const listed = [...index.matchAll(/name: '([^']+)'/g)].map((match) => `${match[1] ?? ''}.ts`);
    expect(listed).toEqual(files);
  });
});

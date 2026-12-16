import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Everything that decides a number or a date is in the change log.
 *
 * The question the log answers is "when did this change, and to what". It
 * only answers it for what writes to it, so a global or a collection that
 * holds a yearly fact and forgets the hook is a hole nobody notices until
 * they need the answer and it is not there.
 */

const ROOT = path.resolve(__dirname, '../../../..');

const MUST_BE_LOGGED = [
  'src/payload/globals/academy.ts',
  'src/payload/globals/billing.ts',
  'src/payload/globals/calculator-parameters.ts',
  'src/payload/globals/deadlines.ts',
  'src/payload/globals/site-settings.ts',
  'src/payload/collections/academy/banking.ts',
  'src/payload/collections/holidays.ts',
  'src/payload/collections/code-lists.ts',
];

describe('the change log', () => {
  for (const file of MUST_BE_LOGGED) {
    it(`covers ${path.basename(file)}`, () => {
      const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(/log(Global|Row)Changes\(/.test(source), file).toBe(true);
    });
  }

  it('covers every global there is', () => {
    const dir = path.join(ROOT, 'src/payload/globals');
    const missing = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith('.ts') && name !== 'index.ts')
      .filter((name) => !/logGlobalChanges\(/.test(fs.readFileSync(path.join(dir, name), 'utf8')));
    expect(missing).toEqual([]);
  });
});

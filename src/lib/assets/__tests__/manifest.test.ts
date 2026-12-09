import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ASSETS } from '../manifest';

/**
 * A manifest entry marked `delivered` promises a file. The promise is worth
 * keeping because nothing else notices a broken one: a missing picture is a
 * blank space on a page nobody is looking at while the suite is green.
 */
describe('the asset manifest', () => {
  const all = Object.values(ASSETS);
  const delivered = all.filter((entry) => entry.status === 'delivered' && entry.file);

  it('has delivered files to check', () => {
    expect(delivered.length).toBeGreaterThan(0);
  });

  for (const entry of delivered) {
    it(`${entry.code} points at a file that is there`, () => {
      const full = path.join(process.cwd(), 'public', entry.file!.replace(/^\//, ''));
      expect(fs.existsSync(full), `${entry.file} is missing`).toBe(true);
      if (entry.fallbackFile) {
        const fallback = path.join(process.cwd(), 'public', entry.fallbackFile.replace(/^\//, ''));
        expect(fs.existsSync(fallback), `${entry.fallbackFile} is missing`).toBe(true);
      }
    });
  }

  it('gives every picture drawn edge to edge an older format behind it', () => {
    for (const entry of all.filter((item) => item.bleed)) {
      expect(entry.fallbackFile, `${entry.code} has no fallback`).toBeTruthy();
      expect(entry.sourceWidth, `${entry.code} has no source width`).toBeTruthy();
      expect(entry.alt, `${entry.code} is drawn without alt text`).not.toBe('');
    }
  });
});

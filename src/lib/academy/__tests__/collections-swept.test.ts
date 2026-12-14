import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Every Akademija collection is asked about by the anonymous sweep.
 *
 * `e2e/academy-api.spec.ts` reads each collection without a session and says
 * what a visitor may see of it. A collection added later and left out of that
 * list would be tested by nobody, and the hole it opens is exactly the one
 * that was found in this round. So the list is checked against the
 * collections that exist.
 */

const ROOT = path.resolve(__dirname, '../../../..');

function slugsIn(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return slugsIn(full);
      if (!entry.isFile() || !entry.name.endsWith('.ts')) return [];
      return [...fs.readFileSync(full, 'utf8').matchAll(/^\s*slug: '([a-zA-Z]+)',$/gm)].map(
        (match) => match[1] ?? '',
      );
    })
    .filter(Boolean);
}

describe('the anonymous sweep', () => {
  const sweep = fs.readFileSync(path.join(ROOT, 'e2e/academy-api.spec.ts'), 'utf8');

  const collections = [
    ...slugsIn(path.join(ROOT, 'src/payload/collections/academy')),
    // The two from the same round that live outside that folder.
    'passkeys',
    'webauthnChallenges',
    'settingsChanges',
  ];

  it('knows about enough collections to be worth trusting', () => {
    expect(new Set(collections).size).toBeGreaterThan(15);
  });

  it('asks about every one of them', () => {
    const missing = [...new Set(collections)].filter(
      (slug) => !sweep.includes(`'${slug}'`) && !sweep.includes(`/api/${slug}`),
    );
    expect(missing).toEqual([]);
  });
});

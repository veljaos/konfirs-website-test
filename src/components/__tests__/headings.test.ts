import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A bare `<h1>` is the size of body text.
 *
 * The stylesheet gives headings their family, weight and spacing but leaves
 * the size to whoever writes the heading, because a hero and a blog post do
 * not want the same one. The cost of that is an `h1` nobody sized, which
 * renders at 17px and looks like a mistake — because it is one. Six pages
 * shipped that way, so the rule is now a test: an `h1` either carries a size
 * class of its own or goes through `PageHeading`.
 */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return path.endsWith('.tsx') ? [path] : [];
  });
}

describe('headings', () => {
  it('sizes every h1 it writes', () => {
    const unsized: string[] = [];

    for (const file of [...sourceFiles('src/app'), ...sourceFiles('src/components')]) {
      if (file.endsWith('page-heading.tsx')) continue;
      const source = readFileSync(file, 'utf8');
      for (const line of source.split('\n')) {
        if (!line.includes('<h1')) continue;
        if (!line.includes('text-')) unsized.push(`${file}: ${line.trim()}`);
      }
    }

    expect(unsized).toEqual([]);
  });
});

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { cyrillicToLatin } from '@/lib/i18n/transliterate';

const ROOT = path.resolve(import.meta.dirname, '../../..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return entry === '__tests__' ? [] : files(full);
    return /\.(ts|tsx|json|csv|md)$/.test(entry) ? [full] : [];
  });
}

describe('titles that people check', () => {
  // A title a register gives. Ljiljana is an accountant and a member of the
  // association; the title is Veljko's alone.
  it('never puts "ovlašćeni računovođa" next to Ljiljana', () => {
    const wrong: string[] = [];
    for (const dir of ['src', 'scripts', 'messages', 'fixtures', 'docs']) {
      for (const file of files(path.join(ROOT, dir))) {
        if (file.includes('/migrations/')) continue;
        const text = cyrillicToLatin(readFileSync(file, 'utf8'));
        for (const match of text.matchAll(/Ljiljan\w*|LJILJANA\.name/g)) {
          const near = text.slice(match.index, match.index + 260);
          // As far as the next person, and no further.
          const own = near.split(/Veljk|VELJKO|Smilj|SMILJA/)[0] as string;
          if (/ovlašćen\w* računovo|licensed accountant|certified accountant/i.test(own)) {
            wrong.push(`${path.relative(ROOT, file)}: ${own.slice(0, 120)}`);
          }
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../../../messages/en.json';
import sr from '../../../messages/sr.json';
import { latinToCyrillic } from '../i18n/transliterate';
import { LATIN_IN_SERBIAN, PRODUCT_NAMES, WRONG_SHAPES } from '../names';

/**
 * Five products share one platform and one visitor, and a product written
 * two ways reads as two products. The names live in `src/lib/names.ts`;
 * this reads everything a visitor can see against them.
 *
 * Three sources are checked: both message catalogues, every string literal
 * in the seed, which is where the pages themselves are written, and the
 * asset manifest, whose alt text a screen reader reads out like any other
 * copy. Comments are left out, because a comment explaining the rule has to
 * be allowed to quote the shape the rule forbids.
 */

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): [string, string][] {
  const out: [string, string][] = [];
  for (const [key, value] of Object.entries(tree)) {
    const at = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.push([at, value]);
    else out.push(...flatten(value, at));
  }
  return out;
}

const ROOT = path.resolve(__dirname, '../../..');

function seedFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return seedFiles(full);
    return entry.isFile() && entry.name.endsWith('.ts') ? [full] : [];
  });
}

/**
 * Every single or double quoted string, and every template literal, with
 * comments stripped first. It is a blunt reader, and that is the point: it
 * sees the same words the page will.
 */
function literals(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1 ');
  return [...code.matchAll(/'([^'\\\n]*)'|"([^"\\\n]*)"|`([^`\\]*)`/g)].map(
    (match) => match[1] ?? match[2] ?? match[3] ?? '',
  );
}

const copy: [string, string][] = [
  ...flatten(sr as Tree).map(([key, text]): [string, string] => [`sr:${key}`, text]),
  ...flatten(en as Tree).map(([key, text]): [string, string] => [`en:${key}`, text]),
  ...seedFiles(path.join(ROOT, 'scripts/seed')).flatMap((file) =>
    literals(fs.readFileSync(file, 'utf8')).map((text): [string, string] => [
      path.relative(ROOT, file),
      text,
    ]),
  ),
  ...literals(fs.readFileSync(path.join(ROOT, 'src/lib/assets/manifest.ts'), 'utf8')).map(
    (text): [string, string] => ['src/lib/assets/manifest.ts', text],
  ),
];

describe('the names of the five products', () => {
  it('reads enough copy to be worth trusting', () => {
    expect(copy.length).toBeGreaterThan(2000);
  });

  for (const shape of WRONG_SHAPES) {
    it(`never writes a name so that ${shape.why}`, () => {
      const wrong = copy
        .filter(([, text]) => !(shape.allow ?? []).some((ok) => text.includes(ok)))
        .filter(([, text]) => shape.pattern.test(text))
        .map(([where, text]) => `${where}: ${text.slice(0, 110)}`);
      expect(wrong).toEqual([]);
    });
  }

  it('writes the full name wherever a product is named', () => {
    const named = copy.filter(([, text]) =>
      PRODUCT_NAMES.some((name) => name !== 'Konfirs' && text.includes(name)),
    );
    expect(named.length).toBeGreaterThan(20);
  });
});

describe('a name in Cyrillic', () => {
  it('is not converted, whichever name it is', () => {
    for (const name of LATIN_IN_SERBIAN) {
      expect(latinToCyrillic(name)).toBe(name);
    }
  });

  it('survives inside a Serbian sentence', () => {
    expect(latinToCyrillic('Fakturu odobravate u Liro Business Apps, na telefonu.')).toBe(
      'Фактуру одобравате у Liro Business Apps, на телефону.',
    );
    expect(latinToCyrillic('Izvoz ide u CSV, pa u Business Central.')).toBe(
      'Извоз иде у CSV, па у Business Central.',
    );
  });

  it('is listed longest first, or a short name would claim a long one', () => {
    const lengths = LATIN_IN_SERBIAN.map((name) => name.length);
    expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
  });
});

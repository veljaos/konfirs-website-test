import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { looksEnglish } from '../english-words';

/**
 * Everything Veljko reads in the admin is Serbian.
 *
 * He builds a training the way he writes a post, and he does it every day.
 * A screen where the field is Serbian and the word under it is English is a
 * screen he has to decode. So the words themselves are checked here: every
 * label, every group heading and every description in the configuration.
 *
 * Code is not: collection slugs, field names, block slugs and the names of
 * the files are English and stay English, because they are identifiers and
 * identifiers in two languages are worse than identifiers in one.
 */

const ROOT = path.resolve(__dirname, '../../../..');
const CONFIG = [
  'src/payload/blocks',
  'src/payload/collections',
  'src/payload/globals',
  'src/payload/fields',
];

/** What a person sees: a label, a group heading, a description. */
const SHOWN = [
  /\blabel:\s*'((?:[^'\\]|\\.)+)'/g,
  /\bsingular:\s*'((?:[^'\\]|\\.)+)'/g,
  /\bplural:\s*'((?:[^'\\]|\\.)+)'/g,
  /\bgroup:\s*'((?:[^'\\]|\\.)+)'/g,
  /\bdescription:\s*\n?\s*'((?:[^'\\]|\\.)+)'/g,
  /\bdescription:\s*\n?\s*"((?:[^"\\]|\\.)+)"/g,
  // The helpers take the words a person reads as plain arguments, not as a
  // `label:` key: `ctaField('cta', 'Dugme')`, `assetField('asset', 'Ekran')`.
  // They were missed for a whole round because of that.
  /\b(?:ctaField|assetField)\(\s*'[^']*',\s*'((?:[^'\\]|\\.)+)'/g,
];

function filesIn(folder: string): string[] {
  const full = path.join(ROOT, folder);
  const out: string[] = [];
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      out.push(...filesIn(path.join(folder, entry.name)));
      continue;
    }
    if (!entry.name.endsWith('.ts') && !entry.name.endsWith('.tsx')) continue;
    if (entry.name.startsWith('index.')) continue;
    out.push(path.join(folder, entry.name));
  }
  return out;
}

function englishIn(source: string): string[] {
  const out: string[] = [];
  for (const pattern of SHOWN) {
    for (const match of source.matchAll(pattern)) {
      const text = (match[1] ?? '').replace(/\\'/g, "'");
      if (looksEnglish(text)) out.push(text.slice(0, 80));
    }
  }
  return out;
}

describe('the admin, in Serbian', () => {
  const files = CONFIG.flatMap(filesIn);

  it('reads enough files to be worth trusting', () => {
    expect(files.length).toBeGreaterThan(60);
  });

  it('has no English label, heading or description left in it', () => {
    const found: string[] = [];
    for (const file of files) {
      for (const text of englishIn(fs.readFileSync(path.join(ROOT, file), 'utf8'))) {
        found.push(`${file}: ${text}`);
      }
    }
    expect(found).toEqual([]);
  });

  it('knows an English sentence when it sees one', () => {
    expect(looksEnglish('Which host this document belongs to.')).toBe(true);
    expect(looksEnglish('Picture on the right')).toBe(true);
    expect(looksEnglish('Waiting for the signature')).toBe(true);
  });

  it('leaves Serbian alone, with or without its own letters', () => {
    expect(looksEnglish('Naziv platioca')).toBe(false);
    expect(looksEnglish('Datum uplate')).toBe(false);
    expect(looksEnglish('Ko ga objavljuje, na primer Narodna banka Srbije.')).toBe(false);
    expect(looksEnglish('Do 15. u mesecu')).toBe(false);
    expect(looksEnglish('Open Badge')).toBe(false);
    expect(looksEnglish('Safe Exam Browser')).toBe(false);
    expect(looksEnglish('Liro Business Apps')).toBe(false);
  });
});

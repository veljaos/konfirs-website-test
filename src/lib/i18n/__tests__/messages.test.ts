import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../../../../messages/en.json';
import sr from '../../../../messages/sr.json';
import { LOCALES } from '../locales';
import { SITE_KEYS } from '@/lib/site';
import { CALCULATOR_KINDS } from '@/lib/calculators/kinds';
import { DEADLINE_PROFILES } from '@/lib/deadlines';

/**
 * The catalogues are the only place user-facing words are allowed to live, so
 * they are worth a test. A missing key is a crash at render time in
 * production and a silent fallback in development, which is the worst way
 * round to find out.
 */

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else for (const [nested, text] of flatten(value, path)) out.set(nested, text);
  }
  return out;
}

const serbian = flatten(sr as Tree);
const english = flatten(en as Tree);

describe('message catalogues', () => {
  it('has one file per locale', () => {
    expect(LOCALES).toEqual(['sr', 'en']);
  });

  it('has the same keys in both languages', () => {
    const onlySerbian = [...serbian.keys()].filter((key) => !english.has(key));
    const onlyEnglish = [...english.keys()].filter((key) => !serbian.has(key));
    expect({ onlySerbian, onlyEnglish }).toEqual({ onlySerbian: [], onlyEnglish: [] });
  });

  it('has no empty value', () => {
    const empty = [...serbian.entries()]
      .concat([...english.entries()])
      .filter(([, value]) => value.trim() === '')
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it('uses the same ICU arguments in both languages', () => {
    const args = (value: string): string[] =>
      [...value.matchAll(/\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*[},]/g)]
        .map((match) => match[1] as string)
        .sort();

    const mismatched: string[] = [];
    for (const [key, value] of serbian) {
      const other = english.get(key);
      if (other && args(value).join() !== args(other).join()) mismatched.push(key);
    }
    expect(mismatched).toEqual([]);
  });

  it('has no key whose own name contains a dot', () => {
    // next-intl reads a dot as nesting, so a literal dot in a key makes the
    // value unreachable. See the `calc.assumptions` keys.
    const withDots: string[] = [];
    const walk = (tree: Tree, prefix: string): void => {
      for (const [key, value] of Object.entries(tree)) {
        if (key.includes('.')) withDots.push(`${prefix}${key}`);
        if (typeof value !== 'string') walk(value, `${prefix}${key}.`);
      }
    };
    walk(sr as Tree, '');
    walk(en as Tree, '');
    expect(withDots).toEqual([]);
  });

  it('names every host', () => {
    for (const site of SITE_KEYS) {
      expect(serbian.has(`siteBlurb.${site}`)).toBe(true);
    }
  });

  it('names every deadline profile', () => {
    const key = (profile: string): string =>
      `deadlines.profile${profile
        .split('-')
        .map((part) => part[0]?.toUpperCase() + part.slice(1))
        .join('')}`;
    for (const profile of DEADLINE_PROFILES) {
      expect(serbian.has(key(profile)), key(profile)).toBe(true);
    }
  });

  it('has twelve month names in both languages', () => {
    expect(serbian.get('common.months')?.split(',')).toHaveLength(12);
    expect(english.get('common.months')?.split(',')).toHaveLength(12);
  });

  it('has every key the components ask for', () => {
    // `calculators.print` was missing for a while and only showed itself as a
    // console error on a page nobody was watching, so this reads the source
    // and asks the catalogue for every key it finds. It matches the ordinary
    // form — a translator made with one namespace, then called with a plain
    // string literal — which is how every component here is written.
    const files: string[] = [];
    const scan = (dir: string): void => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) scan(full);
        else if (/\.tsx?$/.test(entry.name)) files.push(full);
      }
    };
    scan(path.join(process.cwd(), 'src'));

    const missing: string[] = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const namespaces = new Map<string, string>();
      const declaration =
        /(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*'([^']+)'\s*\)/g;
      for (const found of text.matchAll(declaration)) {
        if (found[1] && found[2]) namespaces.set(found[1], found[2]);
      }
      for (const [name, namespace] of namespaces) {
        for (const call of text.matchAll(new RegExp(`\\b${name}\\(\\s*'([^']+)'`, 'g'))) {
          const key = `${namespace}.${String(call[1])}`;
          if (!serbian.has(key)) missing.push(`${path.relative(process.cwd(), file)}: ${key}`);
        }
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  it('keeps a calculator kind list the pages can rely on', () => {
    expect(CALCULATOR_KINDS.length).toBeGreaterThan(0);
    // Every kind's own strings are grouped; the group names are these.
    const groups = ['salary', 'flatTax', 'vat', 'firstYear', 'side', 'currency'];
    for (const group of groups) {
      expect(
        [...serbian.keys()].some((key) => key.startsWith(`calc.${group}.`)),
        group,
      ).toBe(true);
    }
  });
});

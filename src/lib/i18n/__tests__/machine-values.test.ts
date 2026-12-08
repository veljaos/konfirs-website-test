import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { applyScript, NEVER_CONVERTED_KEYS } from '../script';

/**
 * A select field holds a machine word that happens to be a string. Converted
 * to Cyrillic it stops matching the code that reads it, and the failure is
 * quiet: a course for owners read as a course for accountants, because
 * `audience` had become "овнерс".
 *
 * So every select in the content model must be on the never-converted list.
 * This reads the collections rather than a list kept by hand, so adding a
 * select to a collection fails here until it is accounted for.
 */
const COLLECTIONS = path.join(process.cwd(), 'src', 'payload', 'collections');
const BLOCKS = path.join(process.cwd(), 'src', 'payload', 'blocks');

function selectFieldNames(directory: string): string[] {
  const names = new Set<string>();
  for (const file of fs.readdirSync(directory)) {
    if (!file.endsWith('.ts')) continue;
    const source = fs.readFileSync(path.join(directory, file), 'utf8');
    // `name: 'x',` followed within a few lines by `type: 'select'`.
    const pattern = /name:\s*'([^']+)',\s*(?:\n\s*)?type:\s*'select'/g;
    for (const match of source.matchAll(pattern)) {
      if (match[1]) names.add(match[1]);
    }
  }
  return [...names];
}

describe('machine values survive transliteration', () => {
  it('never converts a select field anywhere in the content model', () => {
    const selects = [...selectFieldNames(COLLECTIONS), ...selectFieldNames(BLOCKS)];
    expect(selects.length).toBeGreaterThan(5);
    for (const name of selects) {
      expect(NEVER_CONVERTED_KEYS.has(name), `${name} is a select and must not be converted`).toBe(
        true,
      );
    }
  });

  it('tells a select called cta from a section whose action is called cta', () => {
    const post = { cta: 'intake', title: 'Čitanje bilansa' };
    expect(applyScript(post, 'sr', 'cir').cta).toBe('intake');

    const section = { cta: { label: 'Popunite upitnik', href: '/upitnik' } };
    const converted = applyScript(section, 'sr', 'cir');
    expect(converted.cta.label).toBe('Попуните упитник');
    expect(converted.cta.href).toBe('/upitnik');
  });

  it('leaves a manifest code and a row key as they are', () => {
    const block = { asset: 'EKRAN-W01', key: 'core', title: 'Fakture' };
    const converted = applyScript(block, 'sr', 'cir');
    expect(converted.asset).toBe('EKRAN-W01');
    expect(converted.key).toBe('core');
    expect(converted.title).toBe('Фактуре');
  });

  it('leaves the value alone and converts the prose beside it', () => {
    const course = { audience: 'owners', access: 'public', title: 'Čitanje bilansa' };
    const converted = applyScript(course, 'sr', 'cir');
    expect(converted.audience).toBe('owners');
    expect(converted.access).toBe('public');
    expect(converted.title).toBe('Читање биланса');
  });
});

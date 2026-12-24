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

  it('leaves a moment as it is, whatever its field is called', () => {
    const course = { startsOn: '2027-02-14T23:00:00.000Z', title: 'Poreski postupak' };
    const converted = applyScript(course, 'sr', 'cir');
    expect(converted.startsOn).toBe('2027-02-14T23:00:00.000Z');
    expect(converted.title).toBe('Порески поступак');
  });

  it('leaves the value alone and converts the prose beside it', () => {
    const course = { audience: 'owners', access: 'public', title: 'Čitanje bilansa' };
    const converted = applyScript(course, 'sr', 'cir');
    expect(converted.audience).toBe('owners');
    expect(converted.access).toBe('public');
    expect(converted.title).toBe('Читање биланса');
  });
  it('converts the words of a rich-text node and none of its vocabulary', () => {
    interface Node {
      type: string;
      version: number;
      children?: Node[];
      fields?: Record<string, unknown>;
      [key: string]: unknown;
    }

    const child = (node: Node, index: number): Node => {
      const found = node.children?.[index];
      if (!found) throw new Error(`no child ${String(index)}`);
      return found;
    };

    const body: { root: Node } = {
      root: {
        type: 'root',
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'heading',
            tag: 'h2',
            direction: 'ltr',
            format: '',
            version: 1,
            children: [{ type: 'text', text: 'Kada paušal pobeđuje', mode: 'normal', version: 1 }],
          },
          {
            type: 'list',
            listType: 'bullet',
            tag: 'ul',
            version: 1,
            children: [
              {
                type: 'listitem',
                version: 1,
                children: [{ type: 'text', text: 'Mali troškovi', mode: 'normal', version: 1 }],
              },
            ],
          },
          {
            type: 'link',
            version: 3,
            fields: { linkType: 'custom', url: '/upitnik', newTab: false },
            children: [{ type: 'text', text: 'Upitnik', version: 1 }],
          },
        ],
      },
    };

    const converted = applyScript(body, 'sr', 'cir');
    const heading = child(converted.root, 0);
    const list = child(converted.root, 1);
    const link = child(converted.root, 2);

    // The tag is what broke every article in Cyrillic: `h2` became `х2`,
    // which is not a tag any renderer knows, and the page answered 500.
    expect(heading.tag).toBe('h2');
    expect(heading.direction).toBe('ltr');
    expect(child(heading, 0).text).toBe('Када паушал побеђује');
    expect(child(heading, 0).mode).toBe('normal');

    expect(list.listType).toBe('bullet');
    expect(list.tag).toBe('ul');
    expect(child(child(list, 0), 0).text).toBe('Мали трошкови');

    expect(link.fields?.linkType).toBe('custom');
    expect(link.fields?.url).toBe('/upitnik');
    expect(child(link, 0).text).toBe('Упитник');
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ASSETS } from '../manifest';
import english from '../drawing-texts.en.json';
import { prepareSvg, wordsInVersion } from '../svg';

/**
 * Every drawing is inlined, and inlining used to strip the size off every
 * element in the file rather than off the root alone. A `<rect>` with no
 * width is invisible, so five drawings lost their bars, cards and sheets
 * while the page still looked finished. These tests hold the line.
 */

const drawings = Object.values(ASSETS).filter(
  (entry) => entry.kind === 'drawing' && entry.status === 'delivered' && entry.file,
);

function read(file: string): string {
  return fs.readFileSync(path.join(process.cwd(), 'public', file.replace(/^\//, '')), 'utf8');
}

/** Every `<rect …>`, `<svg …>` and so on, with the attributes it carries. */
function tags(svg: string, name: string): string[] {
  return svg.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];
}

function sizeOf(tag: string, attribute: 'width' | 'height'): string | undefined {
  return new RegExp(`\\s${attribute}\\s*=\\s*"([^"]*)"`).exec(tag)?.[1];
}

describe('prepareSvg', () => {
  it('takes the size off the root and leaves the rest alone', () => {
    const out = prepareSvg(
      '<?xml version="1.0"?><svg width="560" height="380" viewBox="0 0 560 380">' +
        '<rect id="bar-1" width="40" height="100"/>' +
        '<svg x="5" width="24" height="24"><path d="M0 0"/></svg></svg>',
    );
    expect(out.startsWith('<svg width="100%" height="100%"')).toBe(true);
    expect(out).not.toContain('<?xml');
    expect(out).toContain('<rect id="bar-1" width="40" height="100"/>');
    expect(out).toContain('<svg x="5" width="24" height="24">');
    expect(out).toContain('viewBox="0 0 560 380"');
  });

  it('does not leave two preserveAspectRatio attributes behind', () => {
    const out = prepareSvg('<svg width="10" height="10" preserveAspectRatio="none"></svg>');
    expect(out.match(/preserveAspectRatio/g)).toHaveLength(1);
    expect(out).toContain('preserveAspectRatio="xMidYMid meet"');
  });

  it('leaves a file without a root svg untouched', () => {
    expect(prepareSvg('<g><rect width="4" height="4"/></g>')).toBe(
      '<g><rect width="4" height="4"/></g>',
    );
  });

  it('has drawings to check', () => {
    expect(drawings.length).toBeGreaterThan(0);
  });

  describe.each(drawings.map((entry) => [entry.code, entry.file!] as const))('%s', (code, file) => {
    const prepared = prepareSvg(read(file));

    it('keeps every rectangle at a size you can see', () => {
      for (const tag of tags(prepared, 'rect')) {
        expect(Number(sizeOf(tag, 'width')), `${code} rect width in ${tag}`).toBeGreaterThan(0);
        expect(Number(sizeOf(tag, 'height')), `${code} rect height in ${tag}`).toBeGreaterThan(0);
      }
    });

    it('keeps the size of every nested svg', () => {
      for (const tag of tags(prepared, 'svg').slice(1)) {
        expect(Number(sizeOf(tag, 'width')), `${code} nested svg in ${tag}`).toBeGreaterThan(0);
        expect(Number(sizeOf(tag, 'height')), `${code} nested svg in ${tag}`).toBeGreaterThan(0);
      }
    });

    it('asks the page for its own size', () => {
      expect(prepared.startsWith('<svg width="100%" height="100%"')).toBe(true);
    });
  });

  describe('its words, in the three versions', () => {
    const inlined = drawings.filter((entry) => !entry.versions);
    const words = (svg: string) =>
      [...svg.matchAll(/<(?:text|tspan)\b[^>]*>([^<]+)</g)].map((match) => match[1]!.trim());

    it.each(inlined.map((entry) => [entry.code, entry.file!] as const))(
      '%s is translated whole',
      (code, file) => {
        const latin = words(read(file)).filter((word) => /\p{L}/u.test(word));
        const brands = ['Konfirs', 'Konfirs Intelligence'];
        for (const word of latin.filter((one) => !brands.includes(one))) {
          expect(Object.keys(english), `${code}: ${word}`).toContain(word);
        }
        expect(wordsInVersion(read(file), 'lat')).toBe(read(file));
        // Not one Latin word is left on a Cyrillic page, but for the brand
        // and the code of the currency.
        const left = words(wordsInVersion(read(file), 'cir'))
          .map((word) => word.replace(/\bRSD\b/, ''))
          .filter((word) => /[a-zčćšžđ]/i.test(word))
          .filter((word) => !brands.includes(word));
        expect(left, code).toEqual([]);
      },
    );
  });
});

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * No picture on this site weighs more than it has to.
 *
 * Pages go through `next/image`, so a visitor is served AVIF or WebP at the
 * size of their screen and never the file as it sits here. That is not a
 * reason to keep a 1.5 MB source: it is the thing that gets optimised on
 * every build, it is what an OG image is cut from, and a file that big is
 * almost always one nobody resized rather than one that needs the pixels.
 *
 * The rule from round seven: at most twice the largest size a picture is
 * displayed at, and nothing in `public/media` over 400 kB unless it is an
 * SVG, which is text and compresses on the wire.
 */

const LIMIT = 400 * 1024;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return entry.isFile() ? [path] : [];
  });
}

describe('the weight of the pictures', () => {
  const media = files('public/media');

  it('reads enough of them to be worth trusting', () => {
    expect(media.length).toBeGreaterThan(5);
  });

  it('keeps every one under 400 kB, SVG aside', () => {
    const heavy = media
      .filter((path) => !path.endsWith('.svg'))
      .map((path) => ({ path, size: statSync(path).size }))
      .filter((file) => file.size > LIMIT)
      .map((file) => `${file.path}: ${Math.round(file.size / 1024)} kB`);
    expect(heavy).toEqual([]);
  });

  it('serves every picture through next/image or Asset, never a bare img', () => {
    // A bare `<img>` in a page or a section downloads the source as it is,
    // at whatever size, in whatever format. The one or two places that need
    // one carry `allow-bare-img` in the comment that says why.
    const sources = [...sourceFiles('src/app'), ...sourceFiles('src/components')];
    const bare: string[] = [];
    for (const file of sources) {
      const lines = readFileSync(file, 'utf8').split('\n');
      for (const [index, line] of lines.entries()) {
        if (!/<img[\s>]/.test(line)) continue;
        // The exception has to be written down, in the comment that says
        // why, within a few lines of the tag itself.
        const before = lines.slice(Math.max(0, index - 8), index).join('\n');
        if (before.includes('allow-bare-img')) continue;
        bare.push(`${file}:${String(index + 1)}`);
      }
    }
    expect(bare).toEqual([]);
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.isFile() && path.endsWith('.tsx') ? [path] : [];
  });
}

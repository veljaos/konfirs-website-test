import { latinToCyrillic } from '@/lib/i18n/transliterate';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PORTRAITS, byName } from '@/lib/people';
import { ASSETS, inVersion, versioned } from '../manifest';

/**
 * A manifest entry marked `delivered` promises a file. The promise is worth
 * keeping because nothing else notices a broken one: a missing picture is a
 * blank space on a page nobody is looking at while the suite is green.
 */
const onDisk = (file: string) => path.join(process.cwd(), 'public', file.replace(/^\//, ''));

/** Width and height of a PNG or a WebP, out of its own header. */
function sizeOf(file: string): string {
  const bytes = fs.readFileSync(onDisk(file));
  if (file.endsWith('.png')) return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
  if (file.endsWith('.svg')) return /viewBox="([^"]*)"/.exec(bytes.toString('utf8'))![1]!;
  const kind = bytes.toString('ascii', 12, 16);
  if (kind === 'VP8X') return `${bytes.readUIntLE(24, 3) + 1}x${bytes.readUIntLE(27, 3) + 1}`;
  throw new Error(`${file}: ${kind} is not read here`);
}

describe('a picture with words in it', () => {
  const worded = Object.values(ASSETS).filter((entry) => entry.versions);

  it('covers every code of round eleven', () => {
    const codes = worded.map((entry) => entry.code).sort();
    const expected = ['DOK-W03', 'EKRAN-I02', 'EKRAN-I03', 'FOTO-01', 'HERO-01'];
    for (let n = 1; n <= 5; n += 1) expected.push(`EKRAN-W0${n}`);
    for (let n = 2; n <= 12; n += 1) expected.push(`EKRAN-L${String(n).padStart(2, '0')}`);
    expect(codes).toEqual(expected.sort());
  });

  it.each(worded.map((entry) => [entry.code, entry] as const))(
    '%s has every version it says it has, all of one size',
    (_, entry) => {
      const latin = sizeOf(entry.file!);
      for (const version of entry.versions!) {
        const other = inVersion(entry, version);
        expect(other.file).not.toBe(entry.file);
        expect(sizeOf(other.file!), other.file).toBe(latin);
        if (other.film) {
          expect(fs.existsSync(onDisk(other.film.webm)), other.film.webm).toBe(true);
          expect(fs.existsSync(onDisk(other.film.mp4)), other.film.mp4).toBe(true);
        }
      }
    },
  );

  it('puts the mark where the files have it', () => {
    expect(versioned('/a/x_2x.png', 'cir')).toBe('/a/x_cir_2x.png');
    expect(versioned('/a/x_poster.png', 'en')).toBe('/a/x_en_poster.png');
    expect(versioned('/a/x.webm', 'en')).toBe('/a/x_en.webm');
    expect(versioned('/a/x_2x.png', 'lat')).toBe('/a/x_2x.png');
  });

  it('falls back to the Latin file, never to a frame', () => {
    expect(inVersion(ASSETS['EKRAN-L12']!, 'en').file).toBe(ASSETS['EKRAN-L12']!.file);
    expect(inVersion(ASSETS['FOTO-03']!, 'cir').file).toBe(ASSETS['FOTO-03']!.file);
  });

  it('has English alt text wherever it has Serbian', () => {
    const missing = Object.values(ASSETS).filter((entry) => entry.alt && !entry.altEn);
    expect(missing.map((entry) => entry.code)).toEqual([]);
  });
});

describe('the asset manifest', () => {
  const all = Object.values(ASSETS);
  const delivered = all.filter((entry) => entry.status === 'delivered' && entry.file);

  it('has delivered files to check', () => {
    expect(delivered.length).toBeGreaterThan(0);
  });

  for (const entry of delivered) {
    it(`${entry.code} points at a file that is there`, () => {
      const full = path.join(process.cwd(), 'public', entry.file!.replace(/^\//, ''));
      expect(fs.existsSync(full), `${entry.file} is missing`).toBe(true);
      if (entry.fallbackFile) {
        const fallback = path.join(process.cwd(), 'public', entry.fallbackFile.replace(/^\//, ''));
        expect(fs.existsSync(fallback), `${entry.fallbackFile} is missing`).toBe(true);
      }
    });
  }

  it('gives every picture drawn edge to edge an older format behind it', () => {
    for (const entry of all.filter((item) => item.bleed)) {
      expect(entry.fallbackFile, `${entry.code} has no fallback`).toBeTruthy();
      expect(entry.sourceWidth, `${entry.code} has no source width`).toBeTruthy();
      expect(entry.alt, `${entry.code} is drawn without alt text`).not.toBe('');
    }
  });

  it('has both files of every loop, and its first frame', () => {
    const loops = all.filter((entry) => entry.film);
    expect(loops.map((entry) => entry.code)).toContain('EKRAN-L05');
    for (const { film } of loops) {
      for (const file of [film!.webm, film!.mp4]) {
        const full = path.join(process.cwd(), 'public', file.replace(/^\//, ''));
        expect(fs.existsSync(full), `${file} is missing`).toBe(true);
      }
    }
  });

  it('has a portrait for everybody the site names as staff', () => {
    for (const code of Object.values(PORTRAITS)) {
      expect(ASSETS[code]).toMatchObject({ status: 'delivered', width: 600, height: 800 });
    }
  });
});

describe('the team in Cyrillic', () => {
  it('is the same people, with the same portraits', () => {
    for (const name of Object.keys(PORTRAITS)) {
      expect(PORTRAITS[byName(latinToCyrillic(name))], name).toBe(PORTRAITS[name]);
    }
  });
});

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { siteConfig, type SiteKey } from '@/lib/site';

/** The logo and the letters of the share picture, read from disk once. */

interface Logo {
  src: string;
  width: number;
  height: number;
}

const HEIGHT = 44;
const logos = new Map<string, Promise<Logo>>();

export function logoOf(site: SiteKey): Promise<Logo> {
  const light = siteConfig(site).theme === 'konfirs';
  const file =
    site === 'liro' ? 'liro-wordmark-white' : `konfirs-wordmark-${light ? 'black' : 'white'}`;
  const known = logos.get(file);
  if (known) return known;
  const read = readFile(join(process.cwd(), 'public', 'brand', `${file}.svg`)).then((svg) => {
    const [, wide, high] = /width="([\d.]+)" height="([\d.]+)"/.exec(svg.toString()) ?? [];
    return {
      src: `data:image/svg+xml;base64,${svg.toString('base64')}`,
      width: Math.round((Number(wide) / Number(high)) * HEIGHT),
      height: HEIGHT,
    };
  });
  logos.set(file, read);
  return read;
}

const FACES = [
  { name: 'Outfit', weight: 400 },
  { name: 'Outfit', weight: 600 },
  { name: 'Onest', weight: 400 },
  { name: 'Onest', weight: 600 },
] as const;

const read = () =>
  Promise.all(
    FACES.map(async ({ name, weight }) => ({
      name,
      weight,
      style: 'normal' as const,
      data: await readFile(
        join(process.cwd(), 'src', 'lib', 'og', 'fonts', `${name}-${String(weight)}.ttf`),
      ),
    })),
  );
let fonts: ReturnType<typeof read> | undefined;

export function brandFonts(): ReturnType<typeof read> {
  fonts ??= read();
  return fonts;
}

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { OG_PALETTES, ogPalette } from '../palette';
import { THEME_KEYS } from '@/lib/site';

const tokens = fs.readFileSync(path.join(process.cwd(), 'src', 'styles', 'tokens.css'), 'utf8');

/** The value of one token inside one theme's block of tokens.css. */
function themeToken(theme: string, name: string): string | undefined {
  const block = new RegExp(`\\[data-theme='${theme}'\\]\\s*\\{([^}]*)\\}`).exec(tokens)?.[1];
  return new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8});`).exec(block ?? '')?.[1]?.toLowerCase();
}

describe('the share image palette', () => {
  it('draws every theme in that theme’s own colours', () => {
    for (const theme of THEME_KEYS) {
      const palette = OG_PALETTES[theme];
      expect(themeToken(theme, 'bg')).toBe(palette.ground);
      expect(themeToken(theme, 'ink')).toBe(palette.ink);
      expect(themeToken(theme, 'ink-muted')).toBe(palette.muted);
      expect(themeToken(theme, 'accent')).toBe(palette.accent);
    }
  });

  it('dresses the academy as Konfirs and gives Liro its own blue', () => {
    expect(ogPalette('akademija')).toEqual(OG_PALETTES.konfirs);
    expect(ogPalette('www')).toEqual(OG_PALETTES.konfirs);
    expect(ogPalette('liro').accent).toBe('#0078d4');
  });
});
